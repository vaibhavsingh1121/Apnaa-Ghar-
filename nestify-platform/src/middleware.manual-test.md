# Authentication Middleware Manual Testing Guide

This document provides comprehensive manual testing scenarios for the authentication middleware.

**Requirements Covered:**
- 6.5: Role-specific dashboard redirect
- 6.7: Re-authentication after session expiration
- 6.1-6.4: Role-based authentication

## Test Scenarios

### 1. Public Route Access (Unauthenticated)

**Objective:** Verify that unauthenticated users can access public pages

**Test Cases:**

| Route | Expected Behavior | Status |
|-------|------------------|--------|
| `/` | Landing page loads without redirect | ⏹️ |
| `/properties` | Property listing loads | ⏹️ |
| `/properties/[id]` | Property details load | ⏹️ |
| `/food-vendors` | Food vendor listing loads | ⏹️ |
| `/food-vendors/[id]` | Vendor details load | ⏹️ |

**Steps:**
1. Open browser in incognito mode
2. Navigate to each route
3. Verify page loads without redirect to login

---

### 2. Auth Page Redirects (Authenticated Users)

**Objective:** Verify authenticated users are redirected from auth pages to their role-specific dashboard

**Requirement:** 6.5 (Role-specific dashboard redirect)

**Test Cases:**

| User Role | Auth Route | Expected Redirect | Status |
|-----------|-----------|-------------------|--------|
| TENANT | `/auth/login` | `/dashboard/tenant` | ⏹️ |
| TENANT | `/auth/role-selection` | `/dashboard/tenant` | ⏹️ |
| LANDLORD | `/auth/login` | `/dashboard/landlord` | ⏹️ |
| FOOD_VENDOR | `/auth/register` | `/dashboard/food_vendor` | ⏹️ |
| ADMIN | `/auth/login` | `/dashboard/admin` | ⏹️ |
| SUPER_ADMIN | `/auth/role-selection` | `/dashboard/super_admin` | ⏹️ |

**Steps:**
1. Log in with user of specific role
2. Try to navigate to auth pages (login, register, role-selection)
3. Verify automatic redirect to role-specific dashboard

---

### 3. Session Expiration Handling

**Objective:** Verify proper handling of expired sessions with callback URL preservation

**Requirement:** 6.7 (Re-authentication after session expiration)

**Test Cases:**

| Scenario | Starting Route | Expected Behavior | Status |
|----------|---------------|-------------------|--------|
| Expired session on tenant dashboard | `/dashboard/tenant` | Redirect to `/auth/role-selection?callbackUrl=/dashboard/tenant` | ⏹️ |
| Expired session on landlord properties | `/dashboard/landlord/properties` | Redirect to login with callbackUrl preserved | ⏹️ |
| Expired session in chat | `/chat/conversation-123` | Redirect to login with callbackUrl | ⏹️ |
| Expired session on food vendor orders | `/dashboard/food_vendor/orders` | Redirect to login with callbackUrl | ⏹️ |
| After re-auth | Login page | Redirect back to original destination (callbackUrl) | ⏹️ |

**Steps:**
1. Log in as any user
2. Wait for session to expire OR manually clear session cookie
3. Navigate to a protected route
4. Verify redirect to `/auth/role-selection` with `callbackUrl` parameter
5. Log in again
6. Verify redirect back to original destination

---

### 4. Role-Based Route Protection

**Objective:** Verify users can only access routes permitted for their role

**Requirement:** 6.5 (Role-specific dashboard access)

#### 4.1 Tenant Access Control

| Route Accessed | Expected Behavior | Status |
|----------------|------------------|--------|
| `/dashboard/tenant` | ✅ Allow access | ⏹️ |
| `/dashboard/landlord` | ❌ Redirect to `/dashboard/tenant` with `X-Unauthorized-Access: true` header | ⏹️ |
| `/dashboard/food_vendor` | ❌ Redirect to `/dashboard/tenant` | ⏹️ |
| `/dashboard/admin` | ❌ Redirect to `/dashboard/tenant` | ⏹️ |
| `/dashboard/super_admin` | ❌ Redirect to `/dashboard/tenant` | ⏹️ |
| `/chat/*` | ✅ Allow access | ⏹️ |

#### 4.2 Landlord Access Control

| Route Accessed | Expected Behavior | Status |
|----------------|------------------|--------|
| `/dashboard/landlord` | ✅ Allow access | ⏹️ |
| `/dashboard/tenant` | ❌ Redirect to `/dashboard/landlord` | ⏹️ |
| `/dashboard/food_vendor` | ❌ Redirect to `/dashboard/landlord` | ⏹️ |
| `/dashboard/admin` | ❌ Redirect to `/dashboard/landlord` | ⏹️ |
| `/chat/*` | ✅ Allow access | ⏹️ |

