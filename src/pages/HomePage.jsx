import { useEffect, useMemo, useState } from 'react'
import SiteSlider from '../components/SiteSlider'
import { getFeaturedSites } from '../api/sitesApi'

const categories = ['Todas', 'Aves', 'Cafe', 'Montana', 'Naturaleza']

function HomePage() {
  const [sites, setSites] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('Todas')

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      const sitesData = await getFeaturedSites()
      setSites(sitesData)
      setLoading(false)
    }

    loadData()
  }, [])

  const filteredSites = useMemo(() => {
    if (activeCategory === 'Todas') {
      return sites
    }

    const selected = activeCategory.toLowerCase()
    return sites.filter((site) => {
      const type = site.type?.toLowerCase()
      const category = site.category?.toLowerCase()
      const tags = site.tags?.map((tag) => tag.toLowerCase()) || []
      return type === selected || category === selected || tags.includes(selected)
    })
  }, [activeCategory, sites])

  return (
    <div>
      <section className="home-hero-banner">
        <video
          className="hero-video"
          autoPlay
          muted
          loop
          playsInline
          poster="https://images.pexels.com/photos/894695/pexels-photo-894695.jpeg?auto=compress&cs=tinysrgb&w=1600"
        >
          <source
            src="https://videos.pexels.com/video-files/3365440/3365440-uhd_2560_1440_30fps.mp4"
            type="video/mp4"
          />
        </video>

        <div className="home-hero-overlay">
          <p className="eyebrow">Cafe Route AI · Caldas, Colombia</p>
          <h1>Explora experiencias autenticas del Paisaje Cultural Cafetero</h1>
          <div className="hero-cta-row">
            <span className="hero-pill">Rutas personalizadas</span>
            <span className="hero-pill">Reservas faciles</span>
            <span className="hero-pill">Operadores locales</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Vive Caldas a tu estilo</h2>
          <p>
            Filtra por categoria y descubre planes para familias, viajeros de
            aventura y amantes del cafe y la biodiversidad.
          </p>
        </div>

        <div className="category-filter-row" role="tablist" aria-label="Categorias de turismo">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`category-pill ${activeCategory === category ? 'is-active' : ''}`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      <section className="home-info-grid">
        <article className="home-info-card home-info-card-visual">
          <div className="home-info-media">
            <img
              src="https://images.pexels.com/photos/326900/pexels-photo-326900.jpeg?auto=compress&cs=tinysrgb&w=900"
              alt="Ave en bosque de Caldas"
              loading="lazy"
            />
            <span className="home-info-badge">Top ruta</span>
          </div>
          <div className="site-info home-info-content">
            <span className="chip">Aves</span>
            <h3>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 16c4-1 7-4 8-8 3 2 5 4 10 4-2 2-4 4-7 5-2 .5-4 .5-6-.1-1.7 1.4-3.2 2.2-5 2.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Aves de Caldas
            </h3>
            <div className="site-meta">
              <p>Avistamiento rapido</p>
              <span className="home-info-link">Explorar</span>
            </div>
          </div>
        </article>
        <article className="home-info-card home-info-card-visual">
          <div className="home-info-media">
            <img
              src="https://images.pexels.com/photos/894695/pexels-photo-894695.jpeg?auto=compress&cs=tinysrgb&w=900"
              alt="Granos de cafe en mano"
              loading="lazy"
            />
            <span className="home-info-badge">Favorito</span>
          </div>
          <div className="site-info home-info-content">
            <span className="chip">Cafe</span>
            <h3>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 4h9v2a4 4 0 0 1-4 4h-1a4 4 0 0 1-4-4V4zm-2 8h12a5 5 0 0 1 0 10H8a3 3 0 0 1-3-3v-7zM17 14h2a2 2 0 1 1 0 4h-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Experiencias Cafeteras
            </h3>
            <div className="site-meta">
              <p>Finca y cata local</p>
              <span className="home-info-link">Explorar</span>
            </div>
          </div>
        </article>
        <article className="home-info-card home-info-card-visual">
          <div className="home-info-media">
            <img
              src="https://images.pexels.com/photos/957024/forest-trees-perspective-bright-957024.jpeg?auto=compress&cs=tinysrgb&w=900"
              alt="Hojas y montana en paisaje natural"
              loading="lazy"
            />
            <span className="home-info-badge">Escapada</span>
          </div>
          <div className="site-info home-info-content">
            <span className="chip">Naturaleza</span>
            <h3>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 18l4-6 3 4 3-5 6 7M9 8c1.5-1.8 2-3 2-4 1.8 1.1 2.8 2.4 3 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Montana y Termales
            </h3>
            <div className="site-meta">
              <p>Aire puro y descanso</p>
              <span className="home-info-link">Explorar</span>
            </div>
          </div>
        </article>
      </section>


      {loading ? (
        <p>Cargando contenido...</p>
      ) : (
        <SiteSlider
          title={`Lugares que debes visitar · ${activeCategory}`}
          sites={filteredSites}
        />
      )}
    </div>
  )
}

export default HomePage
