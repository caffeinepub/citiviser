# Deployment Checklist

## Pre-Deployment Requirements

### 1. Dependency/Workspace File Verification (CRITICAL)
- [ ] **Verify `package.json` matches the previous working version exactly**
  - Run `git diff frontend/package.json` to confirm no changes
  - No dependency adds, removes, or version updates
- [ ] **Verify lockfile is unchanged from the previous working version**
  - Run `git diff frontend/package-lock.json` (or `pnpm-lock.yaml` if applicable)
  - Lockfile must match the last known working revision exactly
- [ ] **Verify workspace configuration files are unchanged**
  - Check `.npmrc` matches template version
  - Check `pnpm-workspace.yaml` if applicable
  - No build setting changes beyond required reverts

### 2. Node.js Version
- [ ] Verify Node.js version matches `.nvmrc` (v20.x LTS)
- [ ] Run `node --version` to confirm
- [ ] If mismatch, run `nvm use` or `nvm install` (if using nvm)

### 3. Package Manager Consistency
- [ ] Confirm npm is the only package manager used (enforced by `.npmrc`)
- [ ] Verify no `yarn.lock` or `pnpm-lock.yaml` files exist (unless pnpm is the designated manager)
- [ ] Check `package-lock.json` is present and up-to-date

### 4. Clean Install Verification
- [ ] **Run `npm install` from workspace root and verify success**
  - Install must complete without errors
  - No peer dependency conflicts
  - All dependencies resolve correctly
- [ ] **Build must succeed without dependency-related errors**
  - Run `npm run build` or equivalent
  - No TypeScript compilation errors
  - No missing module errors

### 5. Dependency Resolution
- [ ] Check for any conflicting peer dependencies
- [ ] Review `DEPENDENCY_CONFLICTS.md` if conflicts exist
- [ ] Ensure React, TypeScript, and Radix UI versions align

## Deployment Gate

**DEPLOYMENT MUST ONLY PROCEED AFTER:**
1. ✅ `package.json` matches previous working version (verified via git diff)
2. ✅ Lockfile is unchanged from previous working version (verified via git diff)
3. ✅ `npm install` completes successfully with no errors
4. ✅ Build succeeds without dependency-related errors
5. ✅ All pre-deployment checks above pass

## Post-Deployment Verification

### 1. Static Assets
- [ ] Verify `/robots.txt` returns HTTP 200 with correct content:
  ```
  User-agent: *
  Allow: /
  Sitemap: https://citiviser-g8x.caffeine.xyz/sitemap.xml
  ```
- [ ] Verify `/sitemap.xml` returns HTTP 200 with XML content (not HTML)
- [ ] Confirm static assets are served directly (not through SPA router)

### 2. SPA Deep Links
- [ ] Test direct navigation to `/browse` returns HTTP 200 and renders Browse page
- [ ] Test direct navigation to `/listing/<id>` returns HTTP 200 and renders Property details
- [ ] Test direct navigation to `/property/<id>` returns HTTP 200 (backward compatibility)
- [ ] Verify browser refresh on any route maintains correct page state

### 3. Routing
- [ ] Verify `/` renders Home page (not 404)
- [ ] Verify `/browse` renders Browse listings page
- [ ] Verify `/listing/<id>` renders Property details page
- [ ] Verify `/property/<id>` still works (backward compatible)
- [ ] Test internal navigation between pages works correctly

### 4. Build Success
- [ ] Confirm build completes without errors
- [ ] Check for any TypeScript compilation warnings
- [ ] Verify all routes are properly wired in router configuration

## Troubleshooting

If deployment fails:
1. **First, verify no dependency/workspace file changes were made**
   - Run `git diff` on `package.json`, lockfiles, `.npmrc`, `pnpm-workspace.yaml`
   - Revert any unintended changes immediately
2. Review `WORKSPACE_TROUBLESHOOTING.md` for common install issues
3. Check `DEPENDENCY_CONFLICTS.md` for peer dependency resolution
4. Follow `CLEAN_INSTALL.md` for complete workspace reset if needed
5. Verify Node.js version matches `.nvmrc` exactly

## Success Criteria

Deployment is successful when:
- [ ] **All dependency/workspace files match previous working version (no changes)**
- [ ] **`npm install` completed successfully**
- [ ] **Build completed without dependency-related errors**
- [ ] All pre-deployment checks pass
- [ ] Build completes without errors
- [ ] All post-deployment verification steps pass
- [ ] Static assets are accessible
- [ ] Deep links return HTTP 200
- [ ] SPA routing works correctly
