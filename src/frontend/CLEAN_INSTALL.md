# Clean Install Runbook

This runbook provides a step-by-step procedure for performing a clean install of the frontend workspace. Use this when encountering `[NPM_INSTALL_ERROR]` or other persistent install failures.

## When to Use This Runbook

- Build fails with `[NPM_INSTALL_ERROR]`
- Dependency conflicts cannot be resolved
- Workspace install completes but build fails
- After major dependency updates
- Before important deployments (as verification)

## Prerequisites

1. **Node.js LTS Installed**
   - Required: Node.js 18.x or 20.x
   - Check: `node --version`
   - Install if needed: `nvm install 20 && nvm use 20`

2. **npm Available**
   - Check: `npm --version`
   - Should be npm 9.x or 10.x (comes with Node.js LTS)

3. **Working Directory**
   - Navigate to repository root
   - Confirm you're in the correct directory: `ls -la` should show `frontend/` and `backend/` directories

## Clean Install Procedure

### Step 1: Remove All Node Modules

