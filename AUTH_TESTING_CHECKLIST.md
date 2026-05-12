# Authentication Testing Checklist

## ✅ Pre-Test Verification

### Environment Configuration
- [ ] `client/.env.local` exists with correct values
- [ ] `server/auth-service/.env` has `ALLOWED_ORIGINS=http://localhost:5173`
- [ ] `server/auth-service/.env` has `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
- [ ] MongoDB connection is active

### Services Status
- [ ] API Gateway running on http://localhost:1001
  ```bash
  curl http://localhost:1001/health
  # Expected: {"status":"OK","service":"API Gateway","port":1001}
  ```
- [ ] Auth Service running on http://localhost:1002
  ```bash
  curl http://localhost:1002/health
  # Expected: {"status":"OK","service":"Auth Service","port":1002}
  ```
- [ ] Client dev server running on http://localhost:5173
  ```bash
  # Should see Vite dev server in browser
  ```

## 🔍 Test Case 1: Regular Email/Password Login

### Steps:
1. Navigate to http://localhost:5173/login
2. Enter test email and password
3. Click "Login" button

### Expected Results:
- [ ] Browser console shows: `📡 API Request: POST /api/auth/login`
- [ ] Server console shows login attempt
- [ ] Success: Redirected to dashboard
- [ ] localStorage contains `token` and `user` JSON

### If Failed:
```javascript
// Check in browser console:
localStorage.getItem('token')      // Should have JWT
localStorage.getItem('user')       // Should have user object
```

## 🔍 Test Case 2: Google Sign-In

### Steps:
1. Navigate to http://localhost:5173/login
2. Click "Sign in with Google" button
3. Authenticate with Google account
4. Should redirect back to application

### Expected Results in Browser Console:
```
🔐 Initiating Google OAuth with URL: http://localhost:1001/api/auth/google
```

### Expected Results in Server Console:
```
✅ Google OAuth user authenticated: <email>
✅ Found existing student with email: <email>
🎯 Existing user: Redirecting student to callback handler
```

### Expected Results:
- [ ] Redirected to auth/callback page
- [ ] Then redirected to appropriate dashboard
- [ ] localStorage contains valid tokens
- [ ] Can see user info

### If Failed:
Check server console for:
- `❌ User not found in any collection` → User email not in system
- `❌ Google callback error` → Check GOOGLE_CLIENT_SECRET
- Redirect loops → Check FRONTEND_URL configuration

## 🔍 Test Case 3: Sign Up

### Steps:
1. Navigate to http://localhost:5173/signup
2. Fill in email, password, and select role
3. Complete reCAPTCHA if enabled
4. Click "Sign Up" button

### Expected Results:
- [ ] Account created successfully
- [ ] Redirected to login page
- [ ] Can now login with email/password
- [ ] Can now use Google Sign-In with same email

## 🔍 Test Case 4: Token Refresh

### Steps:
1. Login successfully (either method)
2. Check storage for tokens:
   ```javascript
   // In browser console
   console.log('Token:', localStorage.getItem('token'));
   console.log('Refresh:', localStorage.getItem('refreshToken'));
   ```
3. Wait for token expiry or manually refresh

### Expected Results:
- [ ] New token issued without re-login
- [ ] API calls continue to work
- [ ] No "Unauthorized" errors

## 🔍 Test Case 5: Error Handling

### Test Connection Error:
1. Stop API Gateway: `Ctrl+C` in gateway terminal
2. Try to login
3. Expected error in console:
   ```
   ❌ Network Error: Unable to reach API server
   📍 Attempted URL: http://localhost:5173/api/auth/login
   Cannot connect to API server. Is the backend running at http://localhost:5173/api?
   ```

### Test Invalid Credentials:
1. Login with wrong password
2. Expected: "Invalid email or password" message

### Test Missing Fields:
1. Try to login without email or password
2. Expected: "Please fill all fields" message

## 📊 Performance Checks

### Page Load Time:
- [ ] Login page loads in < 2 seconds
- [ ] Dashboard loads in < 3 seconds after login

### API Response Time:
```javascript
// In browser console during login
// Check Network tab for timing
```
- [ ] Login request: < 500ms
- [ ] User data fetch: < 300ms

## 🔐 Security Checks

### Check CORS Headers:
```bash
curl -i -X OPTIONS http://localhost:1001/api/auth/login \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: POST"
```

Expected headers:
```
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS, PATCH
```

### Check Token Format:
```javascript
// Decode JWT token (in browser console)
const token = localStorage.getItem('token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log(payload);
// Should show: { userId, email, role, iat, exp }
```

### Check Session Security:
- [ ] Tokens use `Authorization: Bearer` format
- [ ] No sensitive data in localStorage
- [ ] Refresh token separate from access token

## 📋 Debugging Checklist

If any test fails, check these in order:

1. **Services Running?**
   ```bash
   # Check each service port
   netstat -ano | findstr :1001
   netstat -ano | findstr :1002
   netstat -ano | findstr :5173
   ```

2. **Environment Variables Correct?**
   ```bash
   # Client
   cat client/.env.local
   
   # Server
   cat server/auth-service/.env | grep ALLOWED_ORIGINS
   cat server/auth-service/.env | grep FRONTEND_URL
   cat server/auth-service/.env | grep GOOGLE_
   ```

3. **Database Connected?**
   - Check MongoDB is running
   - Check connection string in `.env`

4. **CORS Issues?**
   - Check server logs for CORS errors
   - Verify Origin header matches ALLOWED_ORIGINS
   - Restart services after changing CORS config

5. **OAuth Issues?**
   - Verify Google OAuth credentials are valid
   - Check callback URL matches Google console settings
   - Check user email exists in system

## ✅ Final Verification

When all tests pass:
- [ ] Can login with email/password
- [ ] Can login with Google OAuth
- [ ] Tokens are properly saved
- [ ] Can access protected routes
- [ ] Logout clears tokens
- [ ] Error messages are helpful
- [ ] Console shows expected debug logs

## 📞 Still Having Issues?

Check:
1. **Browser console** for detailed error messages
2. **Server logs** for backend errors
3. **Network tab** in DevTools for failed requests
4. [Google Auth Secure Setup Guide](./GOOGLE_AUTH_SECURE_SETUP.md)
5. Review [API Documentation](./server/API_DOCUMENTATION.md)

---

**Last Updated:** 2026-05-09
**Status:** ✅ Ready for Testing
