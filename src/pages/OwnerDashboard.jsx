import { useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useNavigate } from 'react-router-dom';

const ownerHighlights = [
  {
    id: 'bookings',
    title: 'Reservas Confirmadas',
    description: 'Visualiza ocupacion por fecha y mejora la planificacion de tu operacion.',
    image: 'https://images.pexels.com/photos/3769120/pexels-photo-3769120.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    id: 'stats',
    title: 'Análisis de IA',
    description: 'Revisa por qué la IA está recomendando tus sitios a los turistas.',
    image: 'https://images.pexels.com/photos/669615/pexels-photo-669615.jpeg?auto=compress&cs=tinysrgb&w=1200',
  }
];

const myProperties = [
  { id: 1, name: 'Finca La Elvira', category: 'Cata de Café', status: 'Publicado' },
  { id: 2, name: 'Reserva Aves del Ruiz', category: 'Avistamiento de Aves', status: 'Pendiente' }
];

function OwnerDashboard() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  return (
    <section className="dashboard">
      <article className="dashboard-banner" style={{
          backgroundImage: 'linear-gradient(90deg, rgba(20, 14, 10, 0.7), rgba(20, 14, 10, 0.3)), url("https://images.pexels.com/photos/5749138/pexels-photo-5749138.jpeg?auto=compress&cs=tinysrgb&w=1600")',
        }}>
        <p className="eyebrow">Panel del Operador Turistico</p>
        <h1>Gestión de {user?.name || 'Operador'}</h1>
      </article>

      <div className="status-bar">
        <div className="stat-item"><span>Sitios Activos: </span><strong>{myProperties.length}</strong></div>
        <div className="stat-item"><span>Vistas: (IA)</span><strong>+120</strong></div>
        <div className="stat-item"><span>Calificación: </span><strong>4.8 ⭐</strong></div>
      </div>

      <h2 className="section-title">Mis Propiedades en Caldas</h2>
        <div className="dashboard-cards-grid">
          {myProperties.map((site) => (
            <article key={site.id} className="feature-card site-manage-card">
              <div className="feature-card-body">
                <span className="chip">{site.category}</span>
                <h3>{site.name}</h3>
                <p>Estado: <strong>{site.status}</strong></p>
                <button
                  className="btn ghost"
                  onClick={() => navigate(`/dashboard/owner/edit-site/${site.id}`)}
                >
                  Editar Información
                </button>
              </div>
            </article>
          ))}
        </div>
        <button className="btn" onClick={() => navigate('/dashboard/owner/create-site')}>
          + Crear Sitio
        </button>
      <h2 className="section-title">Información sobre mis propiedades</h2>
      <div className='dashboard-cards-grid'>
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
  );
}

export default OwnerDashboard;