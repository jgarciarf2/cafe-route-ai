import { request } from './httpClient'

export const loginRequest = async ({ email, password }) => {
    try {
        return await request({
            method: 'POST',
            url: '/auth/login',
            data: { email, password },
        })
    } catch (error) {
        throw new Error(
            error?.response?.data?.message ||
            error?.message ||
            'No fue posible iniciar sesion.',
        )
    }
}

export const registerRequest = async ({ name, email, password, role = 'user' }) => {
    try {
        return await request({
            method: 'POST',
            url: '/auth/register',
            data: { name, email, password, role },
        })
    } catch (error) {
        throw new Error(
            error?.response?.data?.message ||
            error?.message ||
            'No fue posible registrar el usuario.',
        )
    }
}
