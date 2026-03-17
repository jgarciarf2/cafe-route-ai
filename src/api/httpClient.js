import axios from 'axios'
import { useAuthStore } from '../stores/authStore'

const rawBaseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
const baseURL = String(rawBaseURL).replace(/\/+$/, '')

export const httpClient = axios.create({
    baseURL,
    timeout: 10000,
})

httpClient.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }

    if (config?.url?.includes('/ai/generate-route')) {
        const hasAuthHeader = Boolean(config?.headers?.Authorization)
        const requestUrl = `${String(config?.baseURL || baseURL).replace(/\/+$/, '')}${config?.url || ''}`
        console.info('[AI ROUTE][REQUEST]', {
            method: config?.method,
            url: requestUrl,
            hasAuthHeader,
            timeout: config?.timeout,
            data: config?.data,
        })
    }

    return config
})

export const request = async (config) => {
    const response = await httpClient.request(config)
    return response.data
}
