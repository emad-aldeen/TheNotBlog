# System Design - Blogging Platform

## 1. Architecture Overview

The platform uses a two-tier web architecture with a decoupled frontend and backend:

- Frontend: Next.js (React) application for UI and routing.
- Backend: Node.js + Express REST API for authentication and blog post management.
- State Management: Redux Toolkit in frontend for auth and posts state.

## 2. Major Components

### Frontend (Next.js)

- Auth pages for register/login.
- Posts listing page.
- Post details page.
- Dashboard for authenticated users to create, edit, and delete their own posts.
- Redux store with:
  - `authSlice`: token/user/session state.
  - `postsSlice`: posts collection, current post, CRUD action state.

### Backend (Express)

- Auth API:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
- Posts API:
  - `GET /api/posts`
  - `GET /api/posts/:id`
  - `POST /api/posts` (auth required)
  - `PUT /api/posts/:id` (owner only)
  - `DELETE /api/posts/:id` (owner only)

## 3. Design Pattern

A Singleton design pattern is used for the in-memory datastore service.

Reasoning:

- Ensures a single source of truth for users and posts within the API process.
- Avoids accidental multiple datastore instances during module imports.
- Keeps state behavior deterministic and easy to test.

## 4. Data Flow

1. User submits login/register in frontend.
2. Frontend dispatches Redux async thunk to auth API.
3. Backend validates payload, hashes passwords (register), signs JWT, returns user + token.
4. Frontend stores token/user in Redux and localStorage.
5. For post CRUD, frontend dispatches async thunks with `Authorization: Bearer <token>`.
6. Backend middleware verifies JWT, enforces ownership checks, and returns results.

## 5. Validation and Error Handling

- Request payload validation via Zod schemas.
- Centralized Express error middleware returns consistent JSON errors.
- Auth and ownership constraints return explicit HTTP status codes (`401`, `403`, `404`, `422`).

## 6. CI/CD Pipeline

GitHub Actions pipeline stages:

1. Install dependencies.
2. Lint frontend and backend.
3. Run automated tests with coverage.
4. Build frontend and backend.
5. Deploy jobs (conditional on main branch and secrets availability).

## 7. Deployment Strategy

- Frontend deployment target: Vercel (example integration in workflow).
- Backend deployment target: Render via deploy hook (example integration).

Environment variables and secret management are handled through GitHub Secrets and hosting platform settings.
