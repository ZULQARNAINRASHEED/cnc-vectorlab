# CNC VectorLab

A browser-based vector design editor for CNC cutting, inspired by CorelDRAW.
Users will draw designs in the browser, convert images to vectors, use AI
help, and export SVG / DXF files for CNC machines.

**Main rule of this project: Accuracy first, AI second, CNC export third.**
A design with wrong measurements wastes real material on a CNC machine,
so the editor must draw in exact millimetres (mm) before anything else.

## Team

- Malik Zulqarnain Rasheed
- Syeda Asmat Zahra Naqvi

## How we divide the work (page-wise)

Each person takes one page and builds **both** its frontend (React) and its
backend (Laravel API). Example: whoever takes the Login page makes the
login screen *and* the login API.

Suggested first pages (confirm together before starting):

| Page | What it does |
| --- | --- |
| Home / Landing | First page visitors see |
| Login / Register | Account banana aur login, Laravel Sanctum token ke sath |
| Dashboard | User ke saved projects ki list |
| Editor | Drawing wala page — ye sab se bara hai, isay hisso mein baantna hai: canvas + tools aik banda, layers + properties + save/export dusra banda |

Shared things to decide together first: colors/theme, API base URL,
login token kahan save hoga, aur design ka data (JSON) kis shape mein hoga.

## Tech stack

- Frontend: React + Vite (in `frontend/`)
- Vector drawing: SVG (browser mein lines/shapes draw karne ka tareeqa)
- Geometry (baad mein): Paper.js, phir Clipper2
- Image to vector (baad mein): VTracer (free, open-source)
- Backend: Laravel + MySQL + Sanctum (in `backend/`, abhi banana hai)
- Export: SVG aur DXF

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Browser mein jo link terminal de, wo kholo (aam tor par http://localhost:5173).

## Create the backend (next step)

Backend folder abhi khali hai. Laravel project banane ke liye:

```bash
composer create-project laravel/laravel backend
```

(Computer par PHP aur Composer install hona chahiye. XAMPP ho to PHP mil jata hai.)

## Project phases

1. **Editor foundation** — canvas, zoom/pan, rectangle/circle/line, select/move, undo/redo
2. **Vector engine** — Bezier curves, node editing, weld/trim/intersect, offset/mirror
3. **Image to vector** — photo upload, tracing, safai (node kam karna)
4. **AI designer** — likh kar design banwana (text-to-vector)
5. **CNC export** — SVG/DXF, sahi mm size, geometry check
6. **SaaS platform** — dashboard, projects save, history, live deployment

Pehla milestone: 100 x 100 mm ka rectangle bilkul sahi size mein bane,
save ho, dobara khule, aur SVG export ka size bhi wahi nikle.
AI is ke baad ayegi, pehle nahi.

Detail plan: `docs/PLAN.md`
