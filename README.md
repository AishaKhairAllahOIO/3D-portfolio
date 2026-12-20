# Aisha Khairallah · 3D Portfolio

> العربية: هذا الملف أيضًا متوفر بالعربية في [`README.ar.md`](README.ar.md).

A three-dimensional portfolio: a modern room with feminine touches, where every object in the room is a section of the site.

**React + TypeScript + Vite + Three.js (React Three Fiber) + zustand + motion + Phosphor Icons**

## Running the project

```bash
npm install
npm run dev            # development
npm run build          # production build (dist/)
npm run typecheck      # type checking
npm run check:arch     # clean-architecture rules check
npm run compress:models  # Draco-compress public/models (originals kept in models-original/)
```

## Where do I put my data?

One file: `src/infrastructure/data/portfolio.data.ts`

Every text has two versions: `ar` and `en`. Change the role, projects, skills, experience and contact links there.

Skills turn into books on shelves automatically:

- each **category** becomes a shelf,
- each **skill** becomes a book named after it,
- **level** (1 to 5) becomes the book's thickness.

## Objects and sections

| Object | Section |
|---|---|
| Laptop (opens/closes with the section) | Projects |
| Book shelves (arch) | Skills |
| The notebook | About |
| The magazines | Experience |
| The phone | Contact |

The remaining objects are decor: an arch mirror, a bouclé armchair, a side table with a flower vase, a large plant, a lamp, pampas grass, a neon heart, and a curtained window.

## Interactive objects (no section of their own)

The visitor stands inside the closed room and looks around with the mouse or a finger (no limits). Pressing an object does something:

| Object | What happens |
|---|---|
| Wall switch (by the door) | Room lights: a soft press and lighting fades gradually, no flicker |
| The window blind | Rolls down and up; the lighting follows |
| The lamps | Turn off and on |
| The front door | Opens and you walk out to the landing; it brings you back to the entrance screen. The «Enter» button or the Enter key walks you in; the «Leave» button next to the language toggle walks you out |
| The dresser | Each drawer slides out on its own with clothes inside |
| The laptop | Opens with the Projects section and closes when you go back |
| The desk lamp | Press it to toggle; it shines warmer the darker the room gets |
| The cat | Its head follows the mouse. Press it: it flattens and pops hearts |
| The wool ball on the floor | Press it: it rolls, the cat jumps down from the window seat, chases it, bats it, then returns |

Room dimensions live in `presentation/scene/layout.ts`. Lighting state (day, blind, lamps) lives in `useLightState.ts`. The cat's motion and its game live in `items/Cat.tsx`.

## Clean architecture

```
src/
  domain/           Entities and rules. Pure TypeScript, no libraries.
  application/      Use cases + ports (interfaces).
  infrastructure/   Port implementations + the data file.
  presentation/     React: the 3D scene + UI + state.
  app/              Composition root: the only place that wires concrete classes.
```

```
presentation → application → domain
infrastructure → application → domain
app → everything
```

The rules are checked automatically by `npm run check:arch`:

- `domain`, `application` and `infrastructure` must not import any external package.
- `presentation` must never import `infrastructure`; it goes through the use cases only.

### Example: wiring an API instead of the file

1. Write `ApiPortfolioRepository implements PortfolioRepository` under `infrastructure/repositories`.
2. Change a single line in `app/container.ts`.
3. Nothing changes in the UI or the use cases.

## Tweaking the 3D scene

- Room colours: `presentation/scene/palette.ts`
- Camera placement per section: `presentation/scene/cameraViews.ts`
- Object layout: `presentation/scene/Room.tsx`
- One file per object: `presentation/scene/items/*.tsx`
- Lighting (day/night): `presentation/scene/Lights.tsx`

## Icons

All icons come from **Phosphor** (duotone style), chosen in one place: `presentation/ui/icons.tsx`.

## Motion

- Camera: smooth flights between sections plus free walking (WASD, drag, wheel) in `CameraRig.tsx`.
- Panels and dock: the `motion` library (springs), honouring the device's reduced-motion setting.
- Day and night transition gradually (lights, sky and neon) and follow the visitor's clock (day from 6 AM to 6 PM).
- On weak devices the resolution steps down on its own (`PerformanceMonitor`).

## Bundled models

Models come from the Khronos glTF Sample Assets (CC BY 4.0): the flower vase, the large plant, the velvet sofa, the sheen chair, the iridescent lamp and the cat. They live in `public/models/`, with details in `CREDITS.md`. **Keep the credit** if you publish the site.

The models are Draco-compressed (geometry compression with no noticeable quality loss) via `npm run compress:models`, and the decoder is hosted by the site itself under `public/draco/` — loading never depends on an external CDN. If you replace a `.glb` manually, run the script once more. The full, uncompressed copies are kept in `models-original/`, which git ignores.

To add a model from Blender: export it as `.glb`, drop it into `public/models/`, and load it with `useGLTF` the way `items/Models.tsx` does.

