# Consultation Management System — Frontend

A Next.js frontend for the Consultation Management System technical assignment. It integrates with the Django + DRF backend over JWT authentication and lets staff manage patients, consultations, and AI-powered clinical summaries.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| HTTP client | Axios (with auto token-refresh interceptor) |
| Auth | JWT stored in cookies via `js-cookie` |
| Notifications | `react-hot-toast` |
| AI summary rendering | `react-markdown` |
| Date formatting | `date-fns` |

---

## Prerequisites

- Node.js 18+
- The backend running at `http://localhost:8000` (see the backend repository for setup)

---

## Setup and Running

```bash
# 1. Install dependencies
npm install

# 2. Copy the environment file
cp .env.example .env.local

# 3. Start the development server
npm run dev
```

The app is available at **http://localhost:3000**.

The only environment variable is `NEXT_PUBLIC_API_URL`, which defaults to `http://localhost:8000/api/v1` and works with the local Docker backend without any changes.

---

## Authentication

The app has a full authentication flow with two screens on `/login`:

### Sign In
Use an existing account (username + password). If the backend is freshly set up with a superuser, use those credentials here.

### Sign Up
Create a new account directly from the UI. Required fields are `username`, `password`, and `password_confirm`. `email`, `first_name`, and `last_name` are optional. On success the user is immediately signed in and redirected to the patients page.

### Sign Out
The sign-out button in the navbar calls `POST /auth/logout/` to blacklist the refresh token server-side before clearing all tokens locally.

### Token Refresh
When an access token expires, the Axios interceptor automatically calls `POST /auth/token/refresh/` with the stored refresh token. Because the backend rotates refresh tokens, both new tokens are saved back to cookies transparently.

---

## Features

| Feature | Location |
|---|---|
| Sign in / Sign up (tabbed) | `/login` |
| Server-side logout + token blacklist | Navbar → Sign out |
| Automatic JWT refresh | Axios interceptor (transparent) |
| List and create patients | `/patients` |
| List and create consultations | `/consultations` |
| Filter consultations by patient | `/consultations?patient={id}` or via "View Consultations" on a patient card |
| Generate AI summary (async + polling) | Consultation card → "Generate AI Summary" |
| Rendered markdown AI summary | Appears on the card once the background task completes |
| Pagination on all list views | Patients and consultations pages |

---

## Project Structure

```
src/
├── app/
│   ├── (app)/                      # Authenticated route group
│   │   ├── layout.tsx              # Auth guard + Navbar
│   │   ├── patients/page.tsx
│   │   └── consultations/page.tsx
│   ├── login/page.tsx              # Sign In / Sign Up tabs
│   ├── page.tsx                    # Redirects → /patients
│   ├── layout.tsx                  # Root layout (AuthProvider + Toaster)
│   └── globals.css
├── components/
│   ├── Navbar.tsx
│   ├── Modal.tsx
│   ├── Pagination.tsx
│   ├── PatientCard.tsx
│   ├── PatientForm.tsx
│   ├── ConsultationCard.tsx
│   └── ConsultationForm.tsx
├── context/
│   └── AuthContext.tsx             # Auth state, login, signup, logout
├── lib/
│   └── axios.ts                    # Axios instance with JWT interceptors
├── services/
│   ├── auth.ts                     # signup, login, logout, token refresh
│   ├── patients.ts
│   └── consultations.ts
└── types/
    └── index.ts                    # Shared TypeScript interfaces
```

---

## Assumptions Made

1. **Full sign-up flow is available.** The backend now exposes `POST /auth/signup/`, so any new user can register directly from the UI without needing a superuser created on the server.
2. **Tokens rotate on refresh.** Every time an expired access token is refreshed, the backend also returns a new refresh token. Both tokens are saved back to cookies by the Axios interceptor so sessions stay seamless.
3. **Server-side logout.** Signing out sends the refresh token to `POST /auth/logout/` where it is blacklisted. Tokens are then removed from cookies regardless of the server response to ensure the user is always signed out locally.
4. **Token storage in cookies.** Cookies are used over `localStorage` to play nicely with SSR hydration.
5. **All styles are Vanilla CSS.** A single `globals.css` design-system file with CSS custom properties handles all theming — no Tailwind or CSS-in-JS.
6. **CORS is expected to be open on the backend.** The backend documentation confirms `CORS_ALLOW_ALL_ORIGINS = True` for development, so no proxy configuration is needed.
