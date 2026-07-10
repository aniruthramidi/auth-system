# Full-Stack Authentication System (React + Node.js/Express + MongoDB)

A complete, production-ready full-stack authentication system built using a React (Vite) frontend, a Node.js + Express backend, and Mongoose schemas, conforming to robust security, request validation, logging, and graceful shutdown standards.

---

## Features & Implementation Details

### 🔑 1. React Forms & Frontend UI
- **Sign Up / Login**: Created custom-validated reactive components (`Login.jsx`, `Register.jsx`) with dynamic error handling alerts, password matching checks, and email verification.
- **Sleek Vanilla CSS**: Designed with a premium custom stylesheet (`index.css`) featuring deep charcoal backgrounds, neon indigo/purple accents, glowing inputs, glassmorphic layout containers, and smooth animation transitions.

### 🛡️ 2. Secure Backend APIs (JWT + Refresh Tokens)
- **Short-Lived Access Tokens**: Signed JWT access tokens with a 15-minute expiration period.
- **Long-Lived Refresh Tokens**: Persisted rotation-safe refresh tokens in MongoDB to manage session durations and allow instant session revocation (blacklisting) upon logout.
- **Auto-Refresh Interceptor**: Configured the frontend client (`api.js`) to intercept expired `401 Unauthorized` responses and silently request token rotations without interrupting the user.

### 🔒 3. Password Hashing (Bcrypt)
- Used `bcrypt` for secure server-side password hashing.
- Embedded a Mongoose pre-save hook in `user.model.js` to automatically hash user credentials and added a `.comparePassword()` static evaluator for safe database checks.

### 🚧 4. Protected Routes
- **Frontend Guards**: Implemented `<ProtectedRoute>` components in React Router DOM to redirect guest users to `/login` and prevent authenticated users from navigating back to public forms.
- **Backend Auth Middleware**: Created `auth.js` middleware utilizing Bearer tokens to safeguard API endpoints (e.g., user profiles).

### 📊 5. Profile Management Dashboard
- Built a dashboard showing user IDs, names, emails, and permissions.
- Developed editing states to modify username/email details directly in the UI.

---

## Directory Layout

```
auth-system/
├── backend/                  # Node.js + Express Backend
│   ├── src/
│   │   ├── config/           # environment variables, Mongoose DB connection, Winston logger
│   │   ├── controllers/      # auth controller, user profile controller
│   │   ├── middleware/       # JWT auth, errorHandler, validate, requestLogger
│   │   ├── models/           # User schema (bcrypt), Token schema (refresh tokens)
│   │   ├── routes/           # routing mounts for auth & profiles
│   │   ├── services/         # business logic modules
│   │   ├── utils/            # ApiError & catchAsync helpers
│   │   ├── validations/      # Zod validation schemas
│   │   ├── app.js            # Express app middleware bindings
│   │   └── server.js         # Production start-script & graceful shutdown signal handler
│   │   └── test-offline.js   # Mock Database in-memory offline runner
│   ├── .env
│   └── package.json
│
└── frontend/                 # Vite + React Frontend
    ├── src/
    │   ├── components/       # ProtectedRoute and PublicRoute layouts
    │   ├── context/          # AuthContext provider
    │   ├── pages/            # Login, Register, Dashboard page forms
    │   ├── utils/            # api request interceptor client
    │   ├── App.jsx           # router mapping
    │   ├── index.css         # Custom Vanilla CSS Dark Mode styles
    │   └── main.jsx          # React app mounter
    ├── index.html
    └── package.json
```

---

## Getting Started & Local Development

### 1. Installation
Run npm installs in both project directories:

```bash
# Install backend dependencies
cd auth-system/backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Running Backend (Offline In-Memory Mock Dev Mode)
To test the full signup, login, dashboard, profile editing, and token refresh workflows immediately **without needing a running MongoDB server**, we created a mock offline runner that loads data in-memory:

```bash
cd auth-system/backend
node src/test-offline.js
```
*(Starts Express mock auth server on `http://localhost:5000`)*

*(Note: For production/real MongoDB, set your connection URL in `backend/.env` and start via `npm run dev`)*

### 3. Running Frontend
Spin up the Vite development server:

```bash
cd auth-system/frontend
npm run dev
```
*(Open the console link, typically `http://localhost:5173/`, to test the system in your browser)*

---

## Verification Scenarios

1. **Sign Up Verification**: Visit `/register`, input incorrect fields (e.g. invalid email format, password under 8 characters, or mismatching passwords) to trigger validation. Enter correct fields to trigger automatic login and dashboard navigation.
2. **Access Security**: Try navigating directly to `http://localhost:5173/dashboard` while signed out; the router automatically guards the route and redirects to `/login`.
3. **Profile Settings**: Click **Edit Profile Information** on the dashboard, update the user name/email, and verify the changes save immediately.
4. **Token Rotation / Session Expiry**: Observe network traffic: after access tokens expire, the API client automatically queries `/auth/refresh-tokens` using the persisted refresh token to fetch new credentials, and retries the original request.
5. **Logout Task**: Click **Log Out** on the dashboard header, verify the session is deleted from storage and active backend databases/arrays, and verify you are routed back to the login form.
