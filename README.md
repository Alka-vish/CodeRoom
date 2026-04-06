# 🚀 CodeRoom

**CodeRoom** is a high-performance, real-time collaborative JavaScript editor. Built for developers who need to pair program or brainstorm logic in sync, it provides a seamless "Google Docs-style" editing experience for JavaScript code.

## ✨ Key Features
* **Real-time JS Collaboration:** Powered by **Yjs CRDTs** for conflict-free, instantaneous syncing.
* **Monaco Intelligence:** Uses the same engine as VS Code, providing JavaScript syntax highlighting and smart indentation.
* **Live Presence:** A dedicated sidebar shows exactly who is currently active in the "Room."
* **Zero-Config Join:** Users can hop into a session just by entering a username.
* **Docker Optimized:** Includes a professional multi-stage Dockerfile for easy deployment.

## 🛠️ Tech Stack
* **Frontend:** React, Vite, Monaco Editor, Y-Monaco
* **Sync Engine:** Yjs (Shared Types), y-socket.io (Persistence)
* **Backend:** Node.js, Express, Socket.io
* **DevOps:** Docker (Node 20 Alpine)

## 🚦 Getting Started

### 1. Local Setup (Development)
If you want to run the frontend and backend separately for development:

**Backend:**
```bash
cd backend
npm install
npm start