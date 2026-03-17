import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <section className="simple-state">
      <h1>Pagina no encontrada</h1>
      <p>La ruta que intentas abrir no existe.</p>
      <Link to="/" className="btn">
        Ir al home
      </Link>
    </section>
  )
}

export default NotFoundPage
