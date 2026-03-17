import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getPlaces, getPlacesByType } from '../api/sitesApi'

const types = ['todos', 'aves', 'cafe', 'naturaleza', 'aventura']

function ExplorePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [places, setPlaces] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [activeType, setActiveType] = useState('todos')

  useEffect(() => {
    const loadPlaces = async () => {
      try {
        setLoading(true)
        setError('')
        const response = activeType === 'todos' ? await getPlaces() : await getPlacesByType(activeType)
        const list = Array.isArray(response) ? response : response?.data || response?.places || []
        setPlaces(list)
      } catch (apiError) {
        setError(apiError?.response?.data?.message || apiError?.message || 'No se pudieron cargar lugares.')
      } finally {
        setLoading(false)
      }
    }

    loadPlaces()
  }, [activeType])

  const filteredPlaces = useMemo(() => {
    if (!search.trim()) {
      return places
    }

    const query = search.toLowerCase()
    return places.filter((place) => {
      const name = place.name?.toLowerCase() || ''
      const city = place.city?.toLowerCase() || ''
      const description = place.description?.toLowerCase() || ''
      return name.includes(query) || city.includes(query) || description.includes(query)
    })
  }, [places, search])

  return (
    <section className="section">
      <div className="section-head">
        <h1>Explorar lugares</h1>
        <p>Busca por tipo, ciudad o nombre. Todo conectado al backend real.</p>
      </div>

      <div className="search-bar">
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por nombre, ciudad o descripcion"
        />
      </div>

      <div className="category-filter-row">
        {types.map((type) => (
          <button
            key={type}
            type="button"
            className={`category-pill ${activeType === type ? 'is-active' : ''}`}
            onClick={() => setActiveType(type)}
          >
            {type}
          </button>
        ))}
      </div>

      {loading ? <p>Cargando lugares...</p> : null}
      {error ? <p className="error-text">{error}</p> : null}

      <div className="dashboard-cards-grid">
        {filteredPlaces.map((place) => (
          <article key={place._id || place.id} className="feature-card">
            <img
              src={place.image || 'https://images.pexels.com/photos/207247/pexels-photo-207247.jpeg?auto=compress&cs=tinysrgb&w=1200'}
              alt={place.name}
              loading="lazy"
            />
            <div className="feature-card-body">
              <span className="chip">{place.type || place.category || 'Lugar'}</span>
              <h3>{place.name}</h3>
              <p>{place.description}</p>
              <div className="site-meta">
                <strong>{place.city || 'Caldas'}</strong>
                <button className="btn" onClick={() => navigate(`/reserve/${place._id || place.id}`)}>
                  Reservar
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default ExplorePage
