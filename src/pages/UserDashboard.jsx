import { useAuthStore } from '../stores/authStore'

const userHighlights = [
  {
    id: 'birds',
    title: 'Avistamiento de Aves en Rio Blanco',
    description: 'Rutas de observacion con guias locales y puntos recomendados para fotografia.',
    image:
      'https://images.pexels.com/photos/349758/hummingbird-bird-birds-349758.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    id: 'coffee',
    title: 'Tour Cafetero en Villamaria',
    description: 'Recorrido por cultivo, beneficio y cata para conocer el cafe de origen Caldas.',
    image:
      'https://images.pexels.com/photos/2664216/pexels-photo-2664216.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    id: 'forest',
    title: 'Sendero de Bosque Andino',
    description: 'Plan ideal para naturaleza, caminata suave y descanso en fincas rurales.',
    image:
      'https://images.pexels.com/photos/15286/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=1200',
  },
]

function UserDashboard() {
  const user = useAuthStore((state) => state.user)

  return (
    <section className="dashboard">
      <article
        className="dashboard-banner"
        style={{
          backgroundImage:
            'linear-gradient(90deg, rgba(20, 14, 10, 0.7), rgba(20, 14, 10, 0.3)), url("https://images.pexels.com/photos/5480827/pexels-photo-5480827.jpeg?auto=compress&cs=tinysrgb&w=1600")',
        }}
      >
        <p className="eyebrow">Panel del Viajero</p>
        <h1>Hola, {user?.name}. Caldas te espera con experiencias unicas</h1>
        <p>
          Descubre planes recomendados, guarda favoritos y arma tu agenda de viaje
          entre fincas, montana y naturaleza.
        </p>
      </article>

      <div className="dashboard-cards-grid">
        {userHighlights.map((item) => (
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

export default UserDashboard
