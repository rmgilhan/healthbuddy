# HealthBuddy

A personal health companion web app built on the MERN stack. Track appointments, manage medications, and get a daily health snapshot — all in one place.

**Stack**: React 18 · Vite · TypeScript · Tailwind CSS · Express · MongoDB · Mongoose · JWT

---

## Table of Contents

1. [Local Development](#local-development)
2. [Docker (Containerised Dev)](#docker-containerised-dev)
3. [Running Tests](#running-tests)
4. [Production Build](#production-build)
5. [Deploy to Render (Backend)](#deploy-to-render-backend)
6. [Deploy to Vercel (Frontend)](#deploy-to-vercel-frontend)
7. [Environment Variables Reference](#environment-variables-reference)
8. [API Overview](#api-overview)

---

## Local Development

### Prerequisites

- Node.js 20+
- npm 9+ (workspaces support)
- MongoDB running locally **or** a [MongoDB Atlas](https://www.mongodb.com/atlas) connection string

### 1. Install dependencies

```bash
git clone https://github.com/your-org/healthbuddy.git
cd healthbuddy
npm install          # installs all workspace deps from the root
```

### 2. Configure environment variables

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env` — at minimum set `MONGODB_URI` and `JWT_SECRET`.  
Edit `client/.env` — `VITE_API_BASE_URL` defaults to `http://localhost:5000/api` which is correct for local dev.

### 3. Start both servers

Open two terminals:

```bash
# Terminal 1 — API (http://localhost:5000)
npm run dev:server

# Terminal 2 — Frontend (http://localhost:5173)
npm run dev:client
```

---

## Docker (Containerised Dev)

Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
# Build and start MongoDB + API + Frontend in one command
docker compose up --build

# Services:
#   Frontend  →  http://localhost:3000
#   API       →  http://localhost:5000
#   MongoDB   →  localhost:27017
```

> **Note**: The Docker setup uses the production builds of both services.  
> For hot-reload during development, use the local dev setup above.

To stop and remove containers:

```bash
docker compose down
```

To also wipe the MongoDB volume:

```bash
docker compose down -v
```

---

## Running Tests

```bash
# All tests (server then client)
npm test

# Server only
npm run test:server

# Client only
npm run test:client
```

---

## Production Build

Builds the TypeScript server and the Vite client bundle:

```bash
npm run build
# Output:
#   server/dist/   ← compiled Node.js app
#   client/dist/   ← static frontend assets
```

---

## Deploy to Render (Backend)

1. Push your code to GitHub.
2. Go to [render.com](https://render.com) → **New** → **Web Service**.
3. Connect your GitHub repo and set **Root Directory** to `server`.
4. Render will auto-detect `render.yaml`. Confirm these settings:
   - **Build command**: `npm install && npm run build`
   - **Start command**: `npm start`
5. Under **Environment**, add the following secrets:

   | Key | Value |
   |-----|-------|
   | `MONGODB_URI` | Your Atlas connection string |
   | `JWT_SECRET` | A long random string (`openssl rand -hex 64`) |
   | `CLIENT_ORIGIN` | Your Vercel frontend URL (e.g. `https://healthbuddy.vercel.app`) |
   | `NODE_ENV` | `production` |
   | `PORT` | `5000` |

6. Click **Deploy**. Note the service URL (e.g. `https://healthbuddy-api.onrender.com`).

---

## Deploy to Vercel (Frontend)

1. Go to [vercel.com](https://vercel.com) → **Add New Project**.
2. Import your GitHub repo and set **Root Directory** to `client`.
3. Vercel auto-detects Vite. Confirm:
   - **Build command**: `npm run build`
   - **Output directory**: `dist`
4. Under **Environment Variables**, add:

   | Key | Value |
   |-----|-------|
   | `VITE_API_BASE_URL` | Your Render API URL + `/api` (e.g. `https://healthbuddy-api.onrender.com/api`) |

5. Click **Deploy**.
6. Copy the Vercel URL and paste it as `CLIENT_ORIGIN` in your Render environment variables, then redeploy the backend.

---

## Environment Variables Reference

### `server/.env`

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | HTTP port (default `5000`) |
| `NODE_ENV` | No | `development` or `production` |
| `MONGODB_URI` | **Yes** | MongoDB connection string |
| `JWT_SECRET` | **Yes** | Secret key for signing JWTs |
| `CLIENT_ORIGIN` | **Yes** | Allowed CORS origin (frontend URL) |

### `client/.env`

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_BASE_URL` | **Yes** | Full base URL of the API including `/api` |

---

## API Overview

All protected routes require `Authorization: Bearer <token>`.

### Auth

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login, receive JWT |
| GET | `/api/auth/me` | Yes | Get current user |

### Appointments

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/appointments` | Paginated list (`?page=1&limit=10&status=upcoming`) |
| GET | `/api/appointments/upcoming` | Next upcoming appointment |
| POST | `/api/appointments` | Create appointment |
| PUT | `/api/appointments/:id` | Update appointment |
| DELETE | `/api/appointments/:id` | Delete appointment |

### Medications

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/medications` | List all medications |
| GET | `/api/medications/today` | Today's active medications with next dose time |
| POST | `/api/medications` | Create medication |
| PUT | `/api/medications/:id` | Update medication |
| PATCH | `/api/medications/:id/toggle` | Toggle `isActive` |
| DELETE | `/api/medications/:id` | Delete medication |
