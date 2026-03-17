# Cafe Route AI - Frontend

Aplicacion web para turismo en Caldas que conecta viajeros con fincas, reservas
naturales, rutas por carretera y experiencias del Paisaje Cultural Cafetero.

## Stack

- React + Vite
- React Router DOM
- Zustand
- Axios
- React Leaflet + Leaflet

## Roles soportados

- `user`: explora experiencias de Caldas y rutas recomendadas.
- `admin`: modera contenido y supervisa impacto territorial.
- `owner`: publica y gestiona oferta de micro-operadores turisticos.

## Rutas principales

- `/`: home con sliders de sitios y mapa de rutas.
- `/login`: inicio de sesion.
- `/dashboard/user`: dashboard de usuario.
- `/dashboard/admin`: dashboard de administrador.
- `/dashboard/owner`: dashboard de owner.
- `/unauthorized`: acceso denegado.

## Estructura limpia del proyecto

```text
src/
	api/
	components/
	data/
	pages/
	stores/
	App.jsx
	index.css
	main.jsx
docs/
	API_CONTRACT.md
	FRONTEND_ARCHITECTURE.md
```

## Inicio rapido

1. Instalar dependencias:

```bash
npm install
```

2. Configurar entorno:

```bash
cp .env.example .env
```

Si no creas `.env`, se usa por defecto `http://localhost:3000/api`.

3. Ejecutar en desarrollo:

```bash
npm run dev
```

4. Build de produccion:

```bash
npm run build
```

## Variables de entorno

`VITE_API_URL`: URL base del backend.

Ejemplo:

```bash
VITE_API_URL=http://localhost:3000/api
```

## Login demo (sin backend)

Mientras conectan backend real, puedes usar:

- `usuario@demo.com`
- `admin@demo.com`
- `owner@demo.com`

Contrasena demo:

- `123456`

## Documentacion tecnica

- Arquitectura: `docs/FRONTEND_ARCHITECTURE.md`
- Contrato API: `docs/API_CONTRACT.md`

## Proximos pasos sugeridos

- Integrar endpoints reales de reservas/sitios por owner.
- Conectar recomendaciones IA personalizadas por usuario.
- Agregar pruebas de login, guards de rol y servicios API.
