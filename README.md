# Appointly

Appointment scheduling API and React frontend.

## Configuration

The API requires `MONGODB_URI` and `JWT_SECRET`. Copy `.env.example` to `.env` and set both values before starting the API. `FRONTEND_ORIGIN` defaults to `http://localhost:5173`, and `PORT` defaults to `8000`.

## Run locally

In the repository root, install the API dependencies and start the backend:

```bash
npm install
npm run dev
```

In a second terminal:

```bash
cd Frontend
npm install
npm run dev
```

Vite proxies `/api` to the backend on port `8000`. Set `VITE_API_URL` in `Frontend/.env` to use a different API origin.

## Validation

Run `npm run typecheck` at the repository root, and `npm run build` in `Frontend`.
