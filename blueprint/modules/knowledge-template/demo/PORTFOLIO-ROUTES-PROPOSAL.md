# Static Web Demo & Bilingual Route Specification

Reference integration specification for showcasing the open-source knowledge template and illustrative static graph inside a bilingual (EN / BG) Astro site without any live private API connection.

## Recommended Bilingual Routes
1. **`/open-source/knowledge-template` & `/bg/open-source/knowledge-template`**
   - Introduces the opt-in local-first knowledge architecture, security boundaries, context-budget controls, and MIT + Apache-2.0 dependency attribution.
   - Links to the published public template documentation and schemas.
2. **`/open-source/knowledge-graph` & `/bg/open-source/knowledge-graph` (optional interactive demo)**
   - Imports `demo/portfolio-knowledge-graph.demo.json` statically at Astro build time (no live private API calls, no runtime third-party CDN scripts).

## Astro, CSP, Performance & Accessibility Contract
- **CSP compliance:** Zero inline event handlers, zero external CDN dependencies, zero `unsafe-eval`. Render an inline SVG or a lazy-loaded client island hydrated on `client:visible` only when interactive filtering is requested.
- **Accessible textual alternative (WCAG 2.2 AA):** Always render `accessible_summary.en` / `accessible_summary.bg`, cluster tables, and keyboard-focusable node/edge lists as semantic HTML alongside (or before) any visual graph canvas, honoring `prefers-reduced-motion`.
- **Illustrative data disclosure:** Prominently display `notice.en` / `notice.bg` confirming the graph is a sanitized illustrative sample containing no private repository or workstation data.
- **Existing routes preserved:** Do not alter existing open-source blueprint routes or byte-identical download contracts.
