# Handoff integration QA

> Historical record of the first integration. Later revisions changed the globe (36 balloon markers, drag, mobile rotation), the gate (0.5/1.8/0.4 s), the Academy section (three.js journey) and the asset comparison test. For the current state see `HANDOVER.md` and `src/data/handoff/HANDOFF.md`.

Preview: http://127.0.0.1:4322/ and /en/. Run `npm run build` then `npm run preview -- --port 4322` from this directory when the preview server is not running.

All rendered images now match files in the handoff byte-for-byte (automated test). Main bilingual copy is read from the copied `content.mjs`, photo lists/pins/gate sequence from `manifest.json`; `scripts/sync-handoff.mjs` refreshes both and assets. Old generated JSON and images are retained as initial-build history but are not imported by the page.

Implemented: 12 projected pins, Natural Earth 2048 texture, 0.04 rad/s rotation, 0.15 visibility threshold, hover/viewport pause, mobile static globe; six gate images with 0.8/3.5/0.6 second timing; join anchor; CSS 3D Academy tiles; mobile 280px snap rail; hover/arrow controls; reveal motion; square 2px actions and source form labels.

## Deviations / QA decisions
- Native Astro controls and Motion vanilla rather than shadcn/React. shadcn was optional; native controls preserve the existing working Astro structure and accessibility.
- Responsive headings interpolate between breakpoints instead of enforcing every fixed font/line-height pair. Gate logo scales proportionally to the container: approximately 52px high at 390px width versus the handoff's 46px; this preserves logo aspect ratio and the half-logo gap seen in the approved comp. Visual QA may choose a smaller whole gate.
- Nearby globe pins are suppressed when their projected boxes overlap, so all six Asia pins may not be visible together. This prevents Jakarta/Denpasar/Kuala Lumpur logo collisions; each coordinate is still present.
- Mobile network collage reflows to a photo grid rather than retaining desktop absolute coordinates, keeping photos and text readable. Academy tiles use the specified transforms with a shorter mobile viewport.
- A narrow-screen typography reduction remains in the hero for long bilingual headlines. Desktop hero stays 900px; mobile is 800px.
- `content.mjs` omits the old office address/contact phone and community bullet copy. Those fields are no longer sourced from v1; contact shows the email specified in HANDOFF.md.
- Existing published training titles in the handoff are retained verbatim, including Indonesian titles on the English route; English summaries come from the handoff.

No technical blocker. Developer logos and unverified illustrative city locations remain as marked in the handoff. Logo animation/globe-background brand confirmation is still an editorial approval item. No production deployment. Previously attached initial-build ZIPs predate this handoff integration; use the live local preview for this QA.
