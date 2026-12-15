# REMAX franchise landing — implemented visual system

## Authority
Approved `remax-franchise-landing-v2/remax-landing-v2.figcraft`, including the user's logo-only hero and removed office directory. Current build sources content and images from the subsequent `handoff/content.mjs`, `manifest.json`, and `public/assets`. The current tokens, type scale, timings and brand rules are in `src/data/handoff/HANDOFF.md`. `HANDOFF-QA.md` is a historical record.

## Visual decisions
- Montserrat Variable, editorial light headings, cream `#faf9f5`, black copy, navy `#000e35` hero/technology section.
- Square blue `#0043ff` primary actions. Blue/white network heading anchors the photo collage.
- Centered hero copy above oversized Earth, with 36 evenly spread balloon markers and animated arcs.
- Asymmetric photo mosaics, expanding photo panels, a scroll-driven 3D Academy journey (49 photos, three chapters), image-led journey and oversized footer wordmark.
- AI people/property imagery inside the RE/MAX opening/closing gate, without a visible AI label.

## Interaction and adaptation
ID `/` and EN `/en/`; language switching retains the current section. Gallery provides format filtering, 17 posts and keyboard focus transfer on expansion. Instagram opens in a new tab. Form prepares an email draft only.

The globe loads three.js lazily on desktop and mobile and can be dragged; reduced-motion and unavailable WebGL use an image fallback. Gate and globe have no pause controls and stop when off screen. Animation eligibility is rechecked after asynchronous loading. Controls have focus outlines, semantic labels, native validation and Escape handling.

## Verification (first build, before the later globe, Academy and gate revisions)
Production build checked at 390, 820 and 1440 px in both languages: no horizontal overflow or broken images. Verified rotating/paused globe, reduced-motion fallback, filter, 17-post expansion and focus. Language-section switching, modal Escape, photo-panel selection and gate slide advance verified in browser. Portable HTML assets/styles/filter verified. Automated accessibility scan: zero violations; image/gradient contrast cases require visual judgment.

Independent review required corrections to network color, globe mount lifecycle, expansion focus, hero focus contrast, globe sizing and mobile pin placement. Applied all corrections, including the final fourth-pin vertical adjustment. Screenshot evidence in `.impeccable/review`.

## Provisional assets/content
Developer-logo placeholder, GENIUS Play Store imagery, illustrative globe positions and supplied global counts. Final domain and CRM destination remain open. Asset origins are recorded in `public/assets/PROVENANCE.md`. Preview has not been published to production.