#### 4.3 Food Vendor Access Control

| Route Accessed | Expected Behavior | Status |
|----------------|------------------|--------|
| `/dashboard/food_vendor` | ✅ Allow access | ⏹️ |
| `/dashboard/tenant` | ❌ Redirect to `/dashboard/food_vendor` | ⏹️ |
| `/dashboard/landlord` | ❌ Redirect to `/dashboard/food_vendor` | ⏹️ |
| `/dashboard/admin` | ❌ Redirect to `/dashboard/food_vendor` | ⏹️ |
| `/chat/*` | ✅ Allow access | ⏹️ |

#### 4.4 Admin Access Control

| Route Accessed | Expected Behavior | Status |
|----------------|------------------|--------|
| `/dashboard/admin` | ✅ Allow access | ⏹️ |
| `/dashboard/tenant` | ❌ Redirect to `/dashboard/admin` | ⏹️ |
| `/dashboard/landlord` | ❌ Redirect to `/dashboard/admin` | ⏹️ |
| `/dashboard/super_admin` | ❌ Redirect to `/dashboard/admin` | ⏹️ |
| `/chat/*` | ✅ Allow access | ⏹️ |

#### 4.5 Super Admin Access Control

| Route Accessed | Expected Behavior | Status |
|----------------|------------------|--------|
| `/dashboard/super_admin` | ✅ Allow access | ⏹️ |
| `/dashboard/admin` | ✅ Allow access (special permission) | ⏹️ |
| `/dashboard/tenant` | ❌ Redirect to `/dashboard/super_admin` | ⏹️ |
| `/dashboard/landlord` | ❌ Redirect to `/dashboard/super_admin` | ⏹️ |
| `/dashboard/food_vendor` | ❌ Redirect to `/dashboard/super_admin` | ⏹️ |
| `/chat/*` | ✅ Allow access | ⏹️ |

**Steps:**
1. Log in as user with specific role
2. Attempt to access each route in the table
3. Verify expected behavior (allow or redirect)

---

### 5. Inactive Account Handling

**Objective:** Verify inactive accounts are properly blocked from accessing the platform

**Test Cases:**

| User Status | Route Accessed | Expected Behavior | Status |
|-------------|----------------|-------------------|--------|
| Active | Any protected route | Normal access | ⏹️ |
| Inactive | `/dashboard/tenant` | Redirect to `/auth/error?error=AccountInactive` | ⏹️ |
| Inactive | `/dashboard/landlord` | Redirect to `/auth/error?error=AccountInactive` | ⏹️ |
| Inactive | `/chat/*` | Redirect to error page | ⏹️ |
| Inactive | `/auth/error` | No redirect (prevent loop) | ⏹️ |

**Steps:**
1. Create a user account
2. Set `active: false` in database
3. Log in with that user
4. Attempt to access protected routes
5. Verify redirect to error page with appropriate message
6. Verify no infinite redirect loop on error page

---

### 6. Chat Access Control

**Objective:** Verify all authenticated users can access chat regardless of role

**Test Cases:**

| User Role | Route | Expected Behavior | Status |
|-----------|-------|-------------------|--------|
| TENANT | `/chat` | ✅ Allow access | ⏹️ |
| TENANT | `/chat/conv-123` | ✅ Allow access | ⏹️ |
| LANDLORD | `/chat` | ✅ Allow access | ⏹️ |
| FOOD_VENDOR | `/chat` | ✅ Allow access | ⏹️ |
| ADMIN | `/chat` | ✅ Allow access | ⏹️ |
| SUPER_ADMIN | `/chat` | ✅ Allow access | ⏹️ |
| Unauthenticated | `/chat` | ❌ Redirect to login | ⏹️ |

**Steps:**
1. Log in as each role type
2. Navigate to chat routes
3. Verify access is granted
4. Test with unauthenticated user to verify protection

---

### 7. Edge Cases

#### 7.1 Redirect Loop Prevention

**Test Case:** User at their own dashboard shouldn't be redirected

| User Role | Route | Expected Behavior | Status |
|-----------|-------|-------------------|--------|
| TENANT | `/dashboard/tenant` | Stay on page (no redirect) | ⏹️ |
| LANDLORD | `/dashboard/landlord` | Stay on page | ⏹️ |

**Steps:**
1. Log in as specific role
2. Navigate to your own dashboard
3. Verify no redirect occurs

