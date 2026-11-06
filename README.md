# REMAX Franchise Indonesia — preview

Astro static website, hardcoded Indonesian (`/`) and English (`/en/`). No CMS or database.

## Run
Requires Node.js 22.12+ (tested on 24.22).

```sh
npm ci
npm run dev
```

## Verify / production build
```sh
npm run check
npm run build
npm test
npm run preview
```

Deploy the contents of `dist/` at the domain root on any static host. A subfolder deployment requires adapting the absolute asset and language paths. No production domain is configured; add final absolute canonical/hreflang URLs before production.

## Content and components
- `src/data/handoff/content.mjs` and `manifest.json`: authoritative handoff copies. Sync from the sibling handoff with `node scripts/sync-handoff.mjs`.
- `src/data/content.ts`: maps handoff data to the shared page, without a separate editorial source.
- `public/assets`: handoff assets copied unchanged. Legacy assets remain on disk but are not referenced by the page.
- `src/components/Landing.astro`: shared page.
- `src/components/PhotoRail.astro`: accessible image accordion.
- `src/components/InterestForm.astro`: form labels from handoff content.
- `src/scripts/site.ts`: gallery, navigation, Motion gate, email draft form.
- `src/scripts/globe.ts`: lazy three.js desktop globe; static fallback for mobile, reduced motion and unavailable WebGL.
- `public/assets/PROVENANCE.md`: asset origins.

The form prepares an email addressed to the contact from the approved source. It does not store or transmit leads to a server. Instagram media loads only on request and provides a direct-link fallback. AI portraits/property images are labelled illustrative. The office directory was removed; the network collage remains.

Motion's vanilla API is used so the site needs no React runtime. shadcn was optional in the request; native semantic controls implement the approved visual design without adding unused React dependencies.

## Still provisional
Developer logos; GENIUS imagery from the first version; final business contact/CRM; globe marker locations are illustrative; global figures follow the supplied Indonesia material. No production publication has been performed.
