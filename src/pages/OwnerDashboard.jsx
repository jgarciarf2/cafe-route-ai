const ownerHighlights = [
  {
    id: 'bookings',
    title: 'Reservas Confirmadas',
    description: 'Visualiza ocupacion por fecha y mejora la planificacion de tu operacion.',
    image:
      'https://images.pexels.com/photos/3769120/pexels-photo-3769120.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    id: 'farm',
    title: 'Gestion de Tu Finca',
    description: 'Actualiza fotos, servicios y horarios para atraer mas viajeros.',
    image:
      'https://images.pexels.com/photos/2102416/pexels-photo-2102416.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    id: 'birds',
    title: 'Experiencias de Naturaleza',
    description: 'Crea planes de avistamiento y senderismo con valor diferencial.',
    image:
      'https://images.pexels.com/photos/17811/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=1200',
  },
]

function OwnerDashboard() {
  return (
    <section className="dashboard">
      <article
        className="dashboard-banner"
        style={{
          backgroundImage:
            'linear-gradient(90deg, rgba(20, 14, 10, 0.7), rgba(20, 14, 10, 0.3)), url("https://images.pexels.com/photos/5749138/pexels-photo-5749138.jpeg?auto=compress&cs=tinysrgb&w=1600")',
        }}
      >
        <p className="eyebrow">Panel del Operador Turistico</p>
        <h1>Haz crecer tu negocio turistico en Caldas con Cafe Route AI</h1>
        <p>
          Publica experiencias, administra reservas y mejora tu visibilidad con
          informacion clara para tomar decisiones.
        </p>
      </article>

      <div className="dashboard-cards-grid">
        {ownerHighlights.map((item) => (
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

export default OwnerDashboard
