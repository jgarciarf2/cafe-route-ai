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
        const response = await request({
            method: 'POST',
            url: '/ai/generate-route',
            data: { lat, lon },
            timeout: 30000,
        })

        return response?.data || response
    } catch (error) {
        throw new Error(
            error?.response?.data?.message ||
            error?.message ||
            'No fue posible generar la ruta con IA en /api/ai/generate-route.',
        )
    }
}
