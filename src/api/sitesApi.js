import { request } from './httpClient'

export const getFeaturedSites = async () => {
    const response = await request({
        method: 'GET',
        url: '/places',
    })

    if (Array.isArray(response)) {
        return response
    }

    if (Array.isArray(response?.data)) {
        return response.data
    }

    return []
}

export const getRecommendedRoutes = async () => {
    const response = await request({
        method: 'GET',
        url: '/routes/recommended',
    })

    if (Array.isArray(response)) {
        return response
    }

    if (Array.isArray(response?.data)) {
        return response.data
    }

    return []
}

export const createPlace = async (payload) => {
    return request({
        method: 'POST',
        url: '/places',
        data: payload,
    })
}

export const generatePlaceFromDescription = async (description) => {
    return request({
        method: 'POST',
        url: '/places/generate',
        data: { description },
    })
}

export const getPlaces = async () => {
    return request({
        method: 'GET',
        url: '/places',
    })
}

export const getPlaceById = async (id) => {
    return request({
        method: 'GET',
        url: `/places/${id}`,
    })
}

export const updatePlace = async (id, payload) => {
    return request({
        method: 'PUT',
        url: `/places/${id}`,
        data: payload,
    })
}

export const deletePlace = async (id) => {
    return request({
        method: 'DELETE',
        url: `/places/${id}`,
    })
}

export const getPlacesByType = async (type) => {
    return request({
        method: 'GET',
        url: '/places',
        params: { type },
    })
}

export const getNearbyPlaces = async ({ lat, lon }) => {
    try {
        return await request({
            method: 'POST',
            url: '/places/nearby',
            data: { lat, lon },
        })
    } catch {
        return request({
            method: 'GET',
            url: '/places/nearby',
            params: { lat, lon },
        })
    }
}

export const identifyBirdByImage = async (image) => {
    return request({
        method: 'POST',
        url: '/birds/identify',
        data: { image },
    })
}
