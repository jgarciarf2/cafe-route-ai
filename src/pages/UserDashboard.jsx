import { useAuthStore } from '../stores/authStore'
import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import {
  buildVoicePrompt,
  generateRouteFromLocation,
  requestRoutePlanFromPrompt,
  transcribeAudioToText,
} from '../api/aiPlannerApi'
import {
  getPlaces,
  getNearbyPlaces,
  getPlacesByType,
  identifyBirdByImage,
} from '../api/sitesApi'
import RouteMap from '../components/RouteMap'

const userActions = [
  {
    id: 'explore',
    title: 'Explorar lugares',
    description: 'Consulta oferta real del backend por categoria o busqueda.',
    route: '/explore'
  },
  {
    id: 'nearby',
    title: 'Lugares cercanos',
    description: 'Descubre opciones cercanas segun tu ubicacion actual.',
    route: '/dashboard/user'
  },
]

const placeTypes = ['aves', 'cafe', 'naturaleza', 'aventura']

function UserDashboard() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [isProcessingVoice, setIsProcessingVoice] = useState(false)
  const [voiceTranscript, setVoiceTranscript] = useState('')
  const [routePlan, setRoutePlan] = useState(null)
  const [voiceError, setVoiceError] = useState('')
  const [routeMapData, setRouteMapData] = useState(null)
  const [isGeneratingMapRoute, setIsGeneratingMapRoute] = useState(false)
  const [selectedType, setSelectedType] = useState('aves')
  const [typePlaces, setTypePlaces] = useState([])
  const [nearbyPlaces, setNearbyPlaces] = useState([])
  const [recommendedPlaces, setRecommendedPlaces] = useState([])
  const [birdPhoto, setBirdPhoto] = useState(null)
  const [birdResult, setBirdResult] = useState(null)
  const [isLoadingType, setIsLoadingType] = useState(false)
  const [isLoadingNearby, setIsLoadingNearby] = useState(false)
  const [isLoadingRecommended, setIsLoadingRecommended] = useState(false)
  const [isAnalyzingBird, setIsAnalyzingBird] = useState(false)
  const [discoveryError, setDiscoveryError] = useState('')
  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])
  const streamRef = useRef(null)

  const cleanupRecorder = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }

    mediaRecorderRef.current = null
    audioChunksRef.current = []
  }

  const handleVoiceButton = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop()
      setIsRecording(false)
      return
    }

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setVoiceError('Tu navegador no soporta grabacion de audio para esta funcion.')
      return
    }

    try {
      setVoiceError('')
      setRoutePlan(null)

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const recorder = new MediaRecorder(stream)
      mediaRecorderRef.current = recorder
      audioChunksRef.current = []

      recorder.ondataavailable = (event) => {
        if (event.data?.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        cleanupRecorder()

        if (audioBlob.size > 0) {
          await processRecordedAudio(audioBlob)
        } else {
          setVoiceError('No se detecto audio. Prueba hablar mas cerca del microfono.')
        }
      }

      recorder.start()
      setIsRecording(true)
    } catch {
      cleanupRecorder()
      setVoiceError('No se pudo activar el microfono. Revisa permisos del navegador.')
    }
  }

  const normalizePlaces = (response) => {
    if (Array.isArray(response)) {
      return response
    }

    if (Array.isArray(response?.data)) {
      return response.data
    }

    if (Array.isArray(response?.places)) {
      return response.places
    }

    return []
  }

  const findTypeInText = (text) => {
    const cleaned = text.toLowerCase()

    if (cleaned.includes('ave')) return 'aves'
    if (cleaned.includes('cafe')) return 'cafe'
    if (cleaned.includes('natur')) return 'naturaleza'
    if (cleaned.includes('avent')) return 'aventura'

    return null
  }

  const buildRouteMapPayload = (routeResponse, places) => {
    const itinerary = [...(routeResponse?.itinerario || [])].sort(
      (a, b) => (a?.orden || 0) - (b?.orden || 0),
    )

    const byId = new Map(
      places.map((place) => [String(place._id || place.id), place]),
    )

    const points = itinerary
      .map((item) => {
        const place = byId.get(String(item?.lugarId))
        if (!place || place.lat == null || place.lon == null) {
          return null
        }

        return {
          name: item?.nombre || place.name || 'Parada',
          lat: Number(place.lat),
          lon: Number(place.lon),
          duration: Number(place.duration || 60),
        }
      })
      .filter(Boolean)

    if (points.length < 2) {
      return null
    }

    const totalMinutes = points.reduce((acc, point) => acc + point.duration, 0)

    return {
      id: `ai-route-${Date.now()}`,
      name: routeResponse?.nombre_ruta || 'Ruta recomendada por IA',
      difficulty: 'Media',
      estimatedHours: Math.max(1, Math.round(totalMinutes / 60)),
      stops: points.map((point) => point.name),
      coordinates: points.map((point) => [point.lat, point.lon]),
    }
  }

  const getCurrentPosition = (options) =>
    new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, options)
    })

  const getCurrentPositionWithFallback = async () => {
    try {
      return await getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      })
    } catch (error) {
      const isRecoverable =
        error?.code === error?.POSITION_UNAVAILABLE || error?.code === error?.TIMEOUT

      if (!isRecoverable) {
        throw error
      }

      return getCurrentPosition({
        enableHighAccuracy: false,
        timeout: 25000,
        maximumAge: 120000,
      })
    }
  }

  const getGeoErrorMessage = (error, context) => {
    if (error?.code === error?.PERMISSION_DENIED) {
      return `No se pudo acceder a tu ubicacion para ${context}. Verifica el permiso de ubicacion del navegador para localhost.`
    }

    if (error?.code === error?.TIMEOUT) {
      return `No se pudo obtener tu ubicacion a tiempo para ${context}. Intenta de nuevo en un lugar con mejor senal GPS.`
    }

    if (error?.code === error?.POSITION_UNAVAILABLE) {
      return `Tu ubicacion no esta disponible en este momento para ${context}. Activa ubicacion precisa o intenta nuevamente.`
    }

    return `No se pudo obtener tu ubicacion para ${context}.`
  }

  const handleLoadByType = async () => {
    setDiscoveryError('')

    try {
      setIsLoadingType(true)
      const response = await getPlacesByType(selectedType)
      setTypePlaces(normalizePlaces(response))
    } catch (error) {
      setDiscoveryError(
        error?.response?.data?.message ||
          error?.message ||
          'No se pudieron cargar lugares por tipo.',
      )
    } finally {
      setIsLoadingType(false)
    }
  }

  const handleLoadNearby = async () => {
    if (!navigator.geolocation) {
      setDiscoveryError('Tu navegador no soporta geolocalizacion.')
      return
    }

    setDiscoveryError('')
    setIsLoadingNearby(true)

    try {
      const position = await getCurrentPositionWithFallback()
      const { latitude, longitude } = position.coords
      const response = await getNearbyPlaces({ lat: latitude, lon: longitude })
      setNearbyPlaces(normalizePlaces(response))
    } catch (error) {
      const geoMessage = getGeoErrorMessage(error, 'mostrar lugares cercanos')
      setDiscoveryError(
        error?.response?.data?.message ||
          error?.message ||
          geoMessage ||
          'No se pudieron cargar lugares cercanos.',
      )
    } finally {
      setIsLoadingNearby(false)
    }
  }

  const handleLoadRecommended = async () => {
    setDiscoveryError('')

    try {
      setIsLoadingRecommended(true)
      const response = await getPlaces()
      const list = normalizePlaces(response)
      setRecommendedPlaces(list.slice(0, 6))
    } catch (error) {
      setDiscoveryError(
        error?.response?.data?.message ||
          error?.message ||
          'No se pudieron cargar recomendados.',
      )
    } finally {
      setIsLoadingRecommended(false)
    }
  }

  const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(new Error('No se pudo leer la imagen'))
      reader.readAsDataURL(file)
    })

  const handleAnalyzeBird = async () => {
    if (!birdPhoto) {
      setDiscoveryError('Primero sube una foto del ave para analizarla.')
      return
    }

    setDiscoveryError('')

    try {
      setIsAnalyzingBird(true)
      const image = await readFileAsDataUrl(birdPhoto)
      const response = await identifyBirdByImage(image)
      setBirdResult(response)
    } catch (error) {
      setDiscoveryError(
        error?.response?.data?.message ||
          error?.message ||
          'No se pudo analizar la foto del ave.',
      )
    } finally {
      setIsAnalyzingBird(false)
    }
  }

  const handleGenerateRouteMap = async () => {
    if (!navigator.geolocation) {
      setDiscoveryError('Tu navegador no soporta geolocalizacion.')
      return
    }

    setDiscoveryError('')
    setIsGeneratingMapRoute(true)

    try {
      const position = await getCurrentPositionWithFallback()
      const { latitude, longitude } = position.coords
      const [routeResponse, placesResponse] = await Promise.all([
        generateRouteFromLocation({ lat: latitude, lon: longitude }),
        getPlaces(),
      ])

      const places = normalizePlaces(placesResponse)
      const routePayload = buildRouteMapPayload(routeResponse, places)

      if (!routePayload) {
        setDiscoveryError(
          'La IA genero el itinerario, pero faltan coordenadas validas para pintar la ruta.',
        )
        setRouteMapData(null)
        return
      }

      setRouteMapData(routePayload)
    } catch (error) {
      const geoMessage = getGeoErrorMessage(error, 'generar la ruta IA en mapa')
      setDiscoveryError(
        error?.response?.data?.message ||
          error?.message ||
          geoMessage ||
          'No fue posible generar la ruta de IA en el mapa.',
      )
    } finally {
      setIsGeneratingMapRoute(false)
    }
  }

  useEffect(() => {
    handleLoadRecommended()
    handleLoadNearby()
  }, [])

  const processRecordedAudio = async (audioBlob) => {
    setIsProcessingVoice(true)
    setVoiceError('')

    try {
      const transcript = await transcribeAudioToText(audioBlob)
      const prompt = buildVoicePrompt(transcript, user?.name)
      const plan = await requestRoutePlanFromPrompt({ transcript, prompt })

      setVoiceTranscript(transcript)
      setRoutePlan(plan)

      const requestedType = findTypeInText(transcript)
      if (requestedType) {
        setSelectedType(requestedType)
        const response = await getPlacesByType(requestedType)
        setTypePlaces(normalizePlaces(response))
      }

      if (transcript.toLowerCase().includes('cerca') || transcript.toLowerCase().includes('cercano')) {
        await handleLoadNearby()
      }
    } catch {
      setVoiceError('No pudimos procesar el audio en este momento. Intenta de nuevo.')
    } finally {
      setIsProcessingVoice(false)
    }
  }

  const renderMiniPlaces = (places, emptyText) => {
    if (!places.length) {
      return <p className="empty-hint">{emptyText}</p>
    }

    return (
      <div className="mini-result-list">
        {places.map((place) => (
          <div key={place._id || place.id} className="mini-place-row">
            <p>{place.name} · {place.city}</p>
            <button className="btn" onClick={() => navigate(`/reserve/${place._id || place.id}`)}>
              Reservar
            </button>
          </div>
        ))}
      </div>
    )
  }

  const metrics = [
    { label: 'Recomendados', value: recommendedPlaces.length },
    { label: 'Cercanos', value: nearbyPlaces.length },
    { label: 'Por tipo', value: typePlaces.length },
  ]

  return (
    <section className="dashboard user-dashboard">

      <article className="dashboard-banner" style={{
        backgroundImage:
          'linear-gradient(90deg, rgba(20, 14, 10, 0.7), rgba(20, 14, 10, 0.3)), url("https://images.pexels.com/photos/5480827/pexels-photo-5480827.jpeg?auto=compress&cs=tinysrgb&w=1600")',
      }}>
        <p className="eyebrow">Panel del Viajero</p>
        <h1>Hola, {user?.name}. Tu próxima ruta está aquí</h1>
        <p>Descubre lugares por IA, ubicación y categorías en un solo panel.</p>

        <div className="banner-actions">
          <button className="btn" onClick={() => navigate('/explore')}>
            Explorar
          </button>
          <button className="btn ghost" onClick={handleLoadNearby}>
            Lugares cercanos
          </button>
        </div>
      </article>

      <section className="quick-metrics-grid" aria-label="Resumen de lugares">
        {metrics.map((item) => (
          <article key={item.label} className="quick-metric-card">
            <p>{item.label}</p>
            <strong>{item.value}</strong>
          </article>
        ))}
      </section>

      <div className="search-bar">
          <input
            type="text"
            placeholder="Buscar lugares por texto..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <button
            className="btn"
            onClick={() => navigate(`/explore?search=${query}`)}
          >
            Buscar
          </button>

          <button
            className="btn ghost"
            onClick={handleLoadRecommended}
          >
            Actualizar recomendados
          </button>
        </div>

      <div className="dashboard-shell-grid">
        <div className="dashboard-main-column">
          <section className="voice-plan-card" aria-live="polite">
            <div className="voice-plan-head">
              <h2>Plan por voz con IA</h2>
              <div className="owner-ai-actions">
                <button
                  type="button"
                  className={`btn ${isRecording ? 'voice-recording' : ''}`}
                  onClick={handleVoiceButton}
                  disabled={isProcessingVoice}
                >
                  {isRecording ? 'Detener' : 'Hablar'}
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={handleGenerateRouteMap}
                  disabled={isGeneratingMapRoute}
                >
                  {isGeneratingMapRoute ? 'Generando ruta...' : 'Ruta IA en mapa'}
                </button>
              </div>
            </div>

            <p className="voice-plan-help">
              Di algo como: "quiero una ruta de café y naturaleza cerca de Manizales".
            </p>

            {isProcessingVoice ? (
              <p className="voice-status">Procesando audio y generando plan...</p>
            ) : null}

            {voiceError ? <p className="error-text">{voiceError}</p> : null}

            {voiceTranscript ? (
              <div className="voice-transcript-box">
                <h3>Tu solicitud</h3>
                <p>{voiceTranscript}</p>
              </div>
            ) : (
              <p className="empty-hint">Aún no has enviado una solicitud por voz.</p>
            )}

            {routePlan ? (
              <div className="voice-plan-results">
                <h3>Plan recomendado</h3>
                <p>{routePlan.summary}</p>
                <div className="voice-route-grid">
                  {routePlan.routes?.map((route) => (
                    <article key={route.id} className="voice-route-item">
                      <h4>{route.name}</h4>
                      <p>
                        {route.difficulty} · {route.estimatedHours}h aprox
                      </p>
                      {route.stops?.length ? (
                        <p className="voice-route-stops">Paradas: {route.stops.join(' · ')}</p>
                      ) : null}
                    </article>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          {routeMapData ? <RouteMap route={routeMapData} /> : null}
        </div>

        <aside className="dashboard-side-column">
          <section className="voice-plan-card" aria-live="polite">
            <div className="voice-plan-head">
              <h2>Descubrimiento</h2>
            </div>
            <p className="voice-plan-help">
              Filtra por tipo, busca cercanos y analiza aves con tu foto.
            </p>

            {discoveryError ? <p className="error-text">{discoveryError}</p> : null}

            <div className="discovery-actions-grid is-single-column">
              <article className="voice-transcript-box">
                <h3>Filtrar por tipo</h3>
                <div className="discovery-inline-actions">
                  <select
                    value={selectedType}
                    onChange={(event) => setSelectedType(event.target.value)}
                    className="discovery-select"
                  >
                    {placeTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  <button className="btn" onClick={handleLoadByType} disabled={isLoadingType}>
                    {isLoadingType ? 'Cargando...' : 'Buscar'}
                  </button>
                </div>
                {renderMiniPlaces(typePlaces, 'Sin resultados por tipo por ahora.')}
              </article>

              <article className="voice-transcript-box">
                <h3>Sitios cercanos</h3>
                <button className="btn" onClick={handleLoadNearby} disabled={isLoadingNearby}>
                  {isLoadingNearby ? 'Buscando...' : 'Usar mi ubicación'}
                </button>
                {renderMiniPlaces(nearbyPlaces, 'Aún no has cargado lugares cercanos.')}
              </article>

              <article className="voice-transcript-box">
                <h3>Identificar ave por foto</h3>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => setBirdPhoto(event.target.files?.[0] || null)}
                />
                <button className="btn" onClick={handleAnalyzeBird} disabled={isAnalyzingBird}>
                  {isAnalyzingBird ? 'Analizando...' : 'Analizar foto'}
                </button>
                {birdResult ? (
                  <div className="mini-result-list">
                    <p>{birdResult.name || birdResult.species || 'Resultado disponible'}</p>
                    {birdResult.confidence ? <p>Confianza: {birdResult.confidence}</p> : null}
                  </div>
                ) : (
                  <p className="empty-hint">Sube una foto para obtener una identificación.</p>
                )}
              </article>
            </div>
          </section>
        </aside>
      </div>

      <h2 className="section-title">Recomendaciones para ti</h2>
      {isLoadingRecommended ? <p>Cargando recomendados...</p> : null}
      <div className="dashboard-cards-grid">
        {recommendedPlaces.map((item) => (
          <article
            key={item._id || item.id}
            className="feature-card clickable"
          >
            <img
              src={item.image || 'https://images.pexels.com/photos/207247/pexels-photo-207247.jpeg?auto=compress&cs=tinysrgb&w=1200'}
              alt={item.name}
              loading="lazy"
            />
            <div className="feature-card-body">
              <span className="chip">{item.type || item.category || 'Lugar'}</span>
              <h3>{item.name}</h3>
              <p>{item.description || 'Sin descripción disponible.'}</p>
              <div className="site-meta">
                <strong>{item.city || 'Caldas'}</strong>
                <button className="btn" onClick={() => navigate(`/reserve/${item._id || item.id}`)}>
                  Reservar
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <h2 className="section-title">Acciones rápidas</h2>
      <div className="dashboard-cards-grid compact-actions-grid">
        {userActions.map((item) => (
          <article key={item.id} className="feature-card">
            <div className="feature-card-body">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <button
                className="btn ghost"
                onClick={() => navigate(item.route)}
              >
                Ir ahora
              </button>
            </div>
          </article>
        ))}
      </div>

    </section>
  )
}

export default UserDashboard