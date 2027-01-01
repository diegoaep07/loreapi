# LoreAPI

REST API construida con **Express** y **TypeScript** que expone las funcionalidades de la librería [`loredata`](https://www.npmjs.com/package/loredata) para generar personas y grupos coherentes a partir de universos de ficción (Breaking Bad, Game of Thrones, Harry Potter, etc.).

## Tabla de contenido

- [Características](#características)
- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Uso](#uso)
- [Endpoints](#endpoints)
- [Variables de entorno](#variables-de-entorno)
- [Scripts disponibles](#scripts-disponibles)
- [Tecnologías](#tecnologías)
- [Licencia](#licencia)
- [Autor](#autor)

## Características

- **Generación de personas**: Obtén una persona aleatoria de un universo aleatorio o de un universo específico.
- **Generación determinista**: Usa una semilla (`seed`) para obtener siempre la misma persona.
- **Generación de grupos**: Crea grupos de hasta 10 personas de un universo aleatorio o específico.
- **Listado de universos**: Consulta todos los universos disponibles.
- **Validación de parámetros**: Se validan el tamaño del grupo y la existencia del universo solicitado.
- **Health check**: Endpoint para verificar el estado del servidor.
- **Manejo de errores 404**: Respuesta JSON para rutas no encontradas.

## Requisitos

- Node.js (se recomienda la versión LTS más reciente)
- npm (incluido con Node.js)

## Instalación

1. Clona el repositorio:
   ```bash
   git clone https://github.com/diegoaep07/loreapi.git
   cd loreapi
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Compila el proyecto TypeScript:
   ```bash
   npm run build
   ```

## Uso

Inicia el servidor con:

```bash
npm start
```

Por defecto, el servidor se ejecuta en el puerto `8080`. Puedes cambiarlo definiendo la variable de entorno `PORT`.

Ejemplo con un puerto personalizado:

```bash
PORT=3000 npm start
```

La API estará disponible en `http://localhost:8080` (o el puerto que hayas configurado).

## Endpoints

Todas las respuestas son en formato JSON.

### `GET /health`

Verifica el estado del servidor.

**Respuesta de ejemplo:**

```json
{
  "status": "ok",
  "uptime": 123.456
}
```

### `GET /persona`

Obtiene una persona aleatoria de un universo aleatorio.

**Respuesta de ejemplo:**

```json
{
  "firstName": "Walter",
  "lastName": "White",
  "username": "heisenberg",
  "email": "blue_sky_cook@lospollos.com",
  "quote": "I am the one who knocks.",
  "profession": "Chemistry teacher",
  "interests": ["chemistry", "cooking", "family"],
  "address": {
    "street": "308 Negra Arroyo Lane",
    "city": "Albuquerque",
    "state": "NM"
  },
  "symbol": "☢️",
  "color": "#4c1d95",
  "universe": "breaking-bad",
  "universeName": "Breaking Bad"
}
```

### `GET /persona/:universe`

Obtiene una persona aleatoria del universo especificado.

**Parámetros de ruta:**

- `universe` (string, obligatorio): ID del universo (por ejemplo, `breaking-bad`, `game-of-thrones`).

**Errores:**

- `400 Bad Request`: Si el universo no existe.

**Ejemplo:**

```bash
curl http://localhost:8080/persona/breaking-bad
```

### `GET /persona/:universe/:seed`

Obtiene una persona determinista del universo especificado usando una semilla numérica.

**Parámetros de ruta:**

- `universe` (string, obligatorio): ID del universo.
- `seed` (number, obligatorio): Semilla numérica para generar resultados reproducibles.

**Errores:**

- `400 Bad Request`: Si el universo no existe o si `seed` no es un número.

**Ejemplo:**

```bash
curl http://localhost:8080/persona/matrix/42
```

### `GET /group/:size`

Obtiene un grupo de personas de un universo aleatorio.

**Parámetros de ruta:**

- `size` (number, obligatorio): Tamaño del grupo (debe ser mayor que 0 y menor o igual a 10).

**Errores:**

- `400 Bad Request`: Si `size` no está en el rango permitido.

**Ejemplo:**

```bash
curl http://localhost:8080/group/5
```

### `GET /group/:universe/:size`

Obtiene un grupo de personas del universo especificado.

**Parámetros de ruta:**

- `universe` (string, obligatorio): ID del universo.
- `size` (number, obligatorio): Tamaño del grupo (1–10).

**Errores:**

- `400 Bad Request`: Si el universo no existe o si `size` no es válido.

**Ejemplo:**

```bash
curl http://localhost:8080/group/game-of-thrones/3
```

### `GET /universes`

Devuelve la lista de todos los universos disponibles.

**Respuesta de ejemplo:**

```json
[
  {
    "id": "sherlock",
    "name": "Sherlock",
    "genre": ["crime", "drama", "mystery"],
    "description": "..."
  },
  {
    "id": "game-of-thrones",
    "name": "Game of Thrones",
    "genre": ["fantasy", "drama", "action"],
    "description": "..."
  }
  // ... 29 universos en total
]
```

### Manejo de errores 404

Cualquier ruta no definida devuelve:

```json
{
  "message": "Couldn't find that."
}
```

## Variables de entorno

| Variable | Descripción | Valor por defecto |
|----------|-------------|-------------------|
| `PORT`   | Puerto en el que se ejecuta el servidor | `8080` |

## Scripts disponibles

| Comando        | Descripción                                      |
|----------------|--------------------------------------------------|
| `npm run build`| Instala dependencias y compila TypeScript        |
| `npm start`    | Ejecuta el servidor desde `dist/main.js`         |
| `npm test`     | Compila y ejecuta el servidor (útil para pruebas)|

## Tecnologías

- **Express** – Framework web para Node.js
- **TypeScript** – Tipado estático para JavaScript
- **loredata** – Librería de generación de personas de universos de ficción

## Licencia

Este proyecto está bajo la licencia **MIT**. Consulta el archivo `LICENSE` para más detalles.

## Autor

**Diego Enríquez**  
- Sitio web: [https://diegoaep.codeberg.page/](https://diegoaep.codeberg.page/)  
- GitHub: [@diegoaep07](https://github.com/diegoaep07)

---

> **Nota:** `loredata` es una herramienta no oficial y no está afiliada a los titulares de los derechos de los universos, estudios o plataformas de streaming.
