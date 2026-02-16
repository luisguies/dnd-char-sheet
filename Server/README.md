# D&D Character Sheet API

Node.js + Express + Socket.IO + MongoDB. See `.env.example` for required env vars.

## Run

```bash
npm install
cp .env.example .env   # edit with your MongoDB and Discord OAuth
npm run dev
```

## OpenAPI

- Spec: `GET http://localhost:4000/openapi.json`
- Typed clients: `Web/lib/api-types.ts` and `Web/lib/api-client.ts` (TypeScript), `Mobile/lib/api/types.dart` and `Mobile/lib/api/api_client.dart` (Dart) are kept in sync with this spec. For automated codegen you can use `npx openapi-typescript http://localhost:4000/openapi.json -o ../Web/lib/api-generated.ts` and OpenAPI Generator for Dart.

## Seed SRD

```bash
npm run seed
```

Optional: set `ENRICH_SRD=1` to also fetch SRD spells from Open5e.
