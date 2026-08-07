# Full-Stack Blogging Platform

This repository contains a full-stack blogging platform:

- `frontend`: Next.js + Redux Toolkit app
- `backend`: Node.js + Express REST API

## Quick Start

1. Install dependencies:
   - `npm install`
2. Run both apps in development:
   - `npm run dev`
3. Backend runs on `http://localhost:4000`
4. Frontend runs on `http://localhost:3000`

## Environment Variables

### Backend (`backend/.env`)

- `PORT=4000`
- `JWT_SECRET=change-this-in-production`
- `CORS_ORIGIN=http://localhost:3000`

### Frontend (`frontend/.env.local`)

- `NEXT_PUBLIC_API_URL=http://localhost:4000/api`

## Scripts

- `npm run lint`
- `npm run test`
- `npm run test:coverage`
- `npm run build`

## Additional Features

- Categories for posts (create/edit/list)
- Comments on post details (add/delete with ownership checks)
- Likes for posts (toggle)

### Serverless Functions

The app uses Next.js serverless routes for selected backend functionality:

- `GET /api/serverless/categories`
- `POST /api/serverless/posts/:postId/like`

Set this environment variable for frontend server runtime when needed:

- `BACKEND_API_URL=http://localhost:4000/api`

## Docker Deployment

Run the full stack (frontend + backend) with one command:

- `docker compose up --build`

Services:

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:4000`

To stop and remove containers:

- `docker compose down`

## CI/CD

GitHub Actions workflow is defined in `.github/workflows/ci-cd.yml`.
It includes linting, testing, and deployment jobs.
