import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { loginRequest } from '../api/authApi'

const ROLES = {
    user: 'user',
    admin: 'admin',
    owner: 'owner',
}

export const useAuthStore = create(
    persist(
        (set) => ({
            token: null,
            user: null,
            loading: false,
            error: null,
            roles: ROLES,
            login: async (credentials) => {
                set({ loading: true, error: null })

                try {
                    const result = await loginRequest(credentials)
                    set({
                        token: result.token,
                        user: result.user,
                        loading: false,
                        error: null,
                    })
                    return result.user
                } catch (error) {
                    set({
                        loading: false,
                        error: error.message || 'No fue posible iniciar sesion',
                    })
                    return null
                }
            },
            logout: () => {
                set({ token: null, user: null, error: null })
            },
        }),
        {
            name: 'cafe-route-auth',
            partialize: (state) => ({ token: state.token, user: state.user }),
        },
    ),
)