#### 7.2 Nested Route Protection

**Test Case:** Nested dashboard routes should be protected

| User Role | Route | Expected Behavior | Status |
|-----------|-------|-------------------|--------|
| TENANT | `/dashboard/landlord/properties/edit/123` | Redirect to tenant dashboard | ⏹️ |
| LANDLORD | `/dashboard/tenant/payments` | Redirect to landlord dashboard | ⏹️ |

**Steps:**
1. Log in as one role
2. Try to access deeply nested route of different role
3. Verify proper redirect

#### 7.3 Trailing Slash Handling

**Test Case:** Routes with trailing slashes should work consistently

| Route | Expected Behavior | Status |
|-------|-------------------|--------|
| `/dashboard/tenant/` | Same as `/dashboard/tenant` | ⏹️ |
| `/dashboard/landlord/` | Same as `/dashboard/landlord` | ⏹️ |

#### 7.4 Case Sensitivity

**Test Case:** Route matching should handle URL variations

| Route | Expected Behavior | Status |
|-------|-------------------|--------|
| `/Dashboard/tenant` | Should be treated as `/dashboard/tenant` | ⏹️ |

---

### 8. Authorization Headers

**Objective:** Verify custom headers are set appropriately

**Test Cases:**

| Scenario | Expected Header | Status |
|----------|----------------|--------|
| Unauthorized access attempt | `X-Unauthorized-Access: true` | ⏹️ |
| Authorized access | No `X-Unauthorized-Access` header | ⏹️ |

**Steps:**
1. Use browser dev tools Network tab
2. Attempt unauthorized access (e.g., tenant accessing admin dashboard)
3. Check response headers for `X-Unauthorized-Access: true`
4. Access authorized route and verify header is not present

---

## Testing Checklist

- [ ] All public routes accessible without authentication
- [ ] Authenticated users redirected from auth pages to role-specific dashboard
- [ ] Session expiration redirects to login with callbackUrl
- [ ] After re-auth, user redirected back to original destination
- [ ] Each role can only access their permitted routes
- [ ] Cross-role access attempts redirect to user's own dashboard
- [ ] Super admin can access both admin and super_admin routes
- [ ] All authenticated users can access chat
- [ ] Inactive accounts redirected to error page
- [ ] No infinite redirect loops
- [ ] Nested routes properly protected
- [ ] Authorization headers set correctly
- [ ] Trailing slashes handled consistently

---

## Browser Testing Matrix

Test on multiple browsers to ensure consistency:

| Browser | Version | Tested | Notes |
|---------|---------|--------|-------|
| Chrome | Latest | ⏹️ | |
| Firefox | Latest | ⏹️ | |
| Safari | Latest | ⏹️ | |
| Edge | Latest | ⏹️ | |

---

## Performance Considerations

**Middleware Performance Checks:**

- [ ] Middleware executes in < 50ms for typical requests
- [ ] No unnecessary database calls in middleware
- [ ] JWT validation is performant
- [ ] Redirect responses are immediate

---

## Security Checklist

- [ ] Session validation happens on every request to protected routes
- [ ] Role-based access control properly enforced
- [ ] No way to bypass middleware protection
- [ ] Inactive accounts cannot access protected resources
- [ ] Expired sessions properly handled
- [ ] No sensitive information leaked in redirect URLs
- [ ] Authorization headers don't expose sensitive data

---

## Notes for Developers

1. **Testing Session Expiration**: To test session expiration without waiting, manually delete the `next-auth.session-token` cookie from browser dev tools

2. **Checking Headers**: Use browser Network tab or tools like Postman to inspect response headers

3. **Database Testing**: For inactive account testing, directly update the `active` field in the database

4. **Automated Testing**: While this middleware is difficult to unit test due to NextAuth's architecture, integration tests with Playwright or Cypress would be valuable

5. **Monitoring**: In production, monitor for:
   - Unauthorized access attempts (X-Unauthorized-Access header count)
   - Session expiration redirect frequency
   - Failed authentication attempts

---

## Test Execution Log

| Date | Tester | Scenarios Tested | Pass Rate | Issues Found |
|------|--------|------------------|-----------|--------------|
| | | | | |
| | | | | |

---

## Issue Template

**Issue ID:** 
**Scenario:** 
**Expected Behavior:** 
**Actual Behavior:** 
**Steps to Reproduce:**
1. 
2. 
3. 

**Environment:**
- Browser: 
- User Role: 
- Session State: 

**Screenshots/Logs:**

**Priority:** [ ] Critical [ ] High [ ] Medium [ ] Low
