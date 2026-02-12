# Workspace Troubleshooting Guide

This guide helps resolve common workspace install failures affecting the frontend project.

## Common Issues

### Issue 1: [NPM_INSTALL_ERROR] - Mixed Package Managers

**Symptoms:**
- Build fails with `[NPM_INSTALL_ERROR] Scope: all 2 workspace projects`
- Multiple lockfiles exist (package-lock.json, pnpm-lock.yaml, yarn.lock)

**Root Cause:**
- Conflicting lockfiles from different package managers
- Build system cannot determine which package manager to use

**Solution:**
1. Delete all lockfiles except `package-lock.json`:
   ```bash
   rm -f pnpm-lock.yaml yarn.lock
   ```
2. Delete all `node_modules` directories:
   ```bash
   rm -rf node_modules frontend/node_modules backend/node_modules
   ```
3. Regenerate lockfile with npm:
   ```bash
   npm install
   ```
4. Commit only `package-lock.json` to version control

### Issue 2: Invalid Package Manifest

**Symptoms:**
- Install fails with "Invalid package.json" or similar error
- Workspace not recognized during install

**Root Cause:**
- Syntax error in `frontend/package.json`
- Missing required fields in package manifest

**Solution:**
1. Validate JSON syntax:
   ```bash
   cat frontend/package.json | jq .
   ```
2. Ensure required fields exist:
   - `name`
   - `version`
   - `dependencies`
   - `devDependencies`
3. Fix any JSON syntax errors
4. Run `npm install` again

### Issue 3: Workspace Not Recognized

**Symptoms:**
- Install completes but frontend workspace not found
- Build fails because frontend dependencies missing

**Root Cause:**
- Root `package.json` does not properly enumerate workspaces
- Frontend directory not included in workspace configuration

**Solution:**
1. Check root `package.json` for workspace configuration:
   ```json
   {
     "workspaces": [
       "frontend",
       "backend"
     ]
   }
   ```
2. Verify workspace paths are correct
3. Run `npm ls --workspaces` to confirm 2 workspaces recognized
4. If not recognized, fix workspace paths and reinstall

### Issue 4: Node Version Incompatibility

**Symptoms:**
- Install fails with "Unsupported engine" or similar
- Dependencies fail to install due to Node version

**Root Cause:**
- Node.js version is too old or too new
- Dependencies require specific Node version range

**Solution:**
1. Check current Node version:
   ```bash
   node --version
   ```
2. Install Node.js LTS (20.x recommended):
   ```bash
   nvm install 20
   nvm use 20
   ```
3. Or use the `.nvmrc` file:
   ```bash
   nvm use
   ```
4. Run `npm install` again

### Issue 5: Peer Dependency Conflicts

**Symptoms:**
- Install completes with warnings about peer dependencies
- Build fails due to missing or incompatible peer dependencies

**Root Cause:**
- Dependency version mismatches
- Peer dependency requirements not satisfied

**Solution:**
1. Review peer dependency warnings during install
2. Check which packages have conflicts
3. Update dependencies to compatible versions:
   ```bash
   npm update
   ```
4. If conflicts persist, see `DEPENDENCY_CONFLICTS.md` for detailed resolution steps

## Verification Steps

After resolving any issue:

1. **Clean State**
   - Delete all `node_modules` directories
   - Delete `package-lock.json`
   - Ensure no conflicting lockfiles exist

2. **Fresh Install**
   - Run `npm install` from repo root
   - Verify no errors during install
   - Confirm both workspaces install successfully

3. **Build Test**
   - Run `npm run build` (or equivalent build command)
   - Verify build completes without errors
   - Confirm output files generated correctly

4. **Deployment Test**
   - Deploy to staging/production environment
   - Verify no `[NPM_INSTALL_ERROR]` in build logs
   - Confirm deployed site loads successfully

## Prevention

To prevent workspace install failures:

1. **Use npm exclusively** - Never mix npm, pnpm, or yarn
2. **Commit only package-lock.json** - Ignore other lockfiles
3. **Pin Node version** - Use `.nvmrc` to enforce LTS version
4. **Regular updates** - Keep dependencies up to date
5. **Clean installs** - Periodically test clean install from scratch
6. **CI/CD validation** - Ensure build pipeline uses correct Node version and package manager

## Getting Help

If issues persist after following this guide:

1. Check build logs for specific error messages
2. Review `DEPENDENCY_CONFLICTS.md` for dependency-specific issues
3. Follow `CLEAN_INSTALL.md` for step-by-step clean install procedure
4. Contact the Caffeine team with:
   - Full error message from build logs
   - Node.js version (`node --version`)
   - npm version (`npm --version`)
   - Contents of `package.json` (frontend and root)
