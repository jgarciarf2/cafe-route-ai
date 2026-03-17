import { useNavigate } from 'react-router-dom'

function SiteSlider({ title, sites }) {
  const navigate = useNavigate()

  const handleImageError = (event, seed) => {
    event.currentTarget.onerror = null
    event.currentTarget.src = `https://picsum.photos/seed/${seed}/900/600`
  }

  return (
    <section className="section">
      <div className="section-head">
        <h2>{title}</h2>
        <p>Oferta publicada por micro-empresarios turisticos de Caldas.</p>
      </div>

      <div className="slider" role="list">
        {sites.map((site) => (
          <article key={site._id || site.id} className="site-card site-card-visual" role="listitem">
            <div className="site-media">
              <img
                src={site.image}
                alt={site.name}
                loading="lazy"
                onError={(event) => handleImageError(event, site._id || site.id)}
              />
              <span className="site-badge">Destacado</span>
            </div>
            <div className="site-info">
              <span className="chip">{site.category || site.type || 'Lugar'}</span>
              <h3>{site.name}</h3>
              <p>{site.description}</p>
              <div className="site-meta">
                <strong>{site.city || 'Caldas'}</strong>
                <button className="btn" onClick={() => navigate(`/reserve/${site._id || site.id}`)}>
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

export default SiteSlider
