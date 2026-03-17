import { request } from './httpClient'

export const createBooking = async (payload) => {
    return request({
        method: 'POST',
        url: '/bookings',
        data: payload,
    })
}
