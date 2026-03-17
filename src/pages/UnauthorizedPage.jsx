import { Link } from 'react-router-dom'

function UnauthorizedPage() {
  return (
    <section className="simple-state">
      <h1>Acceso no autorizado</h1>
      <p>Tu rol actual no tiene permisos para entrar a esta seccion.</p>
      <Link to="/" className="btn">
        Volver al inicio
      </Link>
    </section>
  )
}

export default UnauthorizedPage
