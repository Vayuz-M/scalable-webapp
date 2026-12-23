# Scalable Web App - Starter

This archive contains a starter **frontend** (Next.js + Tailwind) and **backend** (Node.js + Express + MongoDB) for the internship assignment.

## Quick start (development)

### Backend
1. `cd backend`
2. Copy `.env.example` to `.env` and set `MONGO_URI` and `JWT_SECRET`.
3. `npm install`
4. `npm run dev` (requires nodemon) or `npm start`

### Frontend
1. `cd frontend`
2. Copy `.env.local.example` to `.env.local` and set `NEXT_PUBLIC_API_URL` (default: http://localhost:4000/api)
3. `npm install`
4. `npm run dev`

## Notes
- This starter stores JWT in localStorage for simplicity. For production, use httpOnly cookies and refresh tokens.
- Requires Node.js 20.19 or newer.
- Run the backend tests with `npm test` in `backend/` (needs MongoDB; set `TEST_MONGO_URI` to choose the server).
- The backend expects MongoDB running at the URI you provide.
- Postman collection example is included in the top-level `postman_collection.json`.
