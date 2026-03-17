export const featuredSites = [
    {
        id: 'site-1',
        name: 'Nevado del Ruiz - Sector Brisas',
        category: 'Alta Montana',
        tags: ['Montana', 'Naturaleza'],
        city: 'Villamaria',
        rating: 4.9,
        image:
            'https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=1200',
        description:
            'Acceso guiado a paisajes de alta montana y termales en zona de Caldas.',
        location: { lat: 4.8955, lng: -75.3222 },
    },
    {
        id: 'site-2',
        name: 'Hacienda Venecia',
        category: 'Finca Cafetera',
        tags: ['Cafe', 'Naturaleza'],
        city: 'Manizales',
        rating: 4.8,
        image:
            'https://images.pexels.com/photos/207247/pexels-photo-207247.jpeg?auto=compress&cs=tinysrgb&w=1200',
        description:
            'Experiencia cafetera con recorrido de cultivo, proceso y catacion.',
        location: { lat: 5.0129, lng: -75.5003 },
    },
    {
        id: 'site-3',
        name: 'Bosque de Palma de Cera de Samaria',
        category: 'Reserva Natural',
        tags: ['Aves', 'Naturaleza'],
        city: 'Salamina',
        rating: 4.9,
        image:
            'https://images.pexels.com/photos/15286/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=1200',
        description:
            'Sendero ecologico con palmas de cera y avistamiento de aves andinas.',
        location: { lat: 5.4014, lng: -75.4413 },
    },
]

export const recommendedRoutes = [
    {
        id: 'route-1',
        name: 'Ruta Termales y Cafe de Caldas',
        difficulty: 'Media',
        estimatedHours: 7,
        stops: ['Manizales', 'Termales del Otono', 'Hacienda Venecia'],
        coordinates: [
            [5.0689, -75.5174],
            [4.8955, -75.3222],
            [5.0129, -75.5003],
        ],
    },
    {
        id: 'route-2',
        name: 'Ruta Patrimonial del Norte de Caldas',
        difficulty: 'Baja',
        estimatedHours: 6,
        stops: ['Salamina', 'Aguadas', 'Samaria'],
        coordinates: [
            [5.4034, -75.4883],
            [5.4216, -75.5194],
            [5.4014, -75.4413],
        ],
    },
]

export const demoUsers = {
    usuario: {
        id: 'user-1',
        name: 'Demo Usuario',
        email: 'usuario@demo.com',
        role: 'user',
        token: 'token-demo-user',
    },
    admin: {
        id: 'user-2',
        name: 'Demo Admin',
        email: 'admin@demo.com',
        role: 'admin',
        token: 'token-demo-admin',
    },
    owner: {
        id: 'user-3',
        name: 'Demo Owner',
        email: 'owner@demo.com',
        role: 'owner',
        token: 'token-demo-owner',
    },
}
