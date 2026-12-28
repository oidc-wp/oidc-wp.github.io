---
title: Session Problems
parent: Troubleshooting
nav_order: 7
---

# Session and Token Problems

## "Users getting logged out unexpectedly"

**Cause:** Token expiration or session management issues.

**Solutions:**
1. **Check token refresh (since 3.12.0):**
   - With Enable Refresh Token on (the default), users are logged out when their access token expires and the IDP rejects the refresh
   - Users whose IDP session has ended see "Your session has expired. Please log in again." on the login page (since 3.13.0). This is expected
   - Turn on Enable Logging and look for `invalid_grant` errors, or for other errors with Verbose Logging's `token-refresh` entries
   - IDPs that don't send a new refresh token with each refresh (such as Google, Salesforce and AWS Cognito) logged users out at the second refresh before 3.12.1. Update the plugin
   - If your IDP rejects refresh requests, fix its refresh token settings or turn off Enable Refresh Token. See [Enable Refresh Token](../configure/settings.md#enable-refresh-token)

2. **Check WordPress session settings:**
   - WordPress sessions are separate from IDP tokens
   - **Default**: 2 days (can be extended with plugins)

---
