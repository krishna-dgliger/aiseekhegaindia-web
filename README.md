# AISeekhegaIndia Frontend

Next.js App Router + custom MDX docs site for AISeekhegaIndia.

## Setup

```bash
cp .env.example .env.local
# local: NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
npm install
npm run dev
```

On Netlify, leave `NEXT_PUBLIC_API_BASE_URL` empty — `/api` and `/auth` are proxied to Render (same-origin cookies).

## Scripts

- `npm run dev` — local server at http://localhost:3000
- `npm run build` — production build
- `npm start` — serve production build
