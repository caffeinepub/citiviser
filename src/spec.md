# Specification

## Summary
**Goal:** Ensure `/sitemap.xml` is served as a real static XML asset (not handled by the SPA router) and is verifiable in production.

**Planned changes:**
- Add a static `frontend/public/sitemap.xml` file so requests to `/sitemap.xml` return raw XML instead of the app’s Not Found/page shell.
- Ensure the deployed `/sitemap.xml` is publicly accessible (no auth), returns HTTP 200, and is served with `Content-Type: application/xml`.
- Add/update deployment verification documentation/checklist with explicit steps to confirm `/sitemap.xml` behavior at `https://citiviser-g8x.caffeine.xyz/sitemap.xml`.

**User-visible outcome:** Visiting `https://citiviser-g8x.caffeine.xyz/sitemap.xml` returns the raw sitemap XML with HTTP 200 and `Content-Type: application/xml`, without rendering the SPA UI or Not Found page.
