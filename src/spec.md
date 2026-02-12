# Specification

## Summary
**Goal:** Fix deployment build failures ([NPM_INSTALL_ERROR]) by stabilizing the monorepo workspace install/build process.

**Planned changes:**
- Standardize the repo on a single package manager (npm or pnpm) and remove conflicting lockfiles across the root and both workspaces.
- Validate and correct root + workspace configuration so exactly 2 workspaces are recognized and install cleanly from the root.
- Pin/enforce an LTS Node.js runtime version (18.x or 20.x) for builds/deploys.
- Resolve dependency/peer-dependency install conflicts by removing unnecessary dependencies and aligning versions where needed across workspaces.
- Regenerate the lockfile from a clean state and confirm installs/builds succeed for both workspace projects.

**User-visible outcome:** Deployments complete successfully without [NPM_INSTALL_ERROR], and the redeployed site loads after a successful build.