## Deployment

### GitHub Pages

`.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages on every push to `main`. The current Vite setting `base: './'` fits the repository path on Pages, and model files load from the relative path.

1. Push the project to a GitHub repository. For a repo named `cozy-desk-portfolio` the URL will be `https://<username>.github.io/cozy-desk-portfolio/`.
2. Open **Settings → Pages** in the repository.
3. Under **Build and deployment**, choose **Source: GitHub Actions**.
4. Push to `main`, or run **Deploy to GitHub Pages** manually from the **Actions** tab.
5. Once the workflow succeeds, open the URL shown in **Settings → Pages**. Every later push to `main` publishes automatically.

The shared notes wall needs its two values at build time: add `VITE_JSONBIN_BIN_ID` and `VITE_JSONBIN_KEY` under **Settings → Secrets and variables → Actions**; the workflow passes them to the build command (GitHub Pages never sees your `.env.local`).

If your default branch is not `main`, change the branch name in `.github/workflows/deploy.yml`.

For Vercel or Netlify: run `npm run build` and publish the `dist` folder.

## Moving around the room

| Key | Action |
|---|---|
| W / S | Walk forward / back |
| A / D | Strafe left / right |
| Arrow up / down | Browse sections in order |
| Arrow left / right | Turn |
| Shift | Run |
| Q / E | Go lower / higher |
| Mouse wheel | Browse sections in order |
| Mouse drag | Turn around in place |

Any movement of your own stops a section flight and returns control to you. Collision rules live in `walkArea.ts`, the camera in `CameraRig.tsx`.

## Post-processing

`Scene.tsx` mounts `Effects`: ambient occlusion, bloom, tone mapping and vignette. Fabrics, rugs and fur use `Fuzzy` (`Pastel.tsx`) with sheen and a fibre texture. The sun patch lives in `items/SunPatch.tsx`. Skills come from `infrastructure/data/portfolio.data.ts`, one shelf per category.

## The guest-notes wall

The front wall (behind you as you enter) carries a linen pinboard with coloured paper. Visitors open «Notes wall» from the bottom dock, write a name and a message, pick a paper colour, and the note sticks to the wall.

| Layer | File |
|---|---|
| domain | `domain/entities/guestNote.ts` (shape and limits: 24 characters for the name, 160 for the message) |
| application | `ports/GuestNoteRepository.ts`, `usecases/AddGuestNote.ts`, `usecases/ListGuestNotes.ts` |
| infrastructure | `repositories/JsonBinGuestNoteRepository.ts` (the shared wall), `repositories/LocalStorageGuestNoteRepository.ts` (local fallback), `data/guestNotes.seed.ts` (demo notes) |
| presentation | `ui/panels/NotesPanel.tsx`, `scene/items/NotesWall.tsx`, `state/notesStore.ts`, `state/NotesLoader.tsx` |

Important: notes are **shared between all visitors**. The current solution keeps the wall in a single bin on JSONBin:

1. Create a free jsonbin.io account — use a dedicated account for this site only, because the write key ends up inside the public bundle where anyone can read it. A dedicated account limits the blast radius to the notes bin itself.
2. Create a new Bin whose initial content is exactly `[]`.
3. Make the Bin PUBLIC (reads then need no key) or PRIVATE if you prefer.
4. Copy the **Bin ID** into `VITE_JSONBIN_BIN_ID` and the **Master Key** into `VITE_JSONBIN_KEY` in `.env.local` (same key names as in `.env.example`), and add the same names as secrets in the GitHub repository.
5. Without those two variables the site degrades gracefully to per-visitor localStorage (handy for keyless development).

How the wall stays in sync: the Notes panel reads the shared bin (`GET /v3/b/{id}/latest`) when opened, writes send the whole array back (`PUT /v3/b/{id}`), and it refreshes every 30 seconds or when the tab becomes visible while the panel is open. This avoids background requests while the wall is unused. Two caveats: JSONBin has no atomic append, so two visitors adding a note at the very same instant may lose one of them (acceptable for a portfolio demo), and the key ships to the client, so never attach an important account to it. To remove the demo notes, empty `guestNotesSeed`.

## The four walls

- Back: shelves, desk, paintings and the neon.
- Left: the window with its seat, a macramé piece, a small shelf and two botanical prints.
- Right: the door, a real clock, hooks, the dresser, the mirror and the switch.
- Front: the notes wall with a print on each side.

## Revision log

Highlights of the later revisions: experience became the magazine pile on the desk; the agenda became a calendar on the left wall; the laptop is the single Projects object (opening with the section); the sofa, chair, desk lamp and cat are real GLB models recoloured to the room palette; scrolling browses sections (`CameraRig.tsx`); day/night follows the visitor's clock with automatic switching while the site stays open; and the wall switch controls the room lights. Full history lives in the commit log and in [`README.ar.md`](README.ar.md).
