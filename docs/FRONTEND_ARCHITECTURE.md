# Arquitectura Frontend

## Objetivo

Esta base de frontend esta preparada para un producto turistico con:

- autenticacion
- autorizacion por roles (`user`, `admin`, `owner`)
- home consumiendo contenido dinamico del backend
- mapa con rutas recomendadas por IA

## Estructura

```text
src/
  api/
    authApi.js
    httpClient.js
    sitesApi.js
  components/
    AppShell.jsx
    ProtectedRoute.jsx
    RouteMap.jsx
    SiteSlider.jsx
  data/
    mockData.js
  pages/
    AdminDashboard.jsx
    HomePage.jsx
    LoginPage.jsx
    NotFoundPage.jsx
    OwnerDashboard.jsx
    UnauthorizedPage.jsx
    UserDashboard.jsx
  stores/
    authStore.js
  App.jsx
  index.css
  main.jsx
```

## Capas

### 1) Presentacion (`pages`, `components`)

- `pages`: pantallas completas (home, login, dashboards).
- `components`: bloques reutilizables (shell, slider, mapa, rutas protegidas).

### 2) Estado global (`stores`)

- `authStore.js` maneja:
  - usuario autenticado
  - token
  - loading/error de login
  - persistencia en localStorage

### 3) Datos y red (`api`)

- `httpClient.js` centraliza Axios + interceptor de token.
- `authApi.js` autentica contra backend y tiene fallback demo.
- `sitesApi.js` consume sitios y rutas, con fallback mock.

### 4) Respaldo local (`data`)

- `mockData.js` permite desarrollar UI aunque el backend no este listo.

## Flujo de autenticacion

1. Usuario abre `/login`.
2. Formulario llama `login` del store.
3. Store delega en `loginRequest` (`authApi.js`).
4. Si backend responde, guarda token/usuario.
5. Si backend falla, usa usuario demo.
6. Router redirige al dashboard correspondiente.

## Control de acceso por rol

`ProtectedRoute` protege rutas privadas.

- `user` -> `/dashboard/user`
- `admin` -> `/dashboard/admin`
- `owner` -> `/dashboard/owner`

Si no hay sesion -> redirige a `/login`.
Si el rol no coincide -> redirige a `/unauthorized`.

## Integracion con IA (backend)

El frontend esta listo para consumir recomendaciones desde:

- `GET /routes/recommended`

Ese endpoint debe responder un arreglo de waypoints para calcular rutas reales por
carretera usando OSRM sobre Leaflet Routing Machine.

## Decisiones tecnicas

- React + Vite para iteracion rapida.
- React Router para separacion clara de rutas publicas/privadas.
- Zustand por simplicidad y bajo boilerplate.
- Axios con cliente centralizado para evitar duplicacion.
- React Leaflet + OpenStreetMap para mapas y rutas.

## Evolucion recomendada

- Agregar modulo `features/` cuando crezca el dominio.
- Mover validaciones a utilidades compartidas.
- Introducir esquema de tipos (TypeScript o Zod para runtime).
- Cubrir login, guards y API con pruebas automatizadas.
