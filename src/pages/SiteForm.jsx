import { useNavigate, useParams } from 'react-router-dom';

function SiteForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  return (
    <div className="form-container">
      <button className="btn ghost" onClick={() => navigate(-1)}>← Volver</button>
      <h2>{isEdit ? 'Editar Sitio' : 'Crear Nuevo Sitio Turístico'}</h2>
      <form className="dashboard-form" onSubmit={(e) => e.preventDefault()}>
        <div className="form-group">
          <label>Nombre del Sitio (Finca/Reserva)</label>
          <input type="text" placeholder="Ej: Finca El Ocaso" />
        </div>
        <div className="form-group">
          <label>Categoría Principal</label>
          <select>
            <option value="finca">Finca Cafetera</option>
            <option value="reserva">Reserva Natural</option>
            <option value="avistamiento">Avistamiento de Aves</option>
            <option value="cata">Cata de Café</option>
          </select>
        </div>
        <div className="form-group">
          <label>Descripción para la IA</label>
          <textarea placeholder="Describe la experiencia..."></textarea>
        </div>
        <button className="btn" onClick={() => navigate('/dashboard/owner')}>
          {isEdit ? 'Guardar Cambios' : 'Publicar Sitio'}
        </button>
      </form>
      <button onClick={() => navigate('/dashboard/owner')}>Cancelar</button>
    </div>
  );
}
export default SiteForm;