# Google Authentication - Security Fix & Setup Guide

## ✅ Issues Fixed

### 1. **CORS & Port Mismatch Error**
**Problem:** 
```
Unsafe attempt to load URL http://localhost:1001/api/auth/google from frame with URL chrome-error://chromewebdata/
```

**Solution Applied:**
- Fixed CORS headers in Auth Service and API Gateway
- Configured explicit allowed origins instead of wildcards
- Added proper credential handling for OAuth redirects

### 2. **Failed to Fetch API Error**
**Problem:** 
```
API Error: TypeError: Failed to fetch at APIService.request (api.js:49:30)
```

**Solution Applied:**
- Enhanced error handling with diagnostic messages
- Shows if API server is unreachable and why
- Clear console logs for debugging connection issues

### 3. **Missing Environment Configuration**
**Problem:** Client didn't have `.env.local` file

**Solution Applied:**
- Created `client/.env.local` with:
  - `VITE_API_URL` - Local proxy endpoint
  - `VITE_GOOGLE_CLIENT_ID` - Your Google OAuth client ID
  - `VITE_GATEWAY_URL` - Backend gateway URL

## 🚀 Setup Instructions

### Step 1: Verify Environment Files

**Client `.env.local` should contain:**
```env
# API Configuration
VITE_API_URL=http://localhost:5173/api

# Google OAuth
VITE_GOOGLE_CLIENT_ID=706284845222-4abnb2ce4tbo9thr0j8imunk9h1h1rn8.apps.googleusercontent.com

# Backend URLs (for OAuth and direct API calls)
VITE_AUTH_SERVICE_URL=http://localhost:1001/api/auth
VITE_GATEWAY_URL=http://localhost:1001
```

**Server Auth Service `.env` should contain:**
```env
# CORS - Must include your frontend URL
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
FRONTEND_URL=http://localhost:5173

# Google OAuth
GOOGLE_CLIENT_ID=<your-client-id>
GOOGLE_CLIENT_SECRET=<your-client-secret>
GOOGLE_CALLBACK_URL=http://localhost:1002/api/auth/google/callback
```

### Step 2: Start Services in Order

```bash
# Terminal 1: Start API Gateway (Port 1001)
cd server/api-gateway
npm start

# Terminal 2: Start Auth Service (Port 1002)
cd server/auth-service
npm start

# Terminal 3: Start Client Dev Server (Port 5173)
cd client
npm run dev
```

### Step 3: Verify Services Are Running

Check that all services are accessible:
- API Gateway: `http://localhost:1001/health`
- Auth Service: `http://localhost:1002/health`
- Client: `http://localhost:5173`

### Step 4: Test Authentication Flow

1. Go to `http://localhost:5173/login`
2. Click "Sign in with Google"
3. Check browser console for logs showing OAuth progress
4. Should see messages like:
   ```
   🔐 Initiating Google OAuth with URL: http://localhost:1001/api/auth/google
   ✅ Google OAuth successful! Role: <role>
   ```

## 🔍 Debugging: Console Logs to Check

### If Google OAuth Fails

**Client Console Should Show:**
```
📡 API Request: GET /api/auth/google
🔐 Initiating Google OAuth with URL: http://localhost:1001/api/auth/google
```

**Server Console Should Show:**
```
✅ Google OAuth user authenticated: <email>
🔍 Searching for existing user with email: <email>
✅ Found existing <role> with email: <email>
🎯 Existing user: Redirecting <role> to callback handler
```

### If Regular Login Fails

**Client Console Should Show:**
```
📡 API Request: POST /api/auth/login
✅ API Response: POST /api/auth/login - Success
```

**If Network Error:**
```
❌ Network Error: Unable to reach API server
📍 Attempted URL: http://localhost:5173/api/auth/login
💡 Check if:
  1. Backend server is running
  2. API Gateway is running on the correct port
  3. CORS is properly configured
```

## 🔐 Security Recommendations for Production

### 1. **Use HTTPS Instead of HTTP**
```env
# In .env files, use https:// URLs
FRONTEND_URL=https://yourdomain.com
GOOGLE_CALLBACK_URL=https://yourdomain.com/api/auth/google/callback
```

### 2. **Secure CORS Configuration**
```javascript
// Never use '*' in production
const corsOptions = {
  origin: ['https://yourdomain.com', 'https://www.yourdomain.com'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
};
```

### 3. **Update Google OAuth Credentials**
- Ensure authorized redirect URIs includes your production domain
- Use secrets management (not in .env files):
  ```bash
  export GOOGLE_CLIENT_SECRET=$(aws secretsmanager get-secret-value...)
  ```

### 4. **Set Secure Session Cookies**
```javascript
cookie: {
  secure: true,        // HTTPS only
  httpOnly: true,      // No JS access
  sameSite: 'strict'   // CSRF protection
}
```

### 5. **Rate Limiting**
Already configured in API Gateway, but ensure enabled in production:
```javascript
if (process.env.NODE_ENV === 'production') {
  app.use('/api/', limiter);
}
```

### 6. **Helmet Security Headers**
Already enabled in API Gateway. Ensure it's configured correctly:
```javascript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "trusted-cdn.com"],
      connectSrc: ["'self'", "https://accounts.google.com"]
    }
  }
}));
```

## 🆘 Troubleshooting Common Issues

### Issue: "Failed to fetch" when logging in

**Causes & Solutions:**
1. **API Gateway not running**
   - Check: `http://localhost:1001/health`
   - Fix: `cd server/api-gateway && npm start`

2. **Auth Service not running**
   - Check: `http://localhost:1002/health`
   - Fix: `cd server/auth-service && npm start`

3. **CORS not allowing requests**
   - Check server logs for CORS errors
   - Verify `ALLOWED_ORIGINS` includes `http://localhost:5173`
   - Restart services after changing `.env`

### Issue: Google OAuth redirects to login with error

**Causes & Solutions:**
1. **User email not in system**
   - Error: "User not found in any collection"
   - Fix: Create user account first via signup
   - Then try Google OAuth

2. **Google OAuth credentials invalid**
   - Check `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
   - Verify callback URL: `http://localhost:1002/api/auth/google/callback`
   - Regenerate credentials in Google Cloud Console if needed

3. **Frontend URL mismatch**
   - Check: `FRONTEND_URL` matches client URL
   - Should be: `http://localhost:5173`

### Issue: Tokens not being saved

**Debug steps:**
1. Check browser console for OAuth success message
2. Check if tokens appear in URL callback
3. Check localStorage:
   ```javascript
   console.log(localStorage.getItem('token'));
   console.log(localStorage.getItem('user'));
   ```

## 📝 Next Steps

1. **Test OAuth flow** by following Step 4 above
2. **Review server logs** for any error messages
3. **Check browser console** for detailed error information
4. **Verify database** has user accounts to sign into
5. **Plan production deployment** with HTTPS and environment variables

## ✨ Features Now Enabled

✅ Secure Google OAuth flow with proper CORS handling
✅ Detailed error messages for easier debugging
✅ Automatic role-based redirects after login
✅ Token management with refresh tokens
✅ Activity logging for all authentication events
✅ Secure session configuration
