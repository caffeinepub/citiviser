# Deployment Checklist

## Pre-Deployment Requirements

### Node.js Version Verification
Before running any install or build commands:

1. **Check Node.js Version**
   - Required: Node.js LTS (18.x or 20.x)
   - Run: `node --version`
   - If using nvm: `nvm use` (reads from `.nvmrc`)
   - Confirm version matches LTS requirement

2. **Package Manager Consistency**
   - This project uses **npm** exclusively
   - Verify no conflicting lockfiles exist:
     - ✅ `package-lock.json` should exist (npm)
     - ❌ `pnpm-lock.yaml` should NOT exist
     - ❌ `yarn.lock` should NOT exist
   - If conflicting lockfiles found, delete them before proceeding

### Workspace Integrity Verification

Before deployment, verify the workspace is correctly configured:

1. **Root Workspace Configuration**
   - Confirm root `package.json` properly defines workspaces
   - Both workspace projects (backend + frontend) should be enumerated
   - Run from repo root: `npm ls --workspaces` to verify 2 workspaces recognized

2. **Frontend Workspace Validation**
   - Confirm `frontend/package.json` is valid JSON
   - Confirm all dependencies are properly declared
   - No peer dependency conflicts should exist

3. **Clean Install Test**
   - From repo root, delete `node_modules` directories
   - Delete `package-lock.json` (will be regenerated)
   - Run: `npm install`
   - Verify: Install completes without errors
   - Verify: Both workspaces install successfully

### Dependency Resolution

1. **Peer Dependency Check**
   - Run: `npm install` and check for peer dependency warnings
   - Resolve any blocking peer dependency errors
   - Remove unused dependencies that contribute to conflicts

2. **Unused Dependencies**
   - Review `frontend/package.json` for unused packages
   - Remove any dependencies not actively used in the codebase
   - This reduces potential for version conflicts

## Post-Deployment Verification

### robots.txt Verification

After each deployment to production, verify the following:

1. **HTTP Status Check**
   - Visit: https://citiviser-g8x.caffeine.xyz/robots.txt
   - Confirm: HTTP 200 status returned
   - Confirm: No authentication required (test while logged out)

2. **Content Verification**
   - The response must display exactly:
     ```
     User-agent: *
     Allow: /
     ```
   - No additional directives should be present
   - Content-Type should be `text/plain` or equivalent

3. **Accessibility Check**
   - Open an incognito/private browser window
   - Navigate to https://citiviser-g8x.caffeine.xyz/robots.txt
   - Confirm the file loads without requiring Internet Identity login
   - Confirm no redirect to authentication page occurs

### sitemap.xml Verification

After each deployment to production, verify the following:

1. **HTTP Status Check**
   - Visit: https://citiviser-g8x.caffeine.xyz/sitemap.xml
   - Confirm: HTTP 200 status returned
   - Confirm: No authentication required (test while logged out)

2. **Content Verification**
   - The response must display raw XML (not HTML layout or "Not Found" page)
   - Content-Type should be `application/xml` (or `application/xml; charset=utf-8`)
   - XML structure should include:
     - XML declaration: `<?xml version="1.0" encoding="UTF-8"?>`
     - Root element: `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`
     - URL entries with `<loc>`, `<lastmod>`, `<changefreq>`, `<priority>` elements

3. **Accessibility Check**
   - Open an incognito/private browser window
   - Navigate to https://citiviser-g8x.caffeine.xyz/sitemap.xml
   - Confirm the file loads without requiring Internet Identity login
   - Confirm no redirect to authentication page occurs
   - Confirm the browser displays raw XML (not the SPA router output)

### Build Success Verification

After fixing [NPM_INSTALL_ERROR]:

1. **Build Completion**
   - Confirm deployment pipeline completes without errors
   - No `[NPM_INSTALL_ERROR]` messages in build logs
   - All 2 workspace projects install successfully

2. **Site Accessibility**
   - Visit the deployed site URL
   - Confirm the site loads successfully
   - Test key user flows (login, browse properties, etc.)

### Verification Steps

- [ ] Node.js version is LTS (18.x or 20.x)
- [ ] Only npm lockfile exists (no pnpm/yarn lockfiles)
- [ ] Root workspace recognizes exactly 2 projects
- [ ] Clean install completes without errors
- [ ] No peer dependency resolution errors
- [ ] Build completes successfully (no [NPM_INSTALL_ERROR])
- [ ] Deployed site loads successfully
- [ ] robots.txt returns HTTP 200
- [ ] robots.txt accessible without authentication
- [ ] Content matches exactly (2 lines, no extra whitespace)
- [ ] Served as plain text
- [ ] No redirect to login page
- [ ] sitemap.xml returns HTTP 200
- [ ] sitemap.xml accessible without authentication
- [ ] sitemap.xml displays raw XML (not SPA layout)
- [ ] sitemap.xml served with Content-Type: application/xml
- [ ] No redirect to login page for sitemap.xml

### Notes

- The robots.txt file is served as a static asset from `frontend/public/robots.txt`
- The sitemap.xml file is served as a static asset from `frontend/public/sitemap.xml`
- Vite automatically copies files from the `public` directory to the build output root
- Both files are publicly accessible and do not go through the SPA router or authentication layer
- Always use npm commands consistently (never mix with pnpm or yarn)
- When [NPM_INSTALL_ERROR] occurs, follow the clean install procedure in `CLEAN_INSTALL.md`
