# Smart Household Food Management System

This workspace is prepared for a 2-repo setup:

- `frontend` repo: Expo mobile app
- `backend` repo: Node.js / Express API + database

There is no standalone shared repo in this approach. Backend is the source of truth for data contract, validation, and database schema.

## How to split into 2 repos

### Frontend repo

- Expo app
- Navigation
- UI components
- API client
- UI types derived from backend contract

### Backend repo

- Express API
- Database schema, migrations, and seeds
- OpenAPI contract
- Business logic and validation

## Current workspace contents

- `frontend/`
- `backend/`
- `backend/openapi/openapi.yaml`
- `backend/database/schema.sql`

## Backend contract

- `GET /api/health` returns service status
- OpenAPI file lives at `backend/openapi/openapi.yaml`

## Frontend contract usage

- API base URL comes from `EXPO_PUBLIC_API_URL`
- Client helper lives at `frontend/src/services/apiClient.ts`
- Shared data shape is mirrored in `frontend/src/types/api.ts`

## Local run

```bash
npm install
npm run dev:api
npm run start -w frontend
```
