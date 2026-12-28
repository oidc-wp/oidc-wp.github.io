---
title: Troubleshooting
nav_order: 4
has_children: true
---

# Troubleshooting Common Issues

Solutions to common problems when configuring and using the plugin.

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

### Turning on Logging

1. Go to **Settings > OpenID Connect Client**, open the **Logs** tab, and tick **Enable Logging**.
2. Try the login that fails.
3. Open the log: **Settings > OpenID Connect Client > Logs**, or **View logs** on the Logs tab.

To see every step of a login, including token and user info requests, also tick [Verbose Logging](../configure/settings.md#verbose-logging). Turn both off when you're done: logs can contain personal data.

### The Logs Page

- **Summary:** whether logging and verbose logging are on, the Log Limit, how many entries are stored, and the oldest and newest.
- **Entries:** the time, type, user and details of each event, newest first. Click the time column to sort.
- **Filters:** show one type, or one user. Above 100 users, type a login, email or user ID instead of choosing from the list.
- **Search:** finds text in the details and the request URL.
- **Screen Options:** how many entries a page shows.
- **Clear All Logs:** deletes every entry, after a confirmation.

Logs are kept in their own database table (`{prefix}openid_connect_generic_logs`), and [Log Limit](../configure/settings.md#log-limit) keeps the newest entries.

### Log Types

A failed login is logged with its error code as the type, such as `missing-state` or `link-requires-verified-email`; the troubleshooting pages explain each one. The plugin also logs these types:

| Type | Meaning |
|---|---|
| `login-success` | A user logged in. |
| `user-created`, `user-updated` | The plugin created a user, or updated one from the IDP's claims. |
| `user-link-mismatch` | An existing account wasn't linked: its email or user name differs from the IDP's. See [Authentication Failures](authentication.md#your-login-could-not-be-linked-to-an-existing-account). |
| `user-identity-near-match` | No user has exactly this IDP identity; users with a similar one were ignored. |
| `authentication-retry` | The IDP returned an error the plugin retries once. |
| `invalid-state`, `missing-nonce` | The login's state or nonce didn't check out. See [Authentication Failures](authentication.md#invalid-state-or-missing-state). |
| `issuer-mismatch` | A token's issuer differs from the [Issuer](../configure/settings.md#issuer) setting. |
| `jwt-validation-failed`, `jwt-verification-failed`, `jwt-claims-invalid` | An ID token failed its signature or claim checks. See [Token Validation Errors](tokens.md). |
| `aggregated-claim-jwt-validation-failed`, `aggregated-jwt-not-verified` | A claim from another source couldn't be validated, or wasn't, because the JWKS URI isn't set. |
| `jwks-not-configured`, `jwks-not-configured-insecure` | The [JWKS URI](../configure/settings.md#jwks-uri) isn't set, so ID token signatures aren't verified, and the plugin relies on HTTPS to the token endpoint instead. Back-channel logout tokens are refused without it. |
| `jwks-fetch-failed`, `jwks-invalid-format`, `jwks-keys-expired` | The IDP's keys couldn't be fetched, weren't usable, or expired before a refresh succeeded. |
| `backchannel-logout-success`, `backchannel-logout-failed`, `logout-token-invalid` | A [back-channel logout](../configure/settings.md#back-channel-logout) ended a user's sessions, or its logout token was refused. |
| `discovery-import` | Settings were imported from a discovery document, with the fields it filled and the ones constants kept. |
| `ssl-bypass-warning` | A request was sent with [Disable SSL Verify](../configure/settings.md#disable-ssl-verify) on. |

With [Verbose Logging](../configure/settings.md#verbose-logging) on, routine steps are logged too: `authentication-url-built`, `token-request`, `token-refresh` and `userinfo-request`. So is `shortcode-endpoint-ignored`, when a shortcode's [`endpoint_login`](../extend/shortcodes.md#link-to-another-page-on-your-idp) can't be used.

Log types were renamed in 3.13.0; older entries are listed under their new names.

### WordPress's Debug Log

PHP errors and notices go to WordPress's own debug log, not the plugin's:

```php
// In wp-config.php.
define( 'WP_DEBUG', true );
define( 'WP_DEBUG_LOG', true );
define( 'WP_DEBUG_DISPLAY', false );
```

Then watch `wp-content/debug.log`.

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

If Auto Login (SSO) is on and you can't log in through your identity provider, switch the login type back to the login button. Either way, the WordPress login form returns, so you can log in with a WordPress password.

**Method 1: a constant in `wp-config.php`**

```php
// Temporary: overrides the Login Type setting until removed.
define( 'OIDC_LOGIN_TYPE', 'button' );
```

Remove the constant once you've fixed the problem.

To keep a login form address for administrators while Auto Login stays on, see [`openid-connect-generic-auto-login-skip-actions`](../extend/hooks.md#openid-connect-generic-auto-login-skip-actions).

**Method 2: WP-CLI**

```bash
wp option patch update openid_connect_generic_settings login_type button
```

{: .warning }
> Don't edit the `openid_connect_generic_settings` option directly in the database. It is stored as a serialized PHP array, and changing `auto` to `button` by hand changes the stored string's length, which corrupts all of the plugin's settings.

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
- IDP type (Microsoft Entra ID, Google, Keycloak, etc.)
- Relevant log entries (redact secrets!)
- Steps to reproduce
- Expected vs actual behavior

**[Report Issue on GitHub](https://github.com/oidc-wp/openid-connect-generic/issues)**
