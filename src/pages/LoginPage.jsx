import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'

const dashboardPathByRole = {
  user: '/dashboard/user',
  admin: '/dashboard/admin',
  owner: '/dashboard/owner',
}

function LoginPage() {
  const login = useAuthStore((state) => state.login)
  const loading = useAuthStore((state) => state.loading)
  const error = useAuthStore((state) => state.error)
  const navigate = useNavigate()

  const [form, setForm] = useState({
    email: '',
    password: '',
  })

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const user = await login(form)

    if (user) {
      navigate(dashboardPathByRole[user.role] || '/dashboard/user')
    }
  }

  return (
    <section className="auth-card">
      <h1>Plataforma Turistica de Caldas</h1>
      <p className="auth-subtitle">
        Ingresa para gestionar oferta turistica, reservas y recomendaciones IA del
        Paisaje Cultural Cafetero.
      </p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label htmlFor="email">Correo</label>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <label htmlFor="password">Contrasena</label>
        <input
          id="password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          required
        />

        {error ? <p className="error-text">{error}</p> : null}

        <button type="submit" className="btn" disabled={loading}>
          {loading ? 'Ingresando...' : 'Entrar'}
        </button>
      </form>

      <Link to="/" className="link-back">
        Volver al inicio
      </Link>
    </section>
  )
}

export default LoginPage
