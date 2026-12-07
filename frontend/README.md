# GymPulse Pro | Phase 3 MVP

React and TypeScript client for the Laravel and PostgreSQL application. The client uses the same-origin `/api/v1` routes. In development, Vite proxies them to `http://127.0.0.1:8000`.

Run the Laravel setup in [backend/README.md](../backend/README.md), then run these commands from this directory.

```powershell
npm install
npm run dev
```

Open the URL printed by Vite. Sign in with the administrator created by `gympulse:create-admin`. The administrator can add an employee with the `User` role for reception access.

Run `npm run build` for TypeScript checking and a production bundle. When hosting the bundle, route `/api/*` to Laravel before serving the SPA fallback. The client uses Laravel session and CSRF cookies.
