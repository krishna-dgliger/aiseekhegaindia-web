# AISeekhegaIndia Frontend

Next.js App Router + custom MDX docs site for AISeekhegaIndia.

## Setup

```bash
cp .env.example .env.local   # points at the Render API by default
npm install
npm run dev
```

Auth calls `NEXT_PUBLIC_API_BASE_URL` (default deploy: `https://aiseekhegaindia-backend.onrender.com`).

## Scripts

- `npm run dev` — local server at http://localhost:3000
- `npm run build` — production build
- `npm start` — serve production build
