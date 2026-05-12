# TODO

## Step 1: Identify failing backend endpoint
- [x] Confirm failing request from browser: `POST /api/auth/login` returns 500.

## Step 2: Find likely crash in auth-service login flow (no code destruction)
- [x] Inspected `server/auth-service/controllers/authController.js` `login()`.


## Step 3: Add minimal, non-destructive diagnostics + safe error propagation
- [ ] Patch `login()` to log the real error details (still returning same 500 message to client).
- [ ] Ensure any optional/nullable fields used in login response don’t throw.

## Step 4: Validate by rerunning login and checking logs
- [ ] Test the login request end-to-end and confirm 500 is resolved or replaced with proper 401/403.

