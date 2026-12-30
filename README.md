# MyCase — Precision Phone Cases & Everyday Carry

Modern minimalist e-commerce storefront for **MyCase**, featuring studio product photography, interactive multi-angle case inspection, collection & device model filtering, and a persistent shopping bag drawer.

## Features

- **Editorial Storefront:** Hero showcase, four material collections (Minimal & Aramid, Full-Grain Leather, Optic Clear, Terra Rugged), Best Sellers, Complete Lineup, About & Brand Benefits, Verified Customer Reviews, and Contact section.
- **Multi-Angle Flex Viewer:** Clicking any product opens an interactive gallery with an All-Angles flex grid, Single-View stage with horizontal flex thumbnail strip, click-to-inspect 2x zoom, touch swipe, and arrow-key navigation.
- **Interactive Filtering & Cart:** URL-synced collection, device model, and sort controls, live finish swatch switching, `localStorage`-persisted shopping bag, complimentary shipping progress meter, promo code support (`MYCASE10`), and order confirmation flow.
- **Zero-Build Static Architecture:** Plain HTML5, CSS custom properties, and vanilla JavaScript — deploys directly to Vercel with no build step required.

## Local Development

Open `index.html` directly or serve the repository root:

```bash
npx serve .
```

## Deployment (Vercel)

Configured for zero-build static deployment via `vercel.json`. Import `JaiMigs/CP-CASE` in Vercel and deploy directly from the `main` branch.
