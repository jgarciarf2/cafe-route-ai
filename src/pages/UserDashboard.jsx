import { useAuthStore } from '../stores/authStore'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'

const userActions = [
  {
    id: 'explore',
    title: 'Explorar Planes hechos con IA',
    description: 'Descubre experiencias en Caldas segun tus intereses.',
    route: '/explore'
  },
  {
    id: 'favorites',
    title: 'Mis Favoritos',
    description: 'Revisa los sitios que has guardado.',
    route: '/favorites'
  },
  {
    id: 'bookings',
    title: 'Mis Reservas',
    description: 'Consulta tus reservas activas.',
    route: '/bookings'
  },
]

const userHighlights = [
  {
    id: 'birds',
    title: 'Avistamiento de Aves en Rio Blanco',
    description: 'Rutas de observacion con guias locales.',
    image: 'https://images.pexels.com/photos/349758/hummingbird-bird-birds-349758.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    id: 'coffee',
    title: 'Tour Cafetero en Villamaria',
    description: 'Conoce el cafe de origen Caldas.',
    image: 'https://images.pexels.com/photos/2664216/pexels-photo-2664216.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
]

function UserDashboard() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  return (
    <section className="dashboard">

      <article className="dashboard-banner" style={{
        backgroundImage:
          'linear-gradient(90deg, rgba(20, 14, 10, 0.7), rgba(20, 14, 10, 0.3)), url("https://images.pexels.com/photos/5480827/pexels-photo-5480827.jpeg?auto=compress&cs=tinysrgb&w=1600")',
      }}>
        <p className="eyebrow">Panel del Viajero</p>
        <h1>Hola, {user?.name}. Caldas te espera</h1>

        <div className="banner-actions">
          <button className="btn" onClick={() => navigate('/explore')}>
            Explorar
          </button>
          <button className="btn ghost" onClick={() => navigate('/favorites')}>
            Ver Favoritos
          </button>
        </div>
      </article>

      <div className="search-bar">
          <input
            type="text"
            placeholder="Buscar experiencias, lugares, fincas..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <button
            className="btn"
            onClick={() => navigate(`/explore?search=${query}`)}
          >
            Buscar
          </button>

          <button
            className="btn ghost"
            onClick={() => navigate('/ai-recommendations')}
          >
            Recomiéndame algo
          </button>
        </div>

      <h2 className="section-title">Tu actividad</h2>
      <div className="dashboard-cards-grid">
        {userActions.map((item) => (
          <article key={item.id} className="feature-card">
            <div className="feature-card-body">
              <h3>{item.title}</h3>
              <p>{item.description}</p>

              <button
                className="btn ghost"
                onClick={() => navigate(item.route)}
              >
                Ir
              </button>
            </div>
          </article>
        ))}
      </div>

      <h2 className="section-title">Recomendaciones para ti</h2>
      <div className="dashboard-cards-grid">
        {userHighlights.map((item) => (
          <article
            key={item.id}
            className="feature-card clickable"
            onClick={() => navigate(`/admin/${item.id}`)}
          >
            <img src={item.image} alt={item.title} loading="lazy" />
            <div className="feature-card-body">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          </article>
        ))}
      </div>

    </section>
  )
}

export default UserDashboard