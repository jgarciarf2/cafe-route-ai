import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createBooking } from '../api/bookingsApi'
import { useAuthStore } from '../stores/authStore'

function ReservationPage() {
  const navigate = useNavigate()
  const { placeId } = useParams()
  const user = useAuthStore((state) => state.user)

  const [form, setForm] = useState({
    people: 2,
    date: '',
    time: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const canSubmit = useMemo(() => form.date && form.time && Number(form.people) > 0, [form])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!canSubmit) {
      setError('Completa personas, fecha y horario.')
      return
    }

    try {
      setLoading(true)
      await createBooking({
        placeId,
        userId: user?.id,
        people: Number(form.people),
        date: form.date,
        time: form.time,
      })
      setSuccess('Reserva confirmada correctamente.')
      setTimeout(() => navigate('/dashboard/user'), 900)
    } catch (apiError) {
      setError(apiError?.response?.data?.message || apiError?.message || 'No se pudo confirmar la reserva.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="section">
      <div className="section-head">
        <h1>Confirmar reserva</h1>
        <p>Lugar: {placeId}</p>
      </div>

      <form className="dashboard-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Cantidad de personas</label>
          <input
            type="number"
            min="1"
            name="people"
            value={form.people}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Dia</label>
          <input type="date" name="date" value={form.date} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Horario</label>
          <input type="time" name="time" value={form.time} onChange={handleChange} required />
        </div>

        {error ? <p className="error-text">{error}</p> : null}
        {success ? <p>{success}</p> : null}

        <div className="form-actions">
          <button className="btn" type="submit" disabled={loading || !canSubmit}>
            {loading ? 'Confirmando...' : 'Confirmar reserva'}
          </button>
          <button className="btn ghost" type="button" onClick={() => navigate(-1)} disabled={loading}>
            Cancelar
          </button>
        </div>
      </form>
    </section>
  )
}

export default ReservationPage
