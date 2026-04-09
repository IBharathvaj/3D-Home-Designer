# 🏛 ARCHAI — AI-Powered 3D House Design Platform

A full-stack, production-grade 3D house design application built with:

- **Frontend:** React + Vite + Three.js (via @react-three/fiber) + Zustand + Framer Motion
- **Backend:** Node.js + Express + MongoDB (Mongoose)
- **Auth:** JWT-based authentication

---

## 📁 Project Structure

```
archai/
├── frontend/          ← React app (Vite)
│   └── src/
│       ├── pages/          ← AuthPage, DashboardPage, EditorPage
│       ├── components/
│       │   ├── dashboard/  ← DesignCard, NewDesignModal
│       │   └── editor/     ← TopBar, Sidebar, LeftPanel, Viewport3D, RightPanel, StatusBar
│       ├── store/          ← Zustand global state (auth + designs)
│       ├── utils/          ← Axios API client
│       └── styles/         ← Global CSS
│
├── backend/           ← Express API server
│   ├── server.js
│   ├── config/        ← MongoDB connection
│   ├── models/        ← User, Design schemas
│   ├── controllers/   ← Auth, Design logic
│   ├── routes/        ← /api/auth, /api/designs, /api/user
│   ├── middleware/    ← JWT protect middleware
│   └── .env           ← Environment config
│
└── package.json       ← Root scripts (run both with concurrently)
```

---

## 🚀 Setup in VS Code

### Step 1 — Prerequisites

Make sure you have installed:
- **Node.js** v18+ → https://nodejs.org
- **MongoDB** (local) → https://www.mongodb.com/try/download/community
  OR use **MongoDB Atlas** (cloud, free tier) → https://cloud.mongodb.com

### Step 2 — Open in VS Code

```bash
# Open the archai folder in VS Code
code archai/
```

### Step 3 — Configure environment

Edit `backend/.env`:
```env
PORT=5000
NODE_ENV=development

# Local MongoDB:
MONGODB_URI=mongodb://localhost:27017/archai

# OR MongoDB Atlas (replace with your URI):
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/archai

JWT_SECRET=change_this_to_a_long_random_string_in_production
JWT_EXPIRE=7d

CLIENT_URL=http://localhost:5173
```

### Step 4 — Install dependencies

```bash
# From the archai root folder:
npm run install:all
```

This installs root, frontend, and backend dependencies.

### Step 5 — Start development

```bash
# From the archai root folder:
npm run dev
```

This starts both:
- **Backend API** → http://localhost:5000
- **Frontend App** → http://localhost:5173

Open http://localhost:5173 in your browser.

---

## 🔑 Features

### Authentication
- Register / Login with JWT tokens
- Tokens persist in localStorage via Zustand
- Protected routes redirect unauthenticated users

### Dashboard
- View all your designs in a responsive card grid
- **+ New Design** button (with project name, style, land dimensions)
- Filter designs by status (Draft / In Progress / Completed)
- Open, Duplicate, or Delete any design

### 3D Editor
- **Live 3D viewport** using Three.js + React Three Fiber
- Rooms rendered as real 3D geometry with walls, floors, ceilings
- Orbit controls (drag/zoom/pan)
- Multiple view modes: 3D / Floor Plan / Section / Sunlight / Thermal
- **Select a room** in the left panel → click it in viewport

### Properties Panel
- Edit room name, type, dimensions (W/L/H), position in 3D space
- Change wall materials (plaster/concrete/brick/wood/glass/marble)
- Change wall color with presets or color picker
- Change floor material
- Change design style (Modern/Minimal/Luxury/Wooden/Natural/Industrial/Traditional)
- Change exterior color

### Cost Estimation
- Real-time cost calculation (₹3,200/sqft baseline)
- Per-category breakdown (Foundation/Structure/Finishes/Plumbing/Electrical/Furniture)
- Per-room cost breakdown
- Timeline estimate

### Environment Simulation
- Click **Run Full Simulation** → generates Sunlight, Ventilation, Energy scores
- Scores are saved with the design

### Version Control
- **⌚ Version** button in topbar saves a snapshot
- View all versions in Left Panel → Versions tab
- Versions stored in MongoDB

### AI Chat Assistant
- AI Chat tab in right panel
- Contextual responses about your design (style suggestions, cost tips, layout advice)
- Replace with real OpenAI API key for production intelligence

### Auto-save
- Auto-saves every 60 seconds
- **Ctrl+S / Cmd+S** to save manually

---

## 🌐 API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/register | No | Create account |
| POST | /api/auth/login | No | Login |
| GET | /api/auth/me | Yes | Get current user |
| GET | /api/designs | Yes | List all designs |
| POST | /api/designs | Yes | Create design |
| GET | /api/designs/:id | Yes | Get design |
| PUT | /api/designs/:id | Yes | Update design |
| DELETE | /api/designs/:id | Yes | Delete design |
| POST | /api/designs/:id/version | Yes | Save version |
| POST | /api/designs/:id/duplicate | Yes | Duplicate design |
| PUT | /api/user/profile | Yes | Update profile |
| PUT | /api/user/password | Yes | Change password |

---

## 🔮 Extending for Production

### Add Real AI (OpenAI)
In `RightPanel.jsx`, replace the mock AI response with:
```js
const { data } = await axios.post('/api/ai/suggest', { designId: currentDesign._id, message: text });
```

Add an `/api/ai` route in backend using OpenAI SDK.

### Add Real-time Collaboration
- Install `socket.io` in backend
- Install `socket.io-client` in frontend
- Emit design updates via WebSocket

### Deploy
- **Frontend:** Vercel / Netlify (connect GitHub repo)
- **Backend:** Railway / Render / Heroku
- **Database:** MongoDB Atlas (free tier)

---

## 🛠 Tech Stack Summary

| Layer | Tech |
|-------|------|
| 3D Rendering | Three.js, @react-three/fiber, @react-three/drei |
| Frontend Framework | React 18 + Vite |
| State Management | Zustand (with persist middleware) |
| Routing | React Router v6 |
| Animations | Framer Motion |
| HTTP Client | Axios |
| Styling | CSS Modules + Google Fonts |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Authentication | JWT + bcryptjs |
| Notifications | react-hot-toast |

---

Made with ✦ by ARCHAI
