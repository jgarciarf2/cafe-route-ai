import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  return (
    <div className="form-container">
      <button className="btn ghost" onClick={() => navigate(-1)}>← Volver</button>
      <h2>Mi Perfil</h2>
      <div className="profile-details">
        <p><strong>Nombre:</strong> {user?.name}</p>
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Ubicación:</strong> Manizales, Caldas</p>
      </div>
    </div>
  );
}
export default ProfilePage;