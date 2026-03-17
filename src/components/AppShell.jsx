import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'

const dashboardPathByRole = {
  user: '/dashboard/user',
  admin: '/dashboard/admin',
  owner: '/dashboard/owner',
}

function AppShell() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand">
          Cafe Route AI
        </Link>

        <nav className="menu">
          <NavLink to="/" className="menu-link">
            Inicio
          </NavLink>
          {user ? (
            <>
              <NavLink to={dashboardPathByRole[user.role]} className="menu-link">
                Dashboard
              </NavLink>
              <button className="btn ghost" onClick={handleLogout}>
                Cerrar sesion
              </button>
            </>
          ) : (
            <NavLink to="/login" className="btn">
              Ingresar
            </NavLink>
          )}
        </nav>
      </header>

      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}

export default AppShell
