# LMS MERN System - Known Bugs & Issues Report

**Generated**: April 8, 2026  
**System**: LMS Learning Management System - MERN Stack (Microservices)  
**Status**: Multiple Critical Issues Identified

---

## **Table of Contents**
1. [Critical Issues (MUST FIX)](#critical-issues)
2. [High Severity Issues](#high-severity-issues)
3. [Medium Severity Issues](#medium-severity-issues)
4. [Low Severity Issues](#low-severity-issues)
5. [Summary & Recommendations](#summary)

---

## **CRITICAL ISSUES - MUST FIX**

### **Bug #1: Email Service Module System Mismatch** 
- **Location**: `server/email-service/package.json` and `server/email-service/server.js`
- **Severity**: 🔴 **CRITICAL**
- **Description**: 
  - Email service uses CommonJS syntax (`require`/`module.exports`) but package.json doesn't have `"type": "module"`
  - All other services use ES modules (`import`/`export`)
  - This creates a module system incompatibility
- **Impact**: 
  - ❌ Email service fails to start or has import/require conflicts
  - ❌ Email notifications completely broken
  - ❌ Cannot interoperate with other ES module services
- **Fix**: Add `"type": "module"` to `server/email-service/package.json`

---

### **Bug #2: Email Routes Incorrect Function Arguments**
- **Location**: `server/api-gateway/routes/emailRoutes.js` (lines 6-8)
- **Severity**: 🔴 **CRITICAL**
- **Description**: 
  - `proxyRequest()` function signature is: `async (req, res, targetUrl)`
  - But it's called with: `(url, req, res, method)` - **WRONG ORDER**
  - Arguments are completely backwards
- **Impact**: 
  - ❌ All email API requests fail at proxy level
  - ❌ Email functionality completely non-functional
  - ❌ Function receives URL string where it expects req object
- **Fix**: Correct argument order in lines 6-8 of emailRoutes.js

---

### **Bug #3: Missing Services in Startup Scripts**
- **Location**: `server/start-all.bat`, `server/start-all.ps1`, `server/start-all.sh`
- **Severity**: 🔴 **CRITICAL**
- **Description**: 
  - Startup scripts only launch services on ports 1001-1007
  - Email Service (port 1008) and Logs Service (port 1010) are **NOT started**
  - Bash script includes them, but PowerShell/Batch do NOT
  - Inconsistency between platforms
- **Impact**: 
  - ❌ Email service never runs automatically
  - ❌ Activity logging never runs automatically
  - ❌ Test suite and deployments incomplete
  - ❌ Windows users get different behavior than Linux
- **Current Status**:
  - ✅ Linux/Bash: Includes email-service (1008) and logs-service (1010)
  - ❌ Windows/PowerShell: Missing both services
  - ❌ Windows/Batch: Missing both services
- **Fix**: Add email-service and logs-service to Windows startup scripts

---

### **Bug #4: Exposed Sensitive Credentials in Repository**
- **Location**: Multiple `.env` files throughout `server/` directory
- **Severity**: 🔴 **CRITICAL - SECURITY BREACH RISK**
- **Description**: 
  - Production credentials stored in plaintext in version control
  - Files with exposed secrets:
    - `server/auth-service/.env` - Google OAuth Secret, JWT_SECRET
    - `server/user-service/.env` - MongoDB URI with credentials
    - `server/payment-service/.env` - PayPal credentials
    - `server/assessment-service/.env` - Database credentials
    - Multiple other services
- **Exposed Data**:
  - ❌ Google OAuth Client Secret
  - ❌ MongoDB connection strings with username/password
  - ❌ JWT Secret Keys
  - ❌ reCAPTCHA site keys
  - ❌ Email service credentials
  - ❌ PayPal integration keys
- **Impact**: 
  - 🚨 **IMMEDIATE SECURITY BREACH** - Anyone with repo access has production database access
  - 🚨 OAuth tokens compromised - Attacker can create fake OAuth accounts
  - 🚨 Payment systems at risk
- **Immediate Action Required**:
  1. ⚠️ **Rotate ALL credentials immediately**
  2. ⚠️ Assume all exposed secrets are compromised
  3. ⚠️ Regenerate OAuth credentials in Google Console
  4. ⚠️ Change MongoDB password
  5. ⚠️ Update .gitignore to exclude `.env` files
  6. ⚠️ Use environment secrets management (AWS Secrets Manager, GitHub Secrets, etc.)

---

### **Bug #5: API Gateway Not Running - Empty Log Files**
- **Location**: Observed during startup; `server/logs/api-gateway.log` is empty
- **Severity**: 🔴 **CRITICAL**
- **Description**: 
  - API Gateway (port 1001) is not listening
  - Log files are completely empty
  - From earlier testing: No service listening on port 1001
  - Frontend cannot reach any backend APIs
- **Impact**: 
  - ❌ **ALL frontend requests fail** with "couldn't fetch" error
  - ❌ Login fails - cannot reach auth endpoint
  - ❌ Account creation fails - cannot reach user creation
  - ❌ Google OAuth fails - cannot reach OAuth endpoint
  - ❌ Complete system outage
- **Status**: Partially fixed - moved all services to one script, but monitor for crashes
- **Fix**: Ensure API Gateway starts successfully and logs requests

---

## **HIGH SEVERITY ISSUES**

### **Bug #6: Insecure CORS Configuration in Assessment Service**
- **Location**: `server/assessment-service/server.js` (lines 20-28)
- **Severity**: 🟠 **HIGH - SECURITY ISSUE**
- **Description**: 
  ```javascript
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(null, true); // ← ALLOWS ALL ORIGINS!
  }
  ```
- **Impact**: 
  - ❌ Cross-origin requests from ANY malicious site can access assessment data
  - ❌ Violates CORS security - should reject unknown origins
  - ❌ Other services use proper allowlist, but assessment-service doesn't
- **Fix**: Change callback to `callback(new Error('CORS Error'))` for unknown origins

---

### **Bug #7: No Environment Variable Validation at Startup**
- **Location**: All service `server.js` files (api-gateway, auth-service, user-service, etc.)
- **Severity**: 🟠 **HIGH**
- **Description**: 
  - Services don't validate required environment variables before starting
  - Services may start with missing/undefined configurations
  - Failures happen at runtime, not startup
- **Required Variables Not Validated**:
  - `MONGODB_URI` - Database connection
  - `JWT_SECRET` - Token signing
  - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` - OAuth
  - `SERVICE_URLs` - Inter-service communication
  - `ALLOWED_ORIGINS` - CORS configuration
- **Impact**: 
  - ❌ Hard to debug - service starts but fails later
  - ❌ Configuration errors not caught early
  - ❌ Production failures harder to diagnose
- **Fix**: Add startup validation script

---

### **Bug #8: Generic API Gateway Error Handler**
- **Location**: `server/api-gateway/middleware/errorHandler.js`
- **Severity**: 🟠 **HIGH**
- **Description**: 
  - Error handler is too generic
  - Doesn't distinguish between validation errors, database errors, auth errors, etc.
  - Contrast: auth-service has proper error handling for duplicate keys, validation, JWT
- **Impact**: 
  - ❌ Frontend can't determine error type
  - ❌ Can't provide user-specific error messages
  - ❌ Debugging difficult
  - ❌ Client-side error handling incomplete
- **Fix**: Implement comprehensive error handler similar to auth-service

---

### **Bug #9: Empty Server-Level .env.example**
- **Location**: `server/.env.example`
- **Severity**: 🟠 **HIGH**
- **Description**: 
  - File exists but is completely empty
  - No documentation of environment variables for ANY service
- **Impact**: 
  - ❌ New developers can't understand configuration needed
  - ❌ Onboarding process broken
  - ❌ Developers must navigate each service individually
- **Fix**: Create comprehensive `server/.env.example` documenting all variables

---

### **Bug #10: No Database Connection Retry Logic**
- **Location**: All services' `config/database.js`
- **Severity**: 🟠 **HIGH**
- **Description**: 
  ```javascript
  const connectDB = async () => {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
    } catch (error) {
      process.exit(1); // Immediate failure - no retry!
    }
  };
  ```
- **Impact**: 
  - ❌ If MongoDB temporarily unavailable at startup, service crashes
  - ❌ Deployment failures cascade
  - ❌ No graceful degradation
  - ❌ Harder to recover from transient network issues
- **Fix**: Implement exponential backoff retry logic

---

## **MEDIUM SEVERITY ISSUES**

### **Bug #11: Rate Limiting Disabled in Development**
- **Location**: `server/api-gateway/server.js` (lines 37-44)
- **Severity**: 🟡 **MEDIUM**
- **Description**: 
  - Rate limiting disabled unless `NODE_ENV=production`
  - Developers might not test rate limiting during development
  - Configuration might not match production setup
- **Impact**: 
  - ⚠️ Rate limit functionality untested during development
  - ⚠️ Could leak to production if NODE_ENV not set correctly
  - ⚠️ DOS protection gaps
- **Fix**: Enable rate limiting in development as well, with different thresholds

---

### **Bug #12: Inconsistent Session Secret Configuration**
- **Location**: `server/auth-service/server.js` (lines 28-36)
- **Severity**: 🟡 **MEDIUM**
- **Description**: 
  - Session secret falls back to `JWT_SECRET` if `SESSION_SECRET` not provided
  - Using same secret for multiple purposes violates security principle
- **Impact**: 
  - ⚠️ Compromise of one secret affects multiple systems
  - ⚠️ No defense-in-depth principle
- **Fix**: Require separate `SESSION_SECRET` environment variable

---

### **Bug #13: All Microservices Share Same Database**
- **Location**: All services use same MongoDB URI from `.env`
- **Severity**: 🟡 **MEDIUM**
- **Description**: 
  - All services (auth, user, course, content, assessment, report, payment, logs, email) share same MongoDB database
  - No database isolation between services
  - All services use same database credentials
- **Impact**: 
  - ⚠️ Single point of failure - one service crash affects all
  - ⚠️ No data isolation - services access others' data
  - ⚠️ Violates microservices architecture principle
  - ⚠️ Cannot independently scale or maintain databases
  - ⚠️ One service can corrupt another's data
- **Fix**: Implement separate databases with service-specific credentials

---

### **Bug #14: OAuth Callback URL Inconsistency**
- **Location**: `server/auth-service/config/passport.js` vs `server/auth-service/.env`
- **Severity**: 🟡 **MEDIUM**
- **Description**: 
  - Google callback URL is both hardcoded AND configured in .env
  - Inconsistent approach - which one takes precedence?
- **Impact**: 
  - ⚠️ During development, might use hardcoded value instead of env var
  - ⚠️ Difficult to troubleshoot OAuth redirects
- **Fix**: Use only environment variable, remove hardcoded fallback

---

### **Bug #15: CORS Wildcard Fallback**
- **Location**: Multiple services (user-service, course-service, content-service, report-service)
- **Severity**: 🟡 **MEDIUM**
- **Description**: 
  ```javascript
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*'  // ← Bad!
  ```
- **Impact**: 
  - ⚠️ If `ALLOWED_ORIGINS` env var missing, site allows ANY origin
  - ⚠️ Combined with `credentials: true`, this is a security issue
  - ⚠️ Credentials sent in CORS requests from any origin
- **Fix**: Use empty array or throw error if ALLOWED_ORIGINS not set

---

## **LOW SEVERITY ISSUES**

### **Bug #16: Inconsistent Error Response Format**
- **Location**: API Gateway routes (authRoutes.js, userRoutes.js, paymentRoutes.js, logRoutes.js)
- **Severity**: 🟢 **LOW**
- **Description**: 
  - Different routes use different error response structures
  - Some use axios error handling, some use custom format
  - Payment service uses different format than others
- **Impact**: 
  - Frontend must handle multiple error formats
  - Harder to implement consistent error handling on client

---

### **Bug #17: Incomplete Proxy Implementation**
- **Location**: `server/api-gateway/utils/proxyHelper.js`
- **Severity**: 🟢 **LOW**
- **Description**: 
  - `proxyFileUpload` function exists but unused
  - Stream piping might not handle headers/encoding properly
- **Impact**: 
  - Code confusion - unclear if function is used
  - Potential file upload issues if function is used

---

### **Bug #18: Inconsistent Header Forwarding**
- **Location**: Various proxy middleware across services
- **Severity**: 🟢 **LOW**
- **Description**: 
  - Different services forward headers differently
  - Some delete headers, some modify, some pass through
- **Impact**: 
  - X-Forwarded-* headers inconsistent
  - Downstream services might not get correct client info

---

## **SUMMARY & RECOMMENDATIONS**

### **Critical Actions (DO IMMEDIATELY)**

| Priority | Task | Impact |
|----------|------|--------|
| 🚨 **1** | Rotate ALL exposed credentials | Prevent security breach |
| 🚨 **2** | Add `.env` to `.gitignore` | Prevent future leaks |
| 🚨 **3** | Verify API Gateway is running | Restore system functionality |
| 🚨 **4** | Fix email service module system | Restore email functionality |
| 🚨 **5** | Fix email routes proxy arguments | Restore email functionality |
| 🚨 **6** | Add email/logs services to Windows startup scripts | Achieve feature parity |

---

### **High Priority (This Week)**

- [ ] Implement environment variable validation at startup
- [ ] Enhance API Gateway error handler
- [ ] Create comprehensive `server/.env.example` file
- [ ] Add database connection retry logic
- [ ] Fix CORS configuration in assessment-service
- [ ] Implement proper error response format standards

---

### **Medium Priority (This Sprint)**

- [ ] Separate databases for each microservice
- [ ] Enable rate limiting in development
- [ ] Use separate session secret
- [ ] Fix OAuth callback URL configuration
- [ ] Fix CORS wildcard fallback

---

### **Architecture Improvements Recommended**

1. **Database Isolation**: Each microservice should have its own MongoDB database with independent credentials
2. **Secrets Management**: Use proper secrets management (AWS Secrets Manager, HashiCorp Vault, GitHub Secrets)
3. **Error Handling**: Standardize error response format across all services
4. **Logging**: Implement centralized logging (ELK stack or CloudWatch)
5. **Health Checks**: Implement comprehensive health check endpoints for all services
6. **Configuration Validation**: Add startup validation schemas using Joi or Zod
7. **Service Discovery**: Consider service mesh (Istio) or equivalents for microservice coordination

---

### **Testing Required**

- [ ] Test email service functionality end-to-end
- [ ] Test CORS policies with various origins
- [ ] Test database connection with MongoDB unavailable
- [ ] Test rate limiting under load
- [ ] Test environment variable validation
- [ ] Test error responses and formats
- [ ] Test all services in Windows startup script

---

## **Document Version History**

| Date | Version | Changes |
|------|---------|---------|
| 2026-04-08 | 1.0 | Initial comprehensive bug report |

---

## **Contact & Questions**

For questions about these issues or fixes, refer to the individual bug numbers and locations.

**Last Updated**: April 8, 2026  
**Severity Distribution**:
- 🔴 Critical: 5 issues
- 🟠 High: 5 issues  
- 🟡 Medium: 5 issues
- 🟢 Low: 3 issues
- **Total: 18 issues identified**
