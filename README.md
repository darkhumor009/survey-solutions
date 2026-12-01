# Fieldnote — Survey Engineering Suite

A browser-based survey field book built with React, TypeScript, Tailwind CSS, Lucide icons, and HTML Canvas. Survey calculations run client-side; no account or server is required.

## Run locally

```bash
npm install
npm run dev
```

For a production bundle:

```bash
npm run build
npm run preview
```

## Workspaces

- **Leveling & RL:** editable BS/IS/FS field book, benchmark RL from the initial RL field or a `BM (RL = 30.500)` remark, rise/fall, optional HI, arithmetic check, profile canvas, CSV export and print.
- **Land area:** coordinate/Shoelace, triangle and quadrilateral/Heron, and chain-offset trapezoidal or Simpson calculations. The parcel canvas supports draggable vertices and equal-area slice previews. Area conversions include configurable decimal/shotok, katha, and bigha factors.
- **Traverse:** WCB or quadrantal bearings, latitude/departure, closing error, relative precision, Bowditch corrections, and raw/adjusted coordinate visualization.
- **Earthwork:** cross-section cut/fill areas and average-end-area and prismoidal cut/fill volumes by chainage.
- **Curves & tacheometry:** stadia horizontal distance and target RL, simple circular-curve elements, chord and deflection schedule, and curve canvas.

Calculation functions are isolated in `src/utils/` so they can be reused independently of the React views.
