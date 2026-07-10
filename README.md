# Full-Stack Authentication System (React + Express + MongoDB)

[![Production Deploy](https://img.shields.io/badge/Vercel-Deployed-success?logo=vercel&logoColor=white&color=000000)](https://frontend-five-phi-90.vercel.app)
[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/aniruthramidi/auth-system)
[![Engine](https://img.shields.io/badge/Node.js-v18%2B-blue?logo=node.js)](https://nodejs.org)
[![Database](https://img.shields.io/badge/MongoDB-Active-brightgreen?logo=mongodb)](https://mongodb.com)

A complete, production-ready full-stack authentication system built using a React (Vite) frontend, a Node.js + Express backend, and Mongoose database schemas. It conforms to robust security, strict request input validations, Winston logging, and graceful signal handlers.

---

## 🚀 Live Cloud Deployments

The complete application is hosted live on Vercel:

- **Frontend client (React + Vite)**: **[https://frontend-five-phi-90.vercel.app](https://frontend-five-phi-90.vercel.app)**
- **Backend API (Express Serverless)**: **[https://backend-iota-six-59.vercel.app/v1](https://backend-iota-six-59.vercel.app/v1)**

---

## 🔑 Key Features & Best Practices Met

### 1. Error Handling & Stability
- **Global Error Middleware**: Converts mongoose ValidationError, duplicate key issues (11000), and invalid ObjectIds into a standardized JSON API error response structure.
- **catchAsync Wrapper**: Automates promise rejection catches across router controllers to eliminate try-catch boilerplate.
- **Fail-Safe Startup**: Employs Zod schemas to parse and validate process configurations (DB URIs, ports, JWT keys) upon boot; crashes immediately if parameters are invalid.

### 2. Secure Token Rotation (JWT + Refresh Tokens)
- **Token Dual-Pairing**: Short-lived Access Tokens (15 min) verify routes, while long-lived database-persisted Refresh Tokens (30 days) handle session persistence.
- **Silent Refresh Interceptor**: The frontend API client (`api.js`) automatically intercepts `401 Unauthorized` token expiry errors, silently requests new credentials from `/auth/refresh-tokens`, and retries the failed request seamlessly.
- **Revocation / Blacklisting**: Logging out completely deletes/invalidates the refresh token record in the database.

### 3. Password Security & Database Safety
- **Bcrypt Hashing**: Hashes passwords pre-save inside `user.model.js` with a work factor of 8.
- **Sanitized MongoDB Queries**: Excludes sensitive properties (like hashed passwords) from JSON payloads by default and protects against NoSQL injections.
- **Local MongoDB active checking**: Safe mongoose connections utilizing pool reuse.

### 4. Route Guards & Modern Dashboard UI
- **Protected Routing**: React Route Guards restrict unauthorized visitors from loading dashboard pages.
- **Spectacular Dark UI**: Hand-crafted dark theme styling featuring glowing inputs, clean responsive grids, glassmorphism cards, and smooth micro-animations.

---

## 📂 Directory Layout

```
auth-system/
├── backend/                  # Node.js + Express Backend API
│   ├── api/                  # Vercel Serverless Function entrypoint
│   ├── src/
│   │   ├── config/           # db.js (Mongoose), environment.js (Zod), logger.js (Winston)
│   │   ├── controllers/      # auth.controller.js, user.controller.js
│   │   ├── middleware/       # auth.js (JWT verify), errorHandler.js, validate.js
│   │   ├── models/           # user.model.js (bcrypt), token.model.js (refresh)
│   │   ├── routes/           # index.js aggregator, auth.routes.js, user.routes.js
│   │   ├── services/         # pure business/DB query logic
│   │   ├── utils/            # ApiError.js exception class, catchAsync.js helper
│   │   └── validations/      # Zod validation schemas
│   ├── Dockerfile            # Production container blueprint
│   ├── vercel.json           # Vercel Serverless rewrites configuration
│   └── package.json
│
└── frontend/                 # Vite + React Client App
    ├── src/
    │   ├── components/       # ProtectedRoute.jsx route guard layout
    │   ├── context/          # AuthContext.jsx session state wrapper
    │   ├── pages/            # Login.jsx, Register.jsx, Dashboard.jsx
    │   ├── utils/            # api.js intercepting request client
    │   ├── App.jsx           # React router mapping
    │   ├── index.css         # Premium custom Vanilla CSS stylesheet
    │   └── main.jsx          # React app DOM mounter
    ├── vercel.json           # Vercel SPA rewrites configuration
    └── package.json
```

---

## 💻 Running Locally (Recommended)

To test the application locally on your computer:

### 1. Prerequisites
Ensure you have **Node.js (v18+)** installed and a local **MongoDB service** running on port `27017` (e.g. `mongodb://127.0.0.1:27017`).

### 2. Clone and Setup Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Run Backend Server
Start the Express server connecting to your local database:
```bash
cd backend
node src/server.js
```
*Loads API listener on `http://localhost:5001` (Adjusted to avoid AirPlay conflict on macOS port 5000).*

### 4. Run Frontend Client
Start Vite development server:
```bash
cd frontend
npm run dev
```
*Serves hot-reloading client on **`http://localhost:5174`**.*

---

## 🧪 Testing the API
We have built an automated API integration test runner. If the local backend is active, run this inside the `backend` folder to execute test assertions (Registration, Login, Profile checks, Token rotation, Logout checks):

```bash
node src/test-api.js
```

---

## 🚀 Setting Up Live Database Environment on Vercel

If you want the production Vercel site to connect to a cloud MongoDB Atlas database:
1. Go to your **[Vercel Dashboard](https://vercel.com/dashboard)**.
2. Select your `backend` project > **Settings** > **Environment Variables**.
3. Add the following keys:
   - `MONGODB_URI` = `mongodb+srv://<dbUser>:<password>@cluster0.xxxx.mongodb.net/auth-system?retryWrites=true&w=majority` *(Your Atlas connection URI)*
   - `JWT_SECRET` = `f7e9b28a1c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f` *(Secret access key)*
   - `JWT_REFRESH_SECRET` = `a1b2c3d4e5f67890abcdef1234567890abcdef1234567890abcdef1234567890` *(Secret refresh key)*
4. Go to **Deployments** and trigger a **Redeploy** to load the variables.
