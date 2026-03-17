import { demoUsers } from '../data/mockData'
import { request } from './httpClient'

const roleByEmail = {
    'usuario@demo.com': 'user',
    'admin@demo.com': 'admin',
    'owner@demo.com': 'owner',
}

export const loginRequest = async ({ email, password }) => {
    try {
        return await request({
            method: 'POST',
            url: '/auth/login',
            data: { email, password },
        })
    } catch {
        if (password !== '123456') {
            throw new Error('Credenciales invalidas. Usa 123456 para la demo.')
        }

        const role = roleByEmail[email]

        if (!role) {
            throw new Error('Correo no registrado en demo.')
        }

        const user = Object.values(demoUsers).find((item) => item.role === role)

        return {
            token: user.token,
            user,
        }
    }
}
