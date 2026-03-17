import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import ProtectedRoute from './components/ProtectedRoute'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import AdminDashboard from './pages/AdminDashboard'
import NotFoundPage from './pages/NotFoundPage'
import OwnerDashboard from './pages/OwnerDashboard'
import UnauthorizedPage from './pages/UnauthorizedPage'
import UserDashboard from './pages/UserDashboard'
import ProfilePage from './pages/ProfilePage'
import SiteForm from './pages/SiteForm'
import ExplorePage from './pages/ExplorePage'
import ReservationPage from './pages/ReservationPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['user']} />}>
            <Route path="/dashboard/user" element={<UserDashboard />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/reserve/:placeId" element={<ReservationPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/dashboard/admin" element={<AdminDashboard />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['owner']} />}>
            <Route path="/dashboard/owner" element={<OwnerDashboard />} />
            <Route path="/dashboard/owner/create-site" element={<SiteForm />} />
            <Route path="/dashboard/owner/edit-site/:id" element={<SiteForm />} />
          </Route>

          <Route path="/dashboard" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
