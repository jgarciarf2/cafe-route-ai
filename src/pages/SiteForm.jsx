import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import {
  createPlace,
  generatePlaceFromDescription,
  getPlaceById,
  updatePlace,
} from '../api/sitesApi';
import { transcribeAudioToText } from '../api/aiPlannerApi';

const allDays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

function SiteForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRecordingPrompt, setIsRecordingPrompt] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [generationMessage, setGenerationMessage] = useState('');
  const [aiDescription, setAiDescription] = useState('');
  const [form, setForm] = useState({
    name: '',
    description: '',
    type: 'CAFE',
    category: '',
    lat: '',
    lon: '',
    duration: '',
    price: '',
    city: '',
    openingHour: '08:00',
    closingHour: '17:00',
    availableDays: allDays,
    capacity: '',
  });
  const mediaRecorderRef = useRef(null);
  const speechRecognitionRef = useRef(null);
  const audioChunksRef = useRef([]);
  const streamRef = useRef(null);

  useEffect(() => {
    if (!isEdit) {
      return;
    }

    const loadPlace = async () => {
      try {
        setLoading(true);
        const place = await getPlaceById(id);

        setForm({
          name: place?.name || '',
          description: place?.description || '',
          type: place?.type || 'CAFE',
          category: place?.category || '',
          lat: place?.lat ?? '',
          lon: place?.lon ?? '',
          duration: place?.duration ?? '',
          price: place?.price ?? '',
          city: place?.city || '',
          openingHour: place?.openingHour || '08:00',
          closingHour: place?.closingHour || '17:00',
          availableDays:
            Array.isArray(place?.availableDays) && place.availableDays.length
              ? place.availableDays
              : allDays,
          capacity: place?.capacity ?? '',
        });
      } catch (apiError) {
        setError(
          apiError?.response?.data?.message ||
            apiError?.message ||
            'No fue posible cargar la informacion del lugar.',
        );
      } finally {
        setLoading(false);
      }
    };

    loadPlace();
  }, [id, isEdit]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggleDay = (day) => {
    setForm((prev) => {
      const exists = prev.availableDays.includes(day);
      return {
        ...prev,
        availableDays: exists
          ? prev.availableDays.filter((item) => item !== day)
          : [...prev.availableDays, day],
      };
    });
  };

  const cleanupRecorder = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    mediaRecorderRef.current = null;
    audioChunksRef.current = [];
  };

  const normalizeGeneratedType = (value) => {
    const type = String(value || '').toLowerCase();

    if (type.includes('cafe')) return 'CAFE';
    if (type.includes('ave')) return 'AVES';
    if (type.includes('natur')) return 'NATURALEZA';
    if (type.includes('avent')) return 'AVENTURA';

    return 'CAFE';
  };

  const fillFormWithGeneratedData = (generated) => {
    setForm((prev) => ({
      ...prev,
      name: generated?.name || prev.name,
      description: generated?.description || prev.description,
      type: normalizeGeneratedType(generated?.type),
      category: generated?.category || prev.category,
      lat: generated?.lat ?? prev.lat,
      lon: generated?.lon ?? prev.lon,
      duration: generated?.duration ?? prev.duration,
      price: generated?.price ?? prev.price,
      city: generated?.city || prev.city,
      openingHour: generated?.openingHour || prev.openingHour,
      closingHour: generated?.closingHour || prev.closingHour,
      availableDays:
        Array.isArray(generated?.availableDays) && generated.availableDays.length
          ? generated.availableDays
          : prev.availableDays,
      capacity: generated?.capacity ?? prev.capacity,
    }));
  };

  const handleGeneratePlace = async () => {
    if (!aiDescription.trim()) {
      setError('Escribe o dicta una descripcion para generar el lugar.');
      return;
    }

    try {
      setError('');
      setGenerationMessage('');
      setIsGenerating(true);

      const response = await generatePlaceFromDescription(aiDescription.trim());
      const generated = response?.data || response;

      fillFormWithGeneratedData(generated);
      setGenerationMessage(response?.message || 'Lugar generado por IA y cargado en el formulario.');
    } catch (apiError) {
      setError(
        apiError?.response?.data?.message ||
          apiError?.message ||
          'No fue posible generar el lugar con IA.',
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const processPromptAudio = async (audioBlob) => {
    try {
      setError('');
      const transcript = await transcribeAudioToText(audioBlob);

      if (!transcript?.trim()) {
        setError('No se pudo obtener texto del audio. Intenta nuevamente.');
        return;
      }

      setAiDescription(transcript);
    } catch (apiError) {
      setError(
        apiError?.message ||
          'No fue posible transcribir el audio para generar el lugar.',
      );
    }
  };

  const startBrowserSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      return false;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'es-CO';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript.trim()) {
        setAiDescription(transcript.trim());
      }
    };

    recognition.onerror = () => {
      setError('No se pudo dictar con reconocimiento de voz del navegador.');
      setIsRecordingPrompt(false);
    };

    recognition.onend = () => {
      setIsRecordingPrompt(false);
      speechRecognitionRef.current = null;
    };

    speechRecognitionRef.current = recognition;
    recognition.start();
    setIsRecordingPrompt(true);
    return true;
  };

  const handleRecordPrompt = async () => {
    if (isRecordingPrompt) {
      if (speechRecognitionRef.current) {
        speechRecognitionRef.current.stop();
        setIsRecordingPrompt(false);
        return;
      }

      mediaRecorderRef.current?.stop();
      setIsRecordingPrompt(false);
      return;
    }

    setError('');

    if (startBrowserSpeechRecognition()) {
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError('Tu navegador no soporta grabacion de audio para esta funcion.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data?.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        cleanupRecorder();

        if (audioBlob.size > 0) {
          await processPromptAudio(audioBlob);
        } else {
          setError('No se detecto audio. Prueba dictar nuevamente.');
        }
      };

      recorder.start();
      setIsRecordingPrompt(true);
    } catch {
      cleanupRecorder();
      setError('No se pudo activar el microfono. Revisa permisos del navegador.');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    try {
      setLoading(true);

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        type: form.type,
        category: form.category.trim(),
        lat: Number(form.lat),
        lon: Number(form.lon),
        duration: Number(form.duration),
        price: Number(form.price),
        city: form.city.trim(),
        openingHour: form.openingHour,
        closingHour: form.closingHour,
        availableDays: form.availableDays,
        capacity: Number(form.capacity),
      };

      if (isEdit) {
        await updatePlace(id, payload);
        setSuccess('Sitio actualizado correctamente.');
      } else {
        await createPlace(payload);
        setSuccess('Sitio creado correctamente.');
      }

      setTimeout(() => navigate('/dashboard/owner'), 900);
    } catch (apiError) {
      setError(
        apiError?.response?.data?.message ||
          apiError?.message ||
            `No fue posible ${isEdit ? 'actualizar' : 'crear'} el lugar.`,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <h2>{isEdit ? 'Editar Sitio' : 'Crear Nuevo Sitio Turístico'}</h2>

      {!isEdit ? (
        <section className="owner-ai-box">
          <h3>Generar lugar con IA</h3>
          <p>Describe tu negocio por texto o voz y autocompleta el formulario.</p>
          <textarea
            value={aiDescription}
            onChange={(event) => setAiDescription(event.target.value)}
            placeholder="Ej: Tengo una finca cafetera con recorridos y cata de café en Manizales"
          />
          <div className="owner-ai-actions">
            <button type="button" className={`btn ${isRecordingPrompt ? 'voice-recording' : ''}`} onClick={handleRecordPrompt}>
              {isRecordingPrompt ? 'Detener audio' : 'Hablar'}
            </button>
            <button type="button" className="btn ghost" onClick={handleGeneratePlace} disabled={isGenerating}>
              {isGenerating ? 'Generando...' : 'Generar con IA'}
            </button>
          </div>
          {generationMessage ? <p>{generationMessage}</p> : null}
        </section>
      ) : null}

      <form className="dashboard-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nombre del Sitio (Finca/Reserva)</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Ej: Finca El Ocaso"
            required
          />
        </div>
        <div className="form-group">
          <label>Tipo</label>
          <select name="type" value={form.type} onChange={handleChange} required>
            <option value="CAFE">CAFE</option>
            <option value="NATURALEZA">NATURALEZA</option>
            <option value="AVES">AVES</option>
            <option value="AVENTURA">AVENTURA</option>
          </select>
        </div>
        <div className="form-group">
          <label>Categoría</label>
          <input
            type="text"
            name="category"
            value={form.category}
            onChange={handleChange}
            placeholder="Ej: ruta cafetera"
            required
          />
        </div>
        <div className="form-group">
          <label>Descripción para la IA</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe la experiencia..."
            required
          ></textarea>
        </div>
        <div className="form-group">
          <label>Ciudad</label>
          <input
            type="text"
            name="city"
            value={form.city}
            onChange={handleChange}
            placeholder="Ej: Villamaria"
            required
          />
        </div>
        <div className="form-group">
          <label>Latitud</label>
          <input
            type="number"
            step="any"
            name="lat"
            value={form.lat}
            onChange={handleChange}
            placeholder="Ej: 5.06"
            required
          />
        </div>
        <div className="form-group">
          <label>Longitud</label>
          <input
            type="number"
            step="any"
            name="lon"
            value={form.lon}
            onChange={handleChange}
            placeholder="Ej: -75.51"
            required
          />
        </div>
        <div className="form-group">
          <label>Duración (min)</label>
          <input
            type="number"
            name="duration"
            value={form.duration}
            onChange={handleChange}
            placeholder="Ej: 120"
            required
          />
        </div>
        <div className="form-group">
          <label>Precio (COP)</label>
          <input
            type="number"
            name="price"
            value={form.price}
            onChange={handleChange}
            placeholder="Ej: 50000"
            required
          />
        </div>
        <div className="form-group">
          <label>Hora de apertura</label>
          <input
            type="time"
            name="openingHour"
            value={form.openingHour}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Hora de cierre</label>
          <input
            type="time"
            name="closingHour"
            value={form.closingHour}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Días disponibles</label>
          <div className="available-days-grid">
            {allDays.map((day) => (
              <label key={day} className="day-option">
                <input
                  type="checkbox"
                  checked={form.availableDays.includes(day)}
                  onChange={() => handleToggleDay(day)}
                />
                <span>{day}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label>Capacidad</label>
          <input
            type="number"
            name="capacity"
            value={form.capacity}
            onChange={handleChange}
            placeholder="Ej: 25"
            required
          />
        </div>

        {error ? <p className="error-text">{error}</p> : null}
        {success ? <p>{success}</p> : null}

        <div className="form-actions">
          <button type="submit" className="btn primary">
            {loading ? 'Guardando...' : isEdit ? 'Guardar Cambios' : 'Publicar Sitio'}
          </button>

          <button
            type="button"
            className="btn secondary"
            onClick={() => navigate('/dashboard/owner')}
            disabled={loading}
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
export default SiteForm;