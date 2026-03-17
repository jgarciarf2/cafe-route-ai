import { request } from './httpClient'

const fallbackTranscript = ''

export const transcribeAudioToText = async (audioBlob) => {
    const formData = new FormData()
    formData.append('audio', audioBlob, 'voice-input.webm')
    formData.append('file', audioBlob, 'voice-input.webm')

    try {
        const response = await request({
            method: 'POST',
            url: '/ai/transcribe',
            data: formData,
            timeout: 30000,
        })

        return (
            response?.text ||
            response?.transcript ||
            response?.data?.text ||
            response?.data?.transcript ||
            fallbackTranscript
        )
    } catch (error) {
        throw new Error(
            error?.response?.data?.message ||
            error?.message ||
            'El endpoint /ai/transcribe no respondio correctamente.',
        )
    }
}

export const requestRoutePlanFromPrompt = async ({ transcript, prompt }) => {
    const endpoints = ['/routes/plan', '/routes/recommend-from-prompt', '/ai/route-plan']

    for (const endpoint of endpoints) {
        try {
            const response = await request({
                method: 'POST',
                url: endpoint,
                data: { transcript, prompt },
                timeout: 30000,
            })

            if (response?.routes?.length) {
                return {
                    summary: response.summary || 'Plan generado con IA segun tu solicitud por voz.',
                    transcript,
                    prompt,
                    routes: response.routes,
                }
            }

            if (Array.isArray(response) && response.length) {
                return {
                    summary: 'Plan generado con IA segun tu solicitud por voz.',
                    transcript,
                    prompt,
                    routes: response,
                }
            }
        } catch {
            // Try next endpoint.
        }
    }

    return {
        summary: 'No se encontraron rutas para la solicitud actual.',
        transcript,
        prompt,
        routes: [],
    }
}

export const buildVoicePrompt = (transcript, userName = 'Viajero') => {
    const safeText = transcript?.trim() || fallbackTranscript

    return [
        `Eres un asistente de turismo en Caldas, Colombia para ${userName}.`,
        'Analiza la solicitud por voz y arma un plan de ruta realista.',
        'Incluye 2-3 rutas recomendadas con nombre, dificultad, horas estimadas y paradas.',
        `Solicitud del usuario: "${safeText}"`,
    ].join(' ')
}

export const generateRouteFromLocation = async ({ lat, lon }) => {
    try {
        console.info('[AI ROUTE][CALL]', {
            endpoint: '/ai/generate-route',
            payload: { lat, lon },
        })

        const response = await request({
            method: 'POST',
            url: '/ai/generate-route',
            data: { lat, lon },
            timeout: 30000,
        })

        console.info('[AI ROUTE][SUCCESS]', {
            hasNombreRuta: Boolean(response?.nombre_ruta || response?.data?.nombre_ruta),
            itineraryLength: response?.itinerario?.length || response?.data?.itinerario?.length || 0,
        })

        return response?.data || response
    } catch (error) {
        const status = error?.response?.status
        const requestUrl = `${error?.config?.baseURL || ''}${error?.config?.url || '/ai/generate-route'}`

        console.error('[AI ROUTE][ERROR]', {
            endpoint: '/ai/generate-route',
            requestUrl,
            status: error?.response?.status,
            statusText: error?.response?.statusText,
            backendMessage: error?.response?.data?.message,
            backendBody: error?.response?.data,
            axiosMessage: error?.message,
        })

        if (status === 404) {
            throw new Error(
                `404 en POST ${requestUrl}. Verifica que el backend tenga registrada exactamente la ruta /api/ai/generate-route y que se este ejecutando en el mismo puerto.`,
            )
        }

        throw new Error(
            error?.response?.data?.message ||
            error?.message ||
            'No fue posible generar la ruta con IA en /api/ai/generate-route.',
        )
    }
}
