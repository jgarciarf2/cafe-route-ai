import { useNavigate } from 'react-router-dom';

const adminHighlights = [
  {
    id: 'users',
    title: 'Gestión de Usuarios',
    description: 'Administra usuarios, roles y accesos dentro de la plataforma.',
    image: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg',
  },
  {
    id: 'sites',
    title: 'Revisión de Sitios',
    description: 'Aprueba, edita o elimina sitios turísticos publicados.',
    image: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg',
  },
  {
    id: 'reports',
    title: 'Reportes y Estadísticas',
    description: 'Visualiza métricas de uso, reservas y crecimiento.',
    image: 'https://images.pexels.com/photos/669615/pexels-photo-669615.jpeg',
  },
]

function AdminDashboard() {
  const navigate = useNavigate();
  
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

export default AdminDashboard
