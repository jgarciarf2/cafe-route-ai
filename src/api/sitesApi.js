import { featuredSites, recommendedRoutes } from '../data/mockData'
import { request } from './httpClient'

export const getFeaturedSites = async () => {
    try {
        return await request({
            method: 'GET',
            url: '/sites/featured',
        })
    } catch {
        return featuredSites
    }
}

export const getRecommendedRoutes = async () => {
    try {
        return await request({
            method: 'GET',
            url: '/routes/recommended',
        })
    } catch {
        return recommendedRoutes
    }
}
