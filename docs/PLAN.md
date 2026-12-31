# CNC VectorLab — Plan

## Pehla milestone (Milestone 1: Professional Vector Canvas)

AI ke baghair, sirf editor. Ye tests pass hon to aage barhna hai:

- [ ] 100 x 100 mm ka rectangle bilkul sahi size mein bane
- [ ] Circle apne diye hue diameter (golai ka size) ke sath bane
- [ ] Bezier curve (ghumao wali line) bane aur edit ho
- [ ] Node (point) move karne se baaki design na bigre
- [ ] Zoom/pan karne se asal mm size na badle
- [ ] Project save karke dobara khule to size waisa ka waisa ho
- [ ] SVG export ka size asal design jitna hi ho

## Database tables (backend banne par)

- `users` — accounts
- `projects` — saved designs
- `design_versions` — purane versions
- `design_objects` — shapes aur paths
- `uploaded_images` — user ki upload ki hui photos
- `ai_generations` — AI prompts aur results
- `export_files` — SVG/DXF files
- `user_settings` — editor ki settings

Har project do cheezon mein save hoga:
1. **Editable JSON** — nodes, curves, layers, size (ye asal data hai)
2. **SVG output** — drawing ki file

Sirf SVG ko asal data mat samjho, warna baad mein edit mushkil ho jayegi.

## Backend API (planned)

- `POST /api/register` — account banana
- `POST /api/login` — login
- `GET /api/projects` — projects ki list
- `POST /api/projects` — naya project
- `GET /api/projects/{id}` — project kholna
- `PUT /api/projects/{id}` — project save karna
- `POST /api/ai/text-to-vector` — AI se design
- `POST /api/ai/image-to-vector` — photo se vector
- `POST /api/vector/validate` — geometry check
- `POST /api/export/svg` — SVG export
- `POST /api/export/dxf` — DXF export

Login ke liye Laravel Sanctum token use hoga
(`Authorization: Bearer <token>` header mein bhejte hain).

## Accuracy ke rules

- Default unit: millimetre (mm)
- Coordinates decimal mein rakho, bar bar round mat karo
- Har operation par undo/redo ho
- Export se pehle check: path band hai? duplicate points? size sahi hai?
