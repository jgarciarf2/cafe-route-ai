import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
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
                    const token =
                        result?.token ||
                        result?.accessToken ||
                        result?.access_token ||
                        result?.data?.token ||
                        result?.data?.accessToken ||
                        result?.data?.access_token

                    const rawUser =
                        result?.user ||
                        result?.data?.user ||
                        result?.data?.data?.user ||
                        null

                    const role = String(
                        rawUser?.role ||
                        result?.role ||
                        result?.data?.role ||
                        result?.data?.data?.role ||
                        'user',
                    ).toLowerCase()

                    const user = {
                        id:
                            rawUser?.id ||
                            rawUser?._id ||
                            result?.id ||
                            result?._id ||
                            result?.data?.id ||
                            result?.data?._id ||
                            null,
                        name:
                            rawUser?.name ||
                            result?.name ||
                            result?.data?.name ||
                            credentials.email,
                        email:
                            rawUser?.email ||
                            result?.email ||
                            result?.data?.email ||
                            credentials.email,
                        role,
                    }

                    if (!token) {
                        throw new Error('El backend no envio token en el login.')
                    }

                    set({
                        token,
                        user,
                        loading: false,
                        error: null,
                    })
                    return user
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
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({ token: state.token, user: state.user }),
        },
    ),
)
