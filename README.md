# EventSphere AI - Enterprise Platform Foundation

EventSphere AI is a production-grade, scalable, AI-powered event management platform designed with modern SaaS aesthetics.

This repository is organized as a split workspace folder architecture containing:
- **`frontend/`**: The user client built using React 18, Vite, Tailwind CSS v3, Zustand, and Framer Motion.
- **`backend/`**: The REST API layer powered by Node.js, Express.js, MySQL, and Sequelize ORM.

## Project Folder Structure

```
EventSphere/
├── frontend/             # React 18 + Vite Web Application
│   ├── src/
│   │   ├── api/          # Axios base instances & token interceptors
│   │   ├── components/
│   │   │   ├── layout/   # Responsive layout panels (Sidebar, Navbar, MobileNav)
│   │   │   └── ui/       # Animated UI components (Button, Modal, Input, etc.)
│   │   ├── pages/        # Dashboard, Landing, & Auth view structures
│   │   ├── routes/       # React Router setup & token security gates
│   │   ├── stores/       # Zustand session & layout theme managers
│   │   └── styles/       # Global styles with custom Tailwind grid tokens
│   ├── tailwind.config.js
│   └── vite.config.js
└── backend/              # Node.js + Express REST API Server
    ├── src/
    │   ├── config/       # Sequelize database pools
    │   ├── controllers/  # Auth endpoint controls (sign-up, login)
    │   ├── middlewares/  # Error formatters & JWT validators
    │   ├── models/       # UUID schema definitions (User mapping)
    │   ├── routes/       # Express router namespaces
    │   └── server.js     # Express server bootstrapper
    └── .env.example
```

## Running the Application

### 📡 API Server (Backend)
Navigate to the `backend` directory, configure environment variables in `.env`, and start the development server:
```bash
cd backend
npm run dev
```
*Port default: `http://localhost:5000`*

### 💻 Client Webapp (Frontend)
Navigate to the `frontend` directory and start the Vite compilation dev server:
```bash
cd frontend
npm run dev
```
*Port default: `http://localhost:5173`*
