---
title: Authentication Failures
parent: Troubleshooting
nav_order: 2
---

# Authentication Failures

## "Authentication Failure: User not found in identity provider"

**Cause:** The IDP did not return user information.

**Solutions:**
1. **Check scope configuration:**
   - Ensure `openid` scope is included (required)
   - Add `email` and `profile` scopes
   - Settings > OpenID Connect Client > Connection > OpenID Scope

2. **Verify IDP permissions:**
   - Check that your IDP app has permission to read user data
   - Ensure required claims are configured in IDP

3. **Test userinfo endpoint:**
   - Verify Userinfo Endpoint URL is correct
   - Test endpoint manually with a valid access token

---

## "Authentication Failure: Existing user account already exists"

**Cause:** A WordPress user with the same email/username exists but isn't linked to IDP account.

**Solutions:**
1. **Enable Link Existing Users:**
   - Settings > OpenID Connect Client > Users
   - Check "Link Existing Users"
   - This automatically links matching accounts

2. **Manually link accounts:**
   - Use a plugin hook to link accounts programmatically
   - See [Hooks & Filters Reference](../extend/hooks.md)

3. **Change user identity method:**
   - Try a different Username Key value
   - Settings > OpenID Connect Client > Users > Username Key
   - **Try**: `sub`, `email`, or `preferred_username`

---

## "Your login could not be linked to an existing account"

**Cause:** Since 3.11.4, Link Existing Users only links an account when the IDP confirms the email address is verified. Since 3.11.7, the email address or user name from the IDP must also be the same as the one on the WordPress account. With [Enable Logging](../configure/settings.md#enable-logging) on, the log shows which check failed:

- `link-user-mismatch`: the email address (or user name, with Identify with User Name) from the IDP is not the same as the one stored on the matching WordPress account. Only letter case may differ. An accented letter, as in `josé` and `jose`, is a difference.
- `link-email-not-verified`: the IDP says the email address is not verified. Verify it at the IDP.
- `link-requires-verified-email`: the IDP doesn't send `email_verified` (for example, Microsoft Entra ID), you link by user name, or [Email Formatting](../configure/settings.md#email-formatting) builds an address that is not the IDP's `email` claim.
- `link-identity-mismatch`: the WordPress account is already linked to a different IDP identity. Since 3.11.6, an existing link is never replaced, even when the email is verified. Since 3.11.7 the stored identity must be exactly what the IDP sends, so this also happens when the IDP sends a `sub` that differs only by letter case or accents. The log then also has the line "No user has exactly this subject identity".

**Solutions:**
1. **Require verified email at the IDP** so it sends `email_verified: true`
2. **For `link-user-mismatch`:** correct the email address or user name on the WordPress account so it is the same as the IDP's. With Identify with User Name, an email-style IDP name such as `jane@example.com` is compared by the part before the `@`, so it matches the WordPress user name `jane`
3. **For `link-requires-verified-email`:** if your IDP stops people from using an email address or user name that belongs to someone else, check [Link Users Without Verified Email](../configure/settings.md#link-users-without-verified-email)
4. **For `link-identity-mismatch`:** remove the old link by deleting the user's `openid-connect-generic-subject-identity` user meta, then log in again. When moving to a new IDP where every user's `sub` changes, clear the links first: `wp user meta delete <user-id> openid-connect-generic-subject-identity`

---

## "Invalid state" or "Missing state"

**Cause:** The login state is missing, expired, already used, or was started in a different browser. Since 3.11.4 the state is tied to the browser that started the login with a cookie, named `wordpress_openid_connect_generic_browser` since 3.11.6 (`wp-openid_connect_generic_browser` in 3.11.5, `openid-connect-generic-browser` in 3.11.4).

**Find the cause:** enable logging (Settings > OpenID Connect Client > Logs > Enable Logging), try the login again, and look for a log entry of type `invalid-state` (3.11.5 and later). It says which check failed:
- "State not found or expired." - see solutions 1, 2 and 4
- "Browser cookie missing from the request." - see solution 3
- "Browser cookie does not match the state." or "State is not linked to a browser." - the login was finished in a different browser, or the login page was served from a cache

**Solutions:**
1. **Increase state time limit:**
   - Settings > OpenID Connect Client > Advanced > State time limit
   - **Default**: 180 seconds (3 minutes)
   - **Try**: 300-600 seconds (5-10 minutes)

2. **Check for caching interference:**
   - Object caching (Redis, Memcached) may be flushing transients too aggressively
   - Add exception for `openid-connect-generic-state--*` transients
   - Page caching must not cache `wp-login.php` (including `?openid-connect-generic-start=` URLs) or the callback URL

3. **Cookie blocked or login finished in another browser:**
   - The login cookie must reach the callback URL. Managed hosts such as WP Engine and Pantheon only pass cookies with WordPress-style names to PHP. 3.11.4 used a name they strip, and WP Engine also strips the 3.11.5 name on the Alternate Redirect URI callback (`/openid-connect-authorize`), so update to 3.11.6 or later.
   - If you added the `openid-connect-generic-browser-cookie-name` filter as a workaround on 3.11.5, you can remove it after updating to 3.11.6.
   - If a proxy, CDN or host still strips the cookie, change its name with the [openid-connect-generic-browser-cookie-name](../extend/hooks.md#openid-connect-generic-browser-cookie-name) filter.
   - Users must finish the login in the browser they started it in. Copying a login URL into a different browser fails.

4. **Browser taking too long:**
   - Users may be sitting on IDP login page too long
   - Educate users to complete login promptly

5. **Clock synchronization:**
   - Ensure server time is accurate (NTP)
   - Time skew can cause state expiration issues

---
