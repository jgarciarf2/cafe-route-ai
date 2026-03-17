# Contrato de API Esperado

## Base URL

Se toma de la variable de entorno:

- `VITE_API_URL`

Ejemplo:

```bash
VITE_API_URL=http://localhost:4000/api
```

## 1) Login

`POST /auth/login`

### Request

```json
{
  "email": "usuario@demo.com",
  "password": "123456"
}
```

### Response esperada

```json
{
  "token": "jwt-token",
  "user": {
    "id": "user-1",
    "name": "Nombre",
    "email": "correo@dominio.com",
    "role": "user"
  }
}
```

`role` debe ser uno de:

- `user`
- `admin`
- `owner`

## 2) Sitios destacados

`GET /sites/featured`

### Response esperada

```json
[
  {
    "id": "site-1",
    "name": "Mirador Alto del Cafe",
    "category": "Mirador",
    "city": "Salento",
    "rating": 4.8,
    "image": "https://...",
    "description": "...",
    "location": { "lat": 4.63, "lng": -75.57 }
  }
]
```

## 3) Rutas recomendadas por IA

`GET /routes/recommended`

### Response esperada

```json
[
  {
    "id": "route-1",
    "name": "Ruta Cafetera Clasica",
    "difficulty": "Media",
    "estimatedHours": 6,
    "coordinates": [
      [4.6361, -75.5706],
      [4.6711, -75.6589],
      [4.7004, -75.7496]
    ]
  }
]
```

Las coordenadas deben pertenecer a puntos dentro de Caldas y representar
waypoints para ruteo vial (no lineas rectas).

## 4) Transcripcion de audio a texto

`POST /ai/transcribe`

### Request

`multipart/form-data`

- `audio`: archivo de audio (webm, wav, mp3)

### Response esperada

```json
{
  "text": "Quiero una ruta de cafe con avistamiento de aves para este fin de semana"
}
```

## 5) Plan de ruta a partir de prompt

`POST /routes/plan`

### Request

```json
{
  "transcript": "Quiero una ruta de cafe con avistamiento de aves para este fin de semana",
  "prompt": "Eres un asistente de turismo en Caldas..."
}
```

### Response esperada

```json
{
  "summary": "Plan sugerido para dos dias con enfoque cafe y naturaleza.",
  "routes": [
    {
      "id": "route-1",
      "name": "Ruta Cafetera Clasica",
      "difficulty": "Media",
      "estimatedHours": 6,
      "stops": ["Manizales", "Villamaria", "Finca Cafetera"],
      "coordinates": [
        [5.0689, -75.5174],
        [5.0129, -75.5003]
      ]
    }
  ]
}
```

## Encabezados esperados

Para rutas privadas, enviar:

```http
Authorization: Bearer <token>
```

## Fallback demo

Mientras backend no este completo, el frontend cae a datos mock:

- login demo
- sitios demo
- rutas demo

Esto acelera desarrollo de UI sin bloquear al equipo.
