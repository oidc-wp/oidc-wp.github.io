---
title: Token Validation Errors
parent: Troubleshooting
nav_order: 3
---

# Token Validation Errors

## "Token validation failed: Invalid issuer"

**Cause:** The `iss` (issuer) claim in the token doesn't match expected value.

**Solutions:**
1. **Check issuer configuration:**
   - Settings > OpenID Connect Client > Connection > Issuer
   - Leave blank to auto-derive from Login Endpoint URL
   - Or set explicitly to match IDP's issuer claim

2. **Verify IDP issuer value:**
   - Check IDP's `.well-known/openid-configuration`
   - Look for `"issuer"` field
   - Copy exact value to plugin's Issuer setting

3. **Common issuer patterns:**
   ```
   Entra ID: https://login.microsoftonline.com/{tenant-id}/v2.0
   Entra ID multitenant: https://login.microsoftonline.com/{tenantid}/v2.0
   Google: https://accounts.google.com
   Keycloak: https://keycloak.example.com/realms/{realm-name}
   ```

---

## "Token validation failed: JWT signature verification failed"

**Cause:** Token signature cannot be verified using IDP's public keys.

**Solutions:**
1. **Configure JWKS URI:**
   - Settings > OpenID Connect Client > Connection > JWKS URI
   - Find endpoint in IDP's `.well-known/openid-configuration`
   - **Usually**: `https://your-idp.com/.well-known/jwks.json`

2. **Clear JWKS cache:**
   - Keys may be cached and outdated. Since 3.12.1 the plugin fetches them again when a token uses a key it hasn't cached
   - To clear the cache, delete the `openid_connect_generic_jwks_*` option (before 3.12.1: the `openid_connect_jwks_*` transient):
     ```
     wp option list --search='openid_connect_generic_jwks_*' --field=option_name
     wp option delete <option name>
     ```

3. **Verify JWKS endpoint accessibility:**
   - Test URL in browser - should return JSON with keys
   - Ensure WordPress server can reach the URL
   - Check firewall and network restrictions

4. **Check Allow Internal IDP setting:**
   - If JWKS endpoint is on internal network
   - Enable "Allow Internal IDP" setting
   - Settings > OpenID Connect Client > Advanced > Allow Internal IDP

---

## "JWKS endpoint returned HTTP …" or "Failed to fetch JWKS from identity provider"

**Cause:** The plugin couldn't fetch the IDP's signing keys from the JWKS URI, and has no keys from an earlier fetch to fall back on. While it waits to retry, the log shows "JWKS unavailable, next retry at …".

**Solutions:**
1. **Read the log entry:** with logging enabled, a failed fetch logs the HTTP status, the `Content-Type`, `Retry-After` and `Cache-Control` headers, and the start of the response. A `403` page often says why the server refused the request (some IDPs, such as Google, block some hosting providers' IP addresses).
2. **Fix the cause, then save the plugin settings:** after a failure the plugin waits before fetching again (1 minute while no keys are stored, longer when it can fall back on stored keys). Saving the settings lets the next login fetch at once.
3. **Check the URL and network access** as for [JWT signature verification failed](#token-validation-failed-jwt-signature-verification-failed).

---

## "JWT verification failed: Provided key is too short"

**Cause:** The IDP signs tokens with an RSA key shorter than 2048 bits. Since 3.12.1 these are rejected.

**Solution:** Configure the IDP to sign with an RSA key of 2048 bits or more, then log in again.

---

## "Token validation failed: Invalid audience"

**Cause:** The `aud` (audience) claim doesn't match Client ID.

**Solutions:**
1. **Verify Client ID:**
   - Settings > OpenID Connect Client > Connection > Client ID
   - Must exactly match Client ID configured in IDP
   - Case-sensitive, no extra spaces

2. **Check IDP configuration:**
   - Ensure Client ID in IDP matches WordPress setting
   - Some IDPs use different audience values - check documentation

---
