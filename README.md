# PlanCraft — Full-Stack 2D Floor-Plan Studio

PlanCraft is a Next.js + TypeScript + MongoDB (Mongoose) + Konva full-stack application for designing architectural 2D floor plans.

## Features

- **2D Floor-Plan CAD Editor (`/editor/[projectId]`)**:
  - Draw walls with endpoint & grid snapping, Shift-key 45°/90° angle constraint, editable thickness (`12cm`/`15cm`/`20cm`), and live length callouts.
  - Draw rectangular room zones with live area (`m²` / `sq ft`) and dimension labels, category tints, and corner resize handles.
  - Snap doors (with 4 swing directions) and windows onto nearby walls automatically.
  - Place, move, resize, duplicate, and rotate 22+ furniture & architectural fixtures.
  - Measure distances, place text annotations, undo/redo (`Ctrl+Z` / `Ctrl+Y`), auto-save, save named version snapshots, and export to **PNG**, **SVG**, and **JSON**.
- **Workspace & Project Management**:
  - Authentication (`/register`, `/login`) with scrypt password hashing and HMAC-SHA256 JWT tokens (HTTP-only cookie + Bearer header support).
  - Pre-seeded architectural templates (`/templates`) and full project CRUD (`/dashboard`, `/projects`, `/settings`).
- **MongoDB + Zero-Config Dev Fallback**:
  - Set `MONGODB_URI` in `.env.local` to connect directly to MongoDB Atlas or local MongoDB.
  - When `MONGODB_URI` is left blank, PlanCraft automatically persists data in `.data/plancraft-dev.json` with seeded templates and a ready-to-use demo account (`demo@plancraft.app` / `Demo@1234`).

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API & Postman Testing

Import `postman/PlanCraft.postman_collection.json` and `postman/PlanCraft.postman_environment.json` into Postman, start the dev server, and run the collection via Collection Runner.
