import axios from 'axios'
import { useAuthStore } from '../stores/authStore'

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export const httpClient = axios.create({
    baseURL,
    timeout: 10000,
})

httpClient.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }

    return config
})

export const request = async (config) => {
    const response = await httpClient.request(config)
    return response.data
}
