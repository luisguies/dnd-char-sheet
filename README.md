# D&D 5e Character Sheet

Mobile app (Flutter) for players, web dashboard (Next.js) for the DM, and a shared backend (Node.js + MongoDB) with real-time sync.

## Layout

- **Server/** – Express API, Socket.IO, MongoDB, Discord OAuth2, SRD seed
- **Web/** – Next.js DM dashboard (campaigns, characters, live updates)
- **Mobile/** – Flutter player app (5e sheet, spell slots, SRD spells)

## Quick start (Windows)

### Prerequisites

- Node.js 20+, MongoDB (local or Docker), Flutter SDK
- Discord Application (for OAuth): https://discord.com/developers/applications

### 1. Backend

```powershell
cd Server
copy .env.example .env
# Edit .env: set MONGODB_URI, DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, JWT_SECRET
npm install
npm run dev
```

Seed SRD spells (optional):

```powershell
npm run seed
```

### 2. Web (DM dashboard)

```powershell
cd Web
copy .env.example .env
# Set NEXT_PUBLIC_API_URL=http://localhost:4000
npm install
npm run dev
```

Open http://localhost:3000 and log in with Discord.

### 3. Mobile (player app)

```powershell
cd Mobile
flutter pub get
flutter run
```

To use a different API URL (e.g. your machine’s IP for a device):

```powershell
flutter run --dart-define=API_BASE_URL=http://192.168.1.x:4000
```

### 4. Run with Docker (Server + Web + Mongo)

From the repo root:

```powershell
# Set env vars for Discord OAuth (optional): JWT_SECRET, DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET
docker-compose up -d
```

- API: http://localhost:4000  
- Web: http://localhost:3000  
- Mongo: localhost:27017  

Seed SRD inside the server container:

```powershell
docker-compose exec server npm run seed
```

## Auth

- **Web:** Log in via Discord at `/login`; the callback stores the access token and redirects to the dashboard.
- **Mobile:** API calls require a Bearer token. For full OAuth on mobile you’d add a deep link (e.g. `myapp://auth#accessToken=...`) from the server’s OAuth callback and store the token in the app. Until then, use the web app to create campaigns/characters; mobile can be used with a token if you expose one (e.g. dev only).

## API

- OpenAPI spec: `GET http://localhost:4000/openapi.json`
- Health: `GET http://localhost:4000/health`
