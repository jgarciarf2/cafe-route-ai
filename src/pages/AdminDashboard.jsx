const adminHighlights = [
  {
    id: 'quality',
    title: 'Calidad de Publicaciones',
    description: 'Revisa la calidad de contenido para mantener una oferta confiable.',
    image:
      'https://images.pexels.com/photos/3184328/pexels-photo-3184328.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    id: 'growth',
    title: 'Crecimiento Regional',
    description: 'Monitorea reservas y actividad para medir impacto en operadores locales.',
    image:
      'https://images.pexels.com/photos/7947638/pexels-photo-7947638.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    id: 'territory',
    title: 'Cobertura en Caldas',
    description: 'Identifica municipios con mayor dinamica turistica y oportunidades.',
    image:
      'https://images.pexels.com/photos/6804585/pexels-photo-6804585.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
]

function AdminDashboard() {
  return (
    <section className="dashboard">
      <article
        className="dashboard-banner"
        style={{
          backgroundImage:
            'linear-gradient(90deg, rgba(20, 14, 10, 0.7), rgba(20, 14, 10, 0.3)), url("https://images.pexels.com/photos/7413913/pexels-photo-7413913.jpeg?auto=compress&cs=tinysrgb&w=1600")',
        }}
      >
        <p className="eyebrow">Panel de Administracion</p>
        <h1>Gestion integral del ecosistema turistico de Caldas</h1>
        <p>
          Supervisa contenido, acompanamiento a operadores y evolucion del impacto
          economico regional desde una sola vista.
        </p>
      </article>

      <div className="dashboard-cards-grid">
        {adminHighlights.map((item) => (
          <article key={item.id} className="feature-card">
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

export default AdminDashboard
