---
title: Troubleshooting
nav_order: 4
has_children: true
---

# Troubleshooting Common Issues

Solutions to common problems when configuring and using the OpenID Connect Generic plugin.

**For WordPress Administrators:** This guide helps you diagnose and fix authentication issues, configuration problems, and integration challenges.

---

## Problems by type

- [Activation Errors](activation.md)
- [Authentication Failures](authentication.md)
- [Token Validation Errors](tokens.md)
- [User Account Issues](user-accounts.md)
- [Connection Problems](connections.md)
- [Login Button and Redirects](login-and-redirects.md)
- [Session Problems](sessions.md)
- [Identity Provider Issues](identity-providers.md)

---

## Logging and Debugging

### Enabling Debug Logging

**1. Enable plugin logging:**
- Settings > OpenID Connect Client > Log Settings
- Check "Enable Logging"
- Set Log Limit (default 1000)
- View logs at bottom of settings page

**2. Enable WordPress debugging:**
```php
// Add to wp-config.php
define('WP_DEBUG', true);
define('WP_DEBUG_LOG', true);
define('WP_DEBUG_DISPLAY', false);
```

**3. Check debug.log:**
```bash
tail -f wp-content/debug.log
```

---

### Understanding Log Messages

**Common log entries:**

- **"Authentication request started"** - User clicked login button
- **"Retrieved authentication token"** - Got token from IDP
- **"Retrieved user claim"** - Got user information from IDP
- **"Existing user found"** - Matched to WordPress user
- **"New user created"** - Created new WordPress account
- **"User logged in"** - Authentication complete

**Error indicators:**
- "Token validation failed"
- "User creation failed"
- "Authentication failure"

---

### Testing Endpoints Manually

**Test IDP's discovery document:**
```bash
curl https://your-idp.com/.well-known/openid-configuration
```

Should return JSON with all endpoints.

**Test JWKS endpoint:**
```bash
curl https://your-idp.com/.well-known/jwks.json
```

Should return JSON with public keys.

---

### Bypassing Auto-Login

If Auto-Login (SSO) is enabled and you need to access WordPress admin:

**Method 1: Direct admin URL with parameter:**
```
https://yoursite.com/wp-?oidc_auto_login=0
```

**Method 2: Define bypass constant:**
```php
// Add to wp-config.php temporarily
define('OIDC_AUTO_LOGIN_BYPASS', true);
```

**Method 3: Database access:**
- Update `wp_options` table
- Find `openid_connect_generic_settings` option
- Change `login_type` from `auto` to `button`

---

## Getting Help

### Before Opening an Issue

1. ✅ Enable logging and review logs
2. ✅ Check this troubleshooting guide
3. ✅ Review [FAQ](../faq.md)
4. ✅ Test with default theme and no other plugins
5. ✅ Check WordPress and PHP error logs

### Opening a GitHub Issue

Include:
- WordPress version
- PHP version
- Plugin version
- IDP type (Azure AD, Google, Keycloak, etc.)
- Relevant log entries (redact secrets!)
- Steps to reproduce
- Expected vs actual behavior

**[Report Issue on GitHub](https://github.com/oidc-wp/openid-connect-generic/issues)**
