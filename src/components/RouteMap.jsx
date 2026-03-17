import { useEffect } from 'react'
import L from 'leaflet'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import 'leaflet-routing-machine'

const buildStopIcon = (index) =>
  L.divIcon({
    className: 'route-stop-icon',
    html: `<span>${index + 1}</span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -14],
  })

function RoadRouting({ route }) {
  const map = useMap()

  useEffect(() => {
    if (!route || route.coordinates.length < 2) {
      return undefined
    }

    const waypoints = route.coordinates.map(([lat, lng]) => L.latLng(lat, lng))

    const routingControl = L.Routing.control({
      waypoints,
      addWaypoints: false,
      routeWhileDragging: false,
      draggableWaypoints: false,
      fitSelectedRoutes: true,
      show: false,
      lineOptions: {
        styles: [{ color: '#e85d04', opacity: 0.9, weight: 6 }],
      },
      createMarker: (index, waypoint) => {
        const label = route.stops?.[index] || `Parada ${index + 1}`
        return L.marker(waypoint.latLng, { icon: buildStopIcon(index) }).bindPopup(
          label,
        )
      },
      router: L.Routing.osrmv1({
        serviceUrl: 'https://router.project-osrm.org/route/v1',
      }),
    }).addTo(map)

    return () => {
      map.removeControl(routingControl)
    }
  }, [map, route])

  return null
}

function RouteMap({ route }) {
  if (!route || route.coordinates.length === 0) {
    return null
  }

  return (
    <section className="section">
      <div className="section-head">
        <h2>Ruta sugerida por IA sobre vias reales de Caldas</h2>
        <p>
          {route.name} · Dificultad {route.difficulty} · {route.estimatedHours} horas estimadas
        </p>
      </div>

      <div className="map-wrapper">
        <MapContainer
          center={route.coordinates[0]}
          zoom={11}
          scrollWheelZoom={false}
          className="map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <RoadRouting route={route} />
        </MapContainer>
      </div>
    </section>
  )
}

export default RouteMap
