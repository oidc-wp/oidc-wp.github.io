---
title: Settings Reference
parent: Configure the Plugin
nav_order: 1
---

# Settings Reference

Complete reference for all of the plugin's settings.

**For WordPress Administrators:** This guide explains every option on the plugin's settings page (**Settings > OpenID Connect Client**), in the order of its tabs.

Any setting with an environment variable can be set in `wp-config.php` instead, with `define()`; see [Environment Variables & Constants](constants.md). A setting set that way is shown disabled on the settings page, and the value saved there before is kept for when the constant is removed.

---

## Connection

How the plugin connects to your identity provider: the client's credentials and the IDP's endpoints.

<!-- setting: client_id -->
### Client ID

The identifier your WordPress site uses when communicating with the Identity Provider.

<!-- setting-table: client_id -->

| Setting Name | `client_id` |
|---|---|
| Environment Variable | `OIDC_CLIENT_ID` |
| Location | Settings > OpenID Connect Client > Connection > Client |
| Default Value | None (required) |
| Example Value | `my-wordpress-client-id`<br>`wordpress-production`<br>`acme-corp-wp` |
{: .setting }

<!-- /setting-table: client_id -->

{: .warning-title }
> Security Implications
>
> - This is not secret - it's safe to store in the database
> - However, locking it via `OIDC_CLIENT_ID` constant prevents admin changes

**Notes:**

- **Setup**:
  1. Register your WordPress site as an application in your IDP
  2. Copy the Client ID provided by your IDP
  3. Enter it here

<!-- /setting: client_id -->

---

<!-- setting: client_secret -->
### Client Secret Key

The secret key that authenticates your WordPress site to the Identity Provider.

<!-- setting-table: client_secret -->

| Setting Name | `client_secret` |
|---|---|
| Environment Variable | `OIDC_CLIENT_SECRET` |
| Location | Settings > OpenID Connect Client > Connection > Client |
| Default Value | None (required for most IDPs) |
| Example Value | `super-secret-key-from-your-idp`<br>`9x8c7v6b5n4m3q2w1e0r` |
{: .setting }

<!-- /setting-table: client_secret -->

{: .warning-title }
> Security Implications
>
> - **CRITICAL:** This is highly sensitive - treat like a password
> - **Recommendation:** Use `OIDC_CLIENT_SECRET` constant to keep it out of the database
> - Never commit to version control or expose in logs
> - Some IDPs (using PKCE flow) may not require a client secret

**Notes:**

- **Setup**:
  1. When registering your WordPress site in your IDP, you'll receive a Client Secret
  2. Store it securely
  3. Configure via constant (recommended) or settings page
- Since 3.13.0, a saved secret is never shown on the settings page. The page shows its length and, for secrets of 16 characters or more, the last four characters, so you can tell which one is set.
- To keep the saved secret, leave the field empty when you save. To replace it, enter the new one.
- To delete it, for example when your IDP uses PKCE without a client secret, check **Remove the saved secret** and save.
- If you're moving the secret to the constant, remove the saved one first. Defining the constant doesn't delete it from the database.

<!-- /setting: client_secret -->

---

<!-- setting: scope -->
### OpenID Scope

Defines what information your application requests from the Identity Provider.

<!-- setting-table: scope -->

| Setting Name | `scope` |
|---|---|
| Environment Variable | `OIDC_CLIENT_SCOPE` |
| Location | Settings > OpenID Connect Client > Connection > Client |
| Default Value | Empty (enter the scopes your IDP needs, including `openid`) |
| Example Value | `openid email profile offline_access`<br>`openid email profile groups` |
{: .setting }

<!-- /setting-table: scope -->

**Common Scopes:**

- `openid` - Required for OpenID Connect (must be included)
- `email` - User's email address
- `profile` - User's profile information (name, username, etc.)
- `offline_access` - Enables refresh tokens (required if using Token Refresh)

**Notes:**

- Scopes are space-separated
- The `openid` scope is always required
- Additional scopes depend on your IDP's configuration
- Your IDP must be configured to allow the requested scopes
- Scopes are sent with the authorization request only. Since 3.12.0 the token request doesn't include `scope`; if your IDP requires it there, add it with the `openid-connect-generic-alter-request` [filter](../extend/hooks.md#openid-connect-generic-alter-request)

<!-- /setting: scope -->

---

<!-- setting: acr_values -->
### ACR values

Request a specific Authentication Context Class Reference from the IDP.

<!-- setting-table: acr_values -->

| Setting Name | `acr_values` |
|---|---|
| Environment Variable | `OIDC_ACR_VALUES` |
| Location | Settings > OpenID Connect Client > Connection > Client |
| Default Value | None (optional) |
| Example Value | `urn:mace:incommon:iap:silver`<br>`phr` |
{: .setting }

<!-- /setting-table: acr_values -->

**When to Use:**

- Your IDP supports multiple authentication methods (password, MFA, biometric)
- You want to require a specific authentication strength
- Your IDP documentation specifies ACR values

**Notes:**

- This is an advanced feature - most sites don't need it
- ACR values are IDP-specific
- Consult your IDP's documentation for supported values

<!-- /setting: acr_values -->

---

<!-- setting: endpoint_login -->
### Login Endpoint URL

The IDP URL where users are sent to authenticate.

<!-- setting-table: endpoint_login -->

| Setting Name | `endpoint_login` |
|---|---|
| Environment Variable | `OIDC_ENDPOINT_LOGIN_URL` |
| Location | Settings > OpenID Connect Client > Connection > Endpoints |
| Default Value | None (required) |
| Example Value | `https://login.microsoftonline.com/tenant-id/oauth2/v2.0/authorize`<br>`https://accounts.google.com/o/oauth2/v2/auth`<br>`https://example.com/oauth2/authorize` |
{: .setting }

<!-- /setting-table: endpoint_login -->

**Notes:**

- **Setup**:
  - Found in your IDP's OpenID Connect configuration (often at `/.well-known/openid-configuration`)
  - Also called "authorization endpoint"

<!-- /setting: endpoint_login -->

---

<!-- setting: endpoint_token -->
### Token Validation Endpoint URL

The IDP endpoint used to exchange authorization codes for tokens.

<!-- setting-table: endpoint_token -->

| Setting Name | `endpoint_token` |
|---|---|
| Environment Variable | `OIDC_ENDPOINT_TOKEN_URL` |
| Location | Settings > OpenID Connect Client > Connection > Endpoints |
| Default Value | None (required) |
| Example Value | `https://login.microsoftonline.com/tenant-id/oauth2/v2.0/token`<br>`https://oauth2.googleapis.com/token`<br>`https://example.com/oauth2/token` |
{: .setting }

<!-- /setting-table: endpoint_token -->

**Notes:**

- Critical endpoint for OAuth 2.0 flow
- Also used for refresh token operations
- Found in IDP's `.well-known/openid-configuration`

<!-- /setting: endpoint_token -->

---

<!-- setting: endpoint_userinfo -->
### Userinfo Endpoint URL

The IDP endpoint that provides user profile information.

<!-- setting-table: endpoint_userinfo -->

| Setting Name | `endpoint_userinfo` |
|---|---|
| Environment Variable | `OIDC_ENDPOINT_USERINFO_URL` |
| Location | Settings > OpenID Connect Client > Connection > Endpoints |
| Default Value | None (required) |
| Example Value | `https://graph.microsoft.com/oidc/userinfo`<br>`https://openidconnect.googleapis.com/v1/userinfo`<br>`https://example.com/oauth2/UserInfo` |
{: .setting }

<!-- /setting-table: endpoint_userinfo -->

**Notes:**

- Used after authentication to fetch user details
- Returns claims like email, name, username, etc.
- Found in IDP's `.well-known/openid-configuration`

<!-- /setting: endpoint_userinfo -->

---

<!-- setting: endpoint_end_session -->
### End Session Endpoint URL

The IDP logout endpoint (optional).

<!-- setting-table: endpoint_end_session -->

| Setting Name | `endpoint_end_session` |
|---|---|
| Environment Variable | `OIDC_ENDPOINT_LOGOUT_URL` |
| Location | Settings > OpenID Connect Client > Connection > Endpoints |
| Default Value | None (optional) |
| Example Value | `https://login.microsoftonline.com/tenant-id/oauth2/v2.0/logout`<br>`https://accounts.google.com/logout`<br>`https://example.com/oauth2/logout` |
{: .setting }

<!-- /setting-table: endpoint_end_session -->

**Notes:**

- When configured, users are redirected to IDP logout when logging out of WordPress
- Enables "single sign-out" - logging out of WordPress also logs out of IDP
- Some IDPs don't provide this endpoint

<!-- /setting: endpoint_end_session -->

---

<!-- setting: endpoint_jwks -->
### JWKS URI

The IDP endpoint providing public keys for JWT signature verification.

<!-- setting-table: endpoint_jwks -->

| Setting Name | `endpoint_jwks` |
|---|---|
| Environment Variable | `OIDC_ENDPOINT_JWKS_URL` |
| Location | Settings > OpenID Connect Client > Connection > Endpoints |
| Default Value | None (optional but recommended) |
| Example Value | `https://login.microsoftonline.com/tenant-id/discovery/v2.0/keys`<br>`https://www.googleapis.com/oauth2/v3/certs`<br>`https://example.com/.well-known/jwks.json` |
{: .setting }

<!-- /setting-table: endpoint_jwks -->

{: .warning-title }
> Security Implications
>
> - **Recommended**: the plugin checks each ID token's signature against your IDP's keys
> - If it's empty, signatures aren't verified. The plugin relies on the HTTPS connection to the token endpoint instead, which [OpenID Connect allows](https://openid.net/specs/openid-connect-core-1_0.html#IDTokenValidation) because the token comes straight from the IDP. The [Token Validation Endpoint URL](#token-validation-endpoint-url) must then use HTTPS
> - The plugin never switches to this on its own: if the JWKS URI is set and the keys can't be fetched, logins fail once there are no earlier keys to use
> - To choose it, clear the field and save, for example after importing settings from a discovery document

**Notes:**

- **Performance**:
  - Keys are cached (see [JWKS Cache TTL](#jwks-cache-ttl-seconds))
  - Usually found at `/.well-known/jwks.json`
- **Reliability (since 3.12.1)**:
  - If fetching the keys fails, the plugin keeps using the last keys it fetched successfully, and logs the status, headers and start of the response
  - When a token is signed with a key that isn't cached, the plugin fetches the keys again (at most every 5 minutes), so key rotation at the IDP doesn't break logins
  - After a failed fetch, the next one waits: 5 minutes, doubling up to an hour (1 minute while no keys are stored yet). Saving the plugin settings retries at once
  - Keys the plugin can't use (such as EC P-521 or encryption keys) are skipped; tokens signed with RSA keys shorter than 2048 bits are rejected

<!-- /setting: endpoint_jwks -->

---

<!-- setting: issuer -->
### Issuer

The expected issuer (`iss`) claim value in JWT tokens.

<!-- setting-table: issuer -->

| Setting Name | `issuer` |
|---|---|
| Environment Variable | `OIDC_ISSUER` |
| Location | Settings > OpenID Connect Client > Connection > Endpoints |
| Default Value | Empty (derived from the Login Endpoint URL) |
| Example Value | `https://accounts.google.com`<br>`https://login.microsoftonline.com/tenant-id/v2.0`<br>`https://example.com` |
{: .setting }

<!-- /setting-table: issuer -->

{: .warning-title }
> Security Implications
>
> - Critical for JWT validation
> - Ensures tokens come from the expected identity provider
> - Mismatch causes authentication to fail

**When to Use:**

- **Set it when**:
  - **Usually not needed** - the plugin automatically derives the issuer from your Login Endpoint URL
  - **Only configure if** your IDP uses a different issuer value than the base URL of the login endpoint
  - Check your IDP's `.well-known/openid-configuration` for the actual issuer value
  - **Microsoft Entra ID multitenant apps:** set `https://login.microsoftonline.com/{tenantid}/v2.0`, the value Entra's multitenant discovery document publishes. `{tenantid}` is replaced with the tenant ID (`tid` claim) of each token, so users from any tenant pass issuer validation (since 3.12.0)

**Notes:**

- **Example Scenario**: if your Login Endpoint URL is `https://auth.example.com/oauth/authorize` but your IDP's tokens carry the issuer `https://issuer.example.com`, set Issuer to `https://issuer.example.com`.

<!-- /setting: issuer -->

---

<!-- setting: jwks_cache_ttl -->
### JWKS Cache TTL (seconds)

How long (in seconds) to cache JWKS keys before refreshing, when the IDP's JWKS response has no `Cache-Control: max-age`. Since 3.12.1, a `max-age` from the IDP takes priority, kept between 5 minutes and a day. `0` or less means the keys never expire.

<!-- setting-table: jwks_cache_ttl -->

| Setting Name | `jwks_cache_ttl` |
|---|---|
| Environment Variable | `OIDC_JWKS_CACHE_TTL` |
| Location | Settings > OpenID Connect Client > Connection > Endpoints |
| Default Value | `3600` (1 hour) |
| Example Value | `3600` — 1 hour (default)<br>`7200` — 2 hours<br>`86400` — 24 hours<br>`1800` — 30 minutes |
{: .setting }

<!-- /setting-table: jwks_cache_ttl -->

**Notes:**

- **Performance Implications**:
  - **Longer cache** = fewer requests to IDP
  - Key rotation doesn't depend on a short cache: a token signed with a new key makes the plugin fetch the keys again (since 3.12.1)
- **Recommendations**:
  - **Most sites:** Keep the default (1 hour)
  - If your IDP sends `Cache-Control: max-age` (Google does), the setting doesn't apply

<!-- /setting: jwks_cache_ttl -->

---

<!-- setting: alternate_redirect_uri -->
### Alternate Redirect URI

Use an alternate redirect URI method instead of admin-ajax.

<!-- setting-table: alternate_redirect_uri -->

| Setting Name | `alternate_redirect_uri` |
|---|---|
| Environment Variable | `OIDC_ALTERNATE_REDIRECT_URI` |
| Location | Settings > OpenID Connect Client > Connection > Endpoints |
| Default Value | Unchecked (use admin-ajax method) |
| Example Value | — |
{: .setting }

<!-- /setting-table: alternate_redirect_uri -->

**When to Use:**

- Experiencing issues with the default admin-ajax redirect
- Your server configuration blocks admin-ajax
- Your IDP has strict redirect URI requirements

**Notes:**

- **Important**:
  - Needs a permalink structure other than **Plain** (Settings > Permalinks)
  - **Must flush rewrite rules after changing** - visit Settings > Permalinks and click Save Changes. Otherwise the new address returns a 404
  - Changes the callback URL you register with your IDP to `https://your-site.example/openid-connect-authorize`, based on your site address
  - Check your site's redirect URI on the settings page's **URLs** tab
- **WordPress in a subdirectory (such as Bedrock)**:
  - Before 3.12.0 the callback URL was based on the WordPress address (for example `/wp/openid-connect-authorize`), which returned a 404
  - After updating, an admin notice shows the old and new redirect URIs. Allow the new one at your IDP, then dismiss the notice
  - If your server already routes the old URI to the plugin, you can keep sending it with the `openid-connect-generic-redirect-uri` [filter](../extend/hooks.md#openid-connect-generic-redirect-uri)

<!-- /setting: alternate_redirect_uri -->

---

## URLs

Read-only addresses to give your IDP, with a copy button for each. They're not settings, so they have no constants.

### Redirect URI

Where the IDP sends users back after they log in. Register it with your IDP as the client's redirect URI (also called the callback URL).

- Usually `https://example.com/wp-admin/admin-ajax.php?action=openid-connect-authorize`.
- With [Alternate Redirect URI](#alternate-redirect-uri) it's `https://example.com/openid-connect-authorize`. It changes once you save that setting.
- The [`openid-connect-generic-redirect-uri`](../extend/hooks.md#openid-connect-generic-redirect-uri) filter can change it.

### Post Logout Redirect URI

Where users go after logging out of WordPress, for IDPs that only accept registered addresses after logout (with an [End Session Endpoint URL](#end-session-endpoint-url) set).

- With [Login Type](#login-type) **Auto Login**, the home page.
- Otherwise the login page, such as `https://example.com/wp-login.php?loggedout=true&wp_lang=en_US`. `wp_lang` is each user's language, so register the address for each language your users have.
- With WooCommerce active, a **WooCommerce Post Logout Redirect URI** is listed too: where users go after logging out from My Account.
- A logout link with `redirect_to` sends users to that address instead. If your IDP allows wildcards, you can register `https://example.com/*` in place of these addresses.

### Back-Channel Logout URL

Where the IDP sends logout tokens, for [Back-Channel Logout](#back-channel-logout): `https://example.com/wp-admin/admin-ajax.php?action=openid-connect-backchannel-logout`. It only works while that setting is on.

### Login Link

A link that starts a login with the IDP from anywhere, such as a menu item or the IDP's application launch URL: `https://example.com/wp-login.php?force_redirect=1`. Add `redirect_to` with a page's address to send users there after they log in.

---

## Login

How people log in: the login type, the login button, and logins with a WordPress password.

<!-- setting: login_type -->
### Login Type

Controls how users access OpenID Connect authentication.

<!-- setting-table: login_type -->

| Setting Name | `login_type` |
|---|---|
| Environment Variable | `OIDC_LOGIN_TYPE` |
| Location | Settings > OpenID Connect Client > Login |
| Default Value | `button` |
| Example Value | `auto` |
{: .setting }

<!-- /setting-table: login_type -->

{: .warning-title }
> Security Implications
>
> - **Auto mode** removes traditional WordPress login access - ensure you have a backup admin account or see [Troubleshooting](../troubleshooting/index.md) for bypass instructions
> - **Button mode** allows mixing OpenID Connect with traditional WordPress logins
> - **Shortcode Only mode** keeps the WordPress login form without the OpenID Connect button; users log in with OpenID Connect only where you place the shortcode

**Options:**

- `button` - Adds "Login with OpenID Connect" button to WordPress login form (default)
- `auto` - Auto Login (SSO) - Automatically redirects all users to IDP
- `shortcode` - Shortcode Only - No button on the login form; place the button where you want it with the `[openid_connect_generic_login_button]` [shortcode](../extend/shortcodes.md) (since 3.12.0)

<!-- /setting: login_type -->

---

<!-- setting: login_button_text -->
### Login Button Text

Customize the text displayed on the OpenID Connect login button.

<!-- setting-table: login_button_text -->

| Setting Name | `login_button_text` |
|---|---|
| Environment Variable | `OIDC_LOGIN_BUTTON_TEXT` |
| Location | Settings > OpenID Connect Client > Login |
| Default Value | Empty (the button shows `Login with OpenID Connect`) |
| Example Value | `Login with Single Sign-On`<br>`Login with Company Account`<br>`Acme Corp Employee Login` |
{: .setting }

<!-- /setting-table: login_button_text -->

**Notes:**

- Applies to the button on the login form and to the login button shortcode (unless the shortcode sets `button_text`)
- Leave empty to use default text
- Can also be modified via the `openid-connect-generic-login-button-text` filter

<!-- /setting: login_button_text -->

---

<!-- setting: login_button_icon -->
### Login Button Icon

Show an icon before the text on the OpenID Connect login button.

<!-- setting-table: login_button_icon -->

| Setting Name | `login_button_icon` |
|---|---|
| Environment Variable | `OIDC_LOGIN_BUTTON_ICON` |
| Location | Settings > OpenID Connect Client > Login |
| Default Value | Empty (no icon) |
| Example Value | `https://example.com/wp-content/uploads/sso-icon.svg` |
{: .setting }

<!-- /setting-table: login_button_icon -->

**Notes:**

- Use the URL of a PNG or SVG with a transparent background, such as an image from your Media Library
- The icon is drawn in the button's text colour, so it matches the button in any theme
- Applies to the button on the login form and to the login button shortcode
- Since 3.12.0

**Related Settings:** [Login Button Text](#login-button-text)

<!-- /setting: login_button_icon -->

---

<!-- setting: woocommerce_login -->
### WooCommerce Login

Add the login button to WooCommerce's login forms, or with Auto Login send visitors on My Account straight to your IDP. The setting only shows when WooCommerce is active.

<!-- setting-table: woocommerce_login -->

| Setting Name | `woocommerce_login` |
|---|---|
| Environment Variable | `OIDC_WOOCOMMERCE_LOGIN` |
| Location | Settings > OpenID Connect Client > Login |
| Default Value | Empty (Do not add) |
| Example Value | `start` |
{: .setting }

<!-- /setting-table: woocommerce_login -->

**Options:**

- Empty - **Do not add**: WooCommerce's forms are unchanged.
- `start` - **Top of the login form**: the button goes above the My Account login form.
- `end` - **Bottom of the login form**: the button goes below it.
- `auto` - **Auto Login - SSO**: logged-out visitors on My Account go straight to the IDP and come back to the page they asked for. The checkout's "Returning customer?" link shows the button, and users go to the home page after logging out.

**Notes:**

- Since 3.13.0
- Independent of [Login Type](#login-type), which controls `wp-login.php`

<!-- /setting: woocommerce_login -->

---

<!-- setting: password_login -->
### Password Login

Block password logins for some users, so they must log in with OpenID Connect.

<!-- setting-table: password_login -->

| Setting Name | `password_login` |
|---|---|
| Environment Variable | `OIDC_PASSWORD_LOGIN` |
| Location | Settings > OpenID Connect Client > Login |
| Default Value | Empty (Allowed for everyone) |
| Example Value | `linked` |
{: .setting }

<!-- /setting-table: password_login -->

{: .warning }
> With **Blocked except for the roles below**, roles you haven't ticked in [Roles Allowed to Use a Password](#roles-allowed-to-use-a-password) can't log in with a password at all, including administrators. If your IDP is unreachable, those users can't log in until it's back. Keep at least one administrator who can log in with a password, or be ready to switch this off with the `OIDC_PASSWORD_LOGIN` constant.

**Options:**

- Empty - **Allowed for everyone**: password logins work as usual.
- `linked` - **Blocked for users linked to the identity provider**: users who have logged in with OpenID Connect can't use their password any more.
- `roles` - **Blocked except for the roles below**: only the roles ticked in [Roles Allowed to Use a Password](#roles-allowed-to-use-a-password) can use a password.

**Notes:**

- Since 3.13.0
- A blocked password login, or password reset, is refused with the same message whether the password was right or wrong, so it doesn't reveal which passwords are correct.
- Blocked users can't reset their password either, so new blocked users don't get WordPress's "set your password" email.
- [Application Passwords](https://make.wordpress.org/core/2020/11/05/application-passwords-integration-guide/) keep working, for the REST API and XML-RPC.

**Related Settings:** [Roles Allowed to Use a Password](#roles-allowed-to-use-a-password), [Login Type](#login-type)

<!-- /setting: password_login -->

---

<!-- setting: password_login_roles -->
### Roles Allowed to Use a Password

The roles that can still log in with a password when [Password Login](#password-login) is **Blocked except for the roles below**.

<!-- setting-table: password_login_roles -->

| Setting Name | `password_login_roles` |
|---|---|
| Environment Variable | `OIDC_PASSWORD_LOGIN_ROLES` |
| Location | Settings > OpenID Connect Client > Login |
| Default Value | `subscriber`, `customer` |
| Example Value | `administrator`, `subscriber` |
{: .setting }

<!-- /setting-table: password_login_roles -->

**Notes:**

- Since 3.13.0
- Only used when Password Login is **Blocked except for the roles below**.
- Roles added to the site later are blocked until you tick them here.
- **Users with no role** is an option too, for accounts without a role on this site.
- As a constant, give an array of role names: `define( 'OIDC_PASSWORD_LOGIN_ROLES', array( 'administrator' ) );`

**Related Settings:** [Password Login](#password-login)

<!-- /setting: password_login_roles -->

---

## Users

How a login is matched to a WordPress user, what's copied to the user's profile, and how long sessions last.

<!-- setting: identity_key -->
<a id="identity-key" aria-hidden="true"></a>
### Username Key

Specifies which claim in the user token identifies the user.

<!-- setting-table: identity_key -->

| Setting Name | `identity_key` |
|---|---|
| Environment Variable | `OIDC_IDENTITY_KEY` |
| Location | Settings > OpenID Connect Client > Users > Linking Users |
| Default Value | `preferred_username` |
| Example Value | `preferred_username`<br>`sub`<br>`email`<br>`custom_user_id` |
{: .setting }

<!-- /setting-table: identity_key -->

**Options:**

- `preferred_username` - Username from IDP (default)
- `email` - User's email address
- `sub` - Subject identifier (guaranteed unique, recommended if having issues)
- Any custom claim from your IDP

**When to Use:**

- **Change it when**:
  - **Default causes issues:** Try `sub` (most reliable)
  - **Email-based identity:** Use `email`
  - **Custom IDP claim:** Use your custom claim name

<!-- /setting: identity_key -->

---

<!-- setting: identify_with_username -->
### Identify with User Name

Use username instead of email to match existing WordPress users.

<!-- setting-table: identify_with_username -->

| Setting Name | `identify_with_username` |
|---|---|
| Environment Variable | `OIDC_IDENTIFY_WITH_USERNAME` |
| Location | Settings > OpenID Connect Client > Users > Linking Users |
| Default Value | Unchecked (use email for identification) |
| Example Value | — |
{: .setting }

<!-- /setting-table: identify_with_username -->

{: .warning-title }
> Security Implications
>
> - With [Link Existing Users](#link-existing-users), an existing account is matched by its username instead of its email address.
> - The IDP can't vouch for a username the way it vouches for an email address, so linking by username also requires [Link Users Without Verified Email](#link-users-without-verified-email). Use it only when the IDP's username claim is unique and users can't change it.

**When to Use:**

- Your WordPress site has users without email addresses
- Multiple users share the same email
- You want username-based identity instead of email-based

**Notes:**

- Affects how the plugin links IDP accounts to WordPress accounts
- Most sites should leave this unchecked
- Since 3.11.4, [Link Existing Users](#link-existing-users) only links by user name when [Link Users Without Verified Email](#link-users-without-verified-email) is also checked
- Since 3.11.7, the user name from the IDP must be the same as the WordPress user name, apart from letter case. It is compared before WordPress removes accents and other characters, so `josé` does not link to `jose`. For an email-style name such as `jane@example.com`, only the part before the `@` is compared

<!-- /setting: identify_with_username -->

---

<!-- setting: link_existing_users -->
### Link Existing Users

Link IDP accounts to existing WordPress users with matching identity.

<!-- setting-table: link_existing_users -->

| Setting Name | `link_existing_users` |
|---|---|
| Environment Variable | `OIDC_LINK_EXISTING_USERS` |
| Location | Settings > OpenID Connect Client > Users > Linking Users |
| Default Value | Unchecked (don't link) |
| Example Value | — |
{: .setting }

<!-- /setting-table: link_existing_users -->

{: .warning-title }
> Security Implications
>
> - Matching by email is only safe when the IDP verifies email addresses. The plugin checks the `email_verified` claim for this.

**When to Use:**

- You have existing WordPress users
- You want to link them to IDP accounts automatically
- User identity (email or username) matches between WordPress and IDP

**Notes:**

- **Behavior**:
  - **If unchecked**: Returns error if user exists but isn't linked
  - **If checked**: Links and logs in the matching user when the IDP sends `email_verified: true`
  - Never links when the IDP sends `email_verified: false`
  - Since 3.11.7, only links when the email address or user name from the IDP is the same as the one on the WordPress account, apart from letter case. Otherwise the login fails with `link-user-mismatch`
  - Links when the IDP doesn't send `email_verified`, or when matching by user name, only if [Link Users Without Verified Email](#link-users-without-verified-email) is checked
  - An account already linked to a different IDP identity is never re-linked (since 3.11.6). The login fails with `link-identity-mismatch`. For all of these errors, see [Troubleshooting](../troubleshooting/authentication.md#your-login-could-not-be-linked-to-an-existing-account)

**Related Settings:** [Link Users Without Verified Email](#link-users-without-verified-email), [Identify with User Name](#identify-with-user-name)

<!-- /setting: link_existing_users -->

---

<!-- setting: link_unverified_users -->
### Link Users Without Verified Email

Let [Link Existing Users](#link-existing-users) link an account when the IDP doesn't send the `email_verified` claim, or when [Identify with User Name](#identify-with-user-name) is checked.

<!-- setting-table: link_unverified_users -->

| Setting Name | `link_unverified_users` |
|---|---|
| Environment Variable | `OIDC_LINK_UNVERIFIED_USERS` |
| Location | Settings > OpenID Connect Client > Users > Linking Users |
| Default Value | Unchecked for new installs. Checked during the 3.11.4 update on sites that already had Link Existing Users on, with an admin notice asking you to review it. |
| Example Value | — |
{: .setting }

<!-- /setting-table: link_unverified_users -->

{: .warning-title }
> Security Implications
>
> - Only enable this if your IDP stops people from using an email address or user name that belongs to someone else
> - Otherwise anyone who can sign in to the IDP could log in as an existing WordPress user, including administrators
> - Has no effect when the IDP sends `email_verified: false`; those accounts are never linked

**When to Use:**

- Your IDP doesn't send `email_verified` (for example, Microsoft Entra ID) and existing users can no longer log in
- You link accounts by user name
- [Email Formatting](#email-formatting) builds the address from a claim other than `email` (since 3.11.7)

**Notes:**

- Added in 3.11.4
- Only affects the first login that links an account. Users already linked to their IDP identity keep logging in either way.
- Turning the setting off also clears the admin notice
- **Checking your IDP**:
  1. Turn this setting off and turn on [Enable Logging](#enable-logging)
  2. Create a WordPress test user whose email matches an IDP account that has never logged in to the site
  3. Log in with that IDP account
  4. If the login works, your IDP sends `email_verified` and you can leave this setting off. If the log shows `link-requires-verified-email`, your IDP doesn't send it.

**Related Settings:** [Link Existing Users](#link-existing-users), [Identify with User Name](#identify-with-user-name)

<!-- /setting: link_unverified_users -->

---

<!-- setting: create_if_does_not_exist -->
### Create user if does not exist

Automatically create WordPress users for new IDP users.

<!-- setting-table: create_if_does_not_exist -->

| Setting Name | `create_if_does_not_exist` |
|---|---|
| Environment Variable | `OIDC_CREATE_IF_DOES_NOT_EXIST` |
| Location | Settings > OpenID Connect Client > Users > Linking Users |
| Default Value | Checked (create new users) |
| Example Value | — |
{: .setting }

<!-- /setting-table: create_if_does_not_exist -->

{: .warning-title }
> Security Implications
>
> - Anyone who can log in through your IDP client gets a WordPress account, with the site's default role (**Settings > General > New User Default Role**).
> - Limit who can authenticate at the IDP (for example by assigning the application to specific users or groups), or veto creation with the [`openid-connect-generic-user-creation-test`](../extend/hooks.md#openid-connect-generic-user-creation-test) filter.

**When to Use:**

- **Disable it when**:
  - You want to pre-create all users manually
  - You need approval process before granting access
  - You want to control exactly who can access the site

**Notes:**

- New users are created with Subscriber role by default
- Use `openid-connect-generic-user-creation-test` filter for additional control
- Use `openid-connect-generic-user-create` action to customize new users
- **Behavior**:
  - **If checked**: New WordPress user created automatically on first login
  - **If unchecked**: Authentication fails if user doesn't exist in WordPress

<!-- /setting: create_if_does_not_exist -->

---

<!-- setting: nickname_key -->
### Nickname Key

Specifies which claim provides the user's WordPress nickname.

<!-- setting-table: nickname_key -->

| Setting Name | `nickname_key` |
|---|---|
| Environment Variable | `OIDC_NICKNAME_KEY` |
| Location | Settings > OpenID Connect Client > Users > Profile |
| Default Value | `preferred_username` |
| Example Value | `preferred_username`<br>`nickname`<br>`name`<br>`sub` |
{: .setting }

<!-- /setting-table: nickname_key -->

**Notes:**

- Sets the `nickname` field in WordPress user profile
- Different IDPs provide different claims
- Falls back to other available data if claim not found

<!-- /setting: nickname_key -->

---

<!-- setting: email_format -->
### Email Formatting

Template for building the user's email address from IDP claims.

<!-- setting-table: email_format -->

| Setting Name | `email_format` |
|---|---|
| Environment Variable | `OIDC_EMAIL_FORMAT` |
| Location | Settings > OpenID Connect Client > Users > Profile |
| Default Value | `{email}` |
| Example Value | `{email}` — Use email claim as-is (default)<br>`{preferred_username}@example.com` — Build email from username<br>`{sub}@company.local` — Build email from subject ID |
{: .setting }

<!-- /setting-table: email_format -->

{: .warning-title }
> Security Implications
>
> - An address built from other claims (such as `{preferred_username}@example.com`) only counts as verified when it equals the IDP's `email` claim, so linking an existing account by it requires [Link Users Without Verified Email](#link-users-without-verified-email).
> - Build addresses only in a domain you control, so a constructed address can't match someone else's account.

**Template Syntax:**

- Use `{claim_name}` to insert any claim value
- Literal text outside braces is preserved

**When to Use:**

- Your IDP doesn't provide an email claim
- You want to use internal email addresses instead of real emails
- You need to transform email format

**Notes:**

- The IDP's `email_verified` claim describes the `email` claim. Since 3.11.7, if this template produces a different address, [Link Existing Users](#link-existing-users) treats it as unverified and only links when [Link Users Without Verified Email](#link-users-without-verified-email) is checked

<!-- /setting: email_format -->

---

<!-- setting: displayname_format -->
### Display Name Formatting

Template for building the user's WordPress display name from IDP claims.

<!-- setting-table: displayname_format -->

| Setting Name | `displayname_format` |
|---|---|
| Environment Variable | `OIDC_DISPLAYNAME_FORMAT` |
| Location | Settings > OpenID Connect Client > Users > Profile |
| Default Value | None (uses WordPress defaults) |
| Example Value | `{given_name} {family_name}` — "John Smith"<br>`{name}` — Full name from IDP<br>`{preferred_username}` — Username only<br>`{email}` — Email address<br>`Dr. {family_name}` — "Dr. Smith" |
{: .setting }

<!-- /setting-table: displayname_format -->

**Template Syntax:**

- Use `{claim_name}` to insert any claim value
- Combine multiple claims with literal text
- Leave empty to let WordPress determine display name

<!-- /setting: displayname_format -->

---

<!-- setting: redirect_user_back -->
### Redirect Back to Origin Page

Redirect users back to the page where they clicked the login button.

<!-- setting-table: redirect_user_back -->

| Setting Name | `redirect_user_back` |
|---|---|
| Environment Variable | `OIDC_REDIRECT_USER_BACK` |
| Location | Settings > OpenID Connect Client > Users > Sessions |
| Default Value | Unchecked (don't redirect back) |
| Example Value | — |
{: .setting }

<!-- /setting-table: redirect_user_back -->

**When to Use:**

- Using WooCommerce or other front-end login flows
- You want users to continue their activity after logging in
- You have custom login buttons on various pages

**Notes:**

- **Behavior**:
  - **If unchecked**: Users go to WordPress admin dashboard after login
  - **If checked**: Users return to the page where they initiated login
- **Examples**:
  - User on "My Account" page → login → returns to "My Account" page
  - User on checkout page → login → returns to checkout

<!-- /setting: redirect_user_back -->

---

<!-- setting: token_refresh_enable -->
<a id="token-refresh-enable" aria-hidden="true"></a>
### Enable Refresh Token

Refresh the access token with the refresh token when it expires, so the IDP can end a user's WordPress session.

<!-- setting-table: token_refresh_enable -->

| Setting Name | `token_refresh_enable` |
|---|---|
| Environment Variable | `OIDC_ENABLE_REFRESH_TOKEN` |
| Location | Settings > OpenID Connect Client > Users > Sessions |
| Default Value | Checked (enabled) |
| Example Value | — |
{: .setting }

<!-- /setting-table: token_refresh_enable -->

**When to Use:**

- **Disable it when**:
  - Your IDP issues refresh tokens but rejects refresh requests, which logs users out when their access token expires
  - You want WordPress sessions to last regardless of the IDP session

**Notes:**

- Some IDPs only issue refresh tokens when `offline_access` is in the OpenID Scope setting
- Refresh didn't run in 3.10.1 through 3.11.7, so sites updating to 3.12.0 see this behavior for the first time
- WordPress sessions are separate from IDP token expiration
- **How it works**:
  - When a logged-in user's access token has expired, the next page load requests new tokens with the refresh token
  - If the IDP rejects the refresh (for example, the user was disabled or their IDP session ended), the user is logged out of WordPress and sent to the login page. Since 3.13.0, it tells them "Your session has expired. Please log in again."
  - If the refresh fails for another reason, such as a wrong client secret or an IDP that can't be reached, the user is also logged out, and the login page shows the error
  - If the IDP issued no refresh token, nothing happens and the WordPress session continues

<!-- /setting: token_refresh_enable -->

---

<!-- setting: backchannel_logout -->
### Back-Channel Logout

Let your IDP end WordPress sessions, for example when the user logs out elsewhere or their account is disabled ([OpenID Connect Back-Channel Logout](https://openid.net/specs/openid-connect-backchannel-1_0.html)).

<!-- setting-table: backchannel_logout -->

| Setting Name | `backchannel_logout` |
|---|---|
| Environment Variable | `OIDC_BACKCHANNEL_LOGOUT` |
| Location | Settings > OpenID Connect Client > Users > Sessions |
| Default Value | Unchecked |
| Example Value | — |
{: .setting }

<!-- /setting-table: backchannel_logout -->

**When to Use:**

- Users should be logged out of WordPress when they log out at the IDP or in another application
- An administrator disabling an account at the IDP should end the user's WordPress sessions

**Notes:**

- Since 3.13.0
- Give your IDP the **Back-Channel Logout URL** from the settings page's URLs tab. It only works while this setting is on.
- A logout token with a `sid` ends the matching WordPress session; one with only a `sub` ends all of that user's sessions.
- A logout token with a `sid` doesn't end sessions that have no stored `sid`: those started before the site updated to 3.13.0, and all of them if your IDP doesn't include `sid` in the ID token.
- Sessions stored outside user meta (by a session plugin) can't be matched by `sid`, so all of the user's sessions end.
- Logout tokens are checked against your IDP's keys (see [JWKS URI](#jwks-uri)), and a token can't be used twice.
- Fires the [`openid-connect-generic-backchannel-logout`](../extend/hooks.md#openid-connect-generic-backchannel-logout) action after a logout.
- Failed requests are logged as `backchannel-logout-failed`.

**Related Settings:** [JWKS URI](#jwks-uri), [Enable Refresh Token](#enable-refresh-token)

<!-- /setting: backchannel_logout -->

---

## Site Privacy

Whether only logged-in users can see the site.

<!-- setting: enforce_privacy -->
### Enforce Privacy

A simple privacy option for sites with basic needs: visitors who aren't logged in are sent to log in, instead of seeing the site.

<!-- setting-table: enforce_privacy -->

| Setting Name | `enforce_privacy` |
|---|---|
| Environment Variable | `OIDC_ENFORCE_PRIVACY` |
| Location | Settings > OpenID Connect Client > Site Privacy |
| Default Value | Unchecked (public access allowed) |
| Example Value | — |
{: .setting }

<!-- /setting-table: enforce_privacy -->

{: .warning-title }
> Security Implications
>
> - Privacy mode is not a security feature. Don't rely on it to protect sensitive content: uploaded files, for example, are served by the web server without WordPress, so their URLs stay public.
> - Sites that need more protection, or less, should use a dedicated plugin.

**What It Covers:**

For visitors who aren't logged in:

- Pages and feeds send them to log in first.
- The REST API refuses their requests with a 401 (`rest_not_logged_in`), including the `/wp-json/` index, each request in a batch, and each embedded response. WordPress counts a cookie login for a REST request only when it sends a nonce (`X-WP-Nonce`), so theme or plugin scripts without one are refused too. Preflight `OPTIONS` requests are still answered.
- Comments, pingbacks and trackbacks are closed, and the XML-RPC pingback methods are turned off.

**What It Doesn't Cover:**

- Uploaded files, which the web server serves without WordPress.
- WPGraphQL, which has its own setting to allow only logged-in users, under **GraphQL > Settings**.
- Features other plugins offer to visitors who aren't logged in, such as forms, WooCommerce's `wc-ajax` requests and `admin-post.php` handlers.

**Notes:**

- **Who counts as logged in**: any account on the site. On multisite, any user of the network counts, including members of other sites and users with no role on this one. With **Anyone can register**, [Create user if does not exist](#create-user-if-does-not-exist) or multisite signup on, anyone who can make an account gets in. Sites that need membership or role checks should use a dedicated plugin.
- **Multisite**: `wp-signup.php` and `wp-activate.php` show the theme's header and footer, with its menus and widgets, to visitors who aren't logged in.
- **Caches**: after turning privacy mode on, purge page caches and CDNs, which keep serving pages cached while the site was public.
- **Feeds**: the "Private site" text in feeds is only a fallback. A site that removes the redirect to the login page still shows feed titles, links, authors and dates.
- **Keeping pages public**: the [`openid-connect-generic-private-site-allowed-public`](../extend/hooks.md#openid-connect-generic-private-site-allowed-public) filter keeps chosen pages public, and [`openid-connect-generic-private-site-rest-allowed-public`](../extend/hooks.md#openid-connect-generic-private-site-rest-allowed-public) chosen REST requests. Only `true` makes a request public.
- The login page is always available.
- REST API refusals, comment and pingback closing, and the public-page filters are new in 3.13.0.

<!-- /setting: enforce_privacy -->

---

## Advanced

Request timeouts, the login state and PKCE, and options for development sites.

<!-- setting: http_request_timeout -->
### HTTP Request Timeout

Timeout (in seconds) for HTTP requests to the IDP.

<!-- setting-table: http_request_timeout -->

| Setting Name | `http_request_timeout` |
|---|---|
| Environment Variable | `OIDC_HTTP_REQUEST_TIMEOUT` |
| Location | Settings > OpenID Connect Client > Advanced |
| Default Value | `5` seconds |
| Example Value | `5` — 5 seconds (default)<br>`10` — 10 seconds<br>`30` — 30 seconds |
{: .setting }

<!-- /setting-table: http_request_timeout -->

**When to Use:**

- **Increase it when**:
  - Your IDP is slow to respond
  - You're experiencing timeout errors
  - Network latency is high

**Notes:**

- **Performance Implications**:
  - Longer timeout = more time for slow IDPs but longer wait if IDP is down
  - Shorter timeout = faster failure detection but may timeout valid requests
- **Recommendations**:
  - **Most sites:** Keep default (5 seconds)
  - **Slow IDPs:** Increase to 10-30 seconds
  - **High-performance sites:** Consider reducing to 3 seconds

<!-- /setting: http_request_timeout -->

---

<!-- setting: state_time_limit -->
### State time limit

How long (in seconds) the OAuth state parameter remains valid.

<!-- setting-table: state_time_limit -->

| Setting Name | `state_time_limit` |
|---|---|
| Environment Variable | `OIDC_STATE_TIME_LIMIT` |
| Location | Settings > OpenID Connect Client > Advanced |
| Default Value | `180` (3 minutes) |
| Example Value | `180` — 3 minutes (default)<br>`300` — 5 minutes<br>`600` — 10 minutes |
{: .setting }

<!-- /setting-table: state_time_limit -->

{: .warning-title }
> Security Implications
>
> - State parameter prevents CSRF attacks during OAuth flow
> - Shorter time = more secure but may timeout slow users
> - Longer time = more convenient but slightly less secure

**Notes:**

- Since 3.11.4, the state is tied to the browser that started the login (with the `wordpress_openid_connect_generic_browser` cookie; `wp-openid_connect_generic_browser` in 3.11.5, `openid-connect-generic-browser` in 3.11.4) and can only be used once
- **Recommendations**:
  - **Most sites:** Keep default (180 seconds)
  - **Slow authentication flows:** Increase to 300-600 seconds
  - **High-security sites:** Keep at 180 or lower

<!-- /setting: state_time_limit -->

---

<!-- setting: enable_pkce -->
### Use PKCE

Send a PKCE (S256) code challenge with each login and the matching code verifier when exchanging the authorization code for tokens.

<!-- setting-table: enable_pkce -->

| Setting Name | `enable_pkce` |
|---|---|
| Environment Variable | `OIDC_ENABLE_PKCE` |
| Location | Settings > OpenID Connect Client > Advanced |
| Default Value | Checked for new installs. Unchecked for sites that updated from 3.11.3 or earlier. |
| Example Value | — |
{: .setting }

<!-- /setting-table: enable_pkce -->

{: .warning-title }
> Security Implications
>
> - PKCE stops a stolen authorization code from being exchanged for tokens by anyone except the browser session that started the login
> - Recommended by current OAuth 2.0 security guidance, even for clients with a Client Secret

**When to Use:**

- **Disable it when**:
  - Your IDP rejects the login when PKCE parameters are sent. Most IDPs support it.

**Notes:**

- Added in 3.11.4
- After turning it on, log in once in a private window to confirm your IDP accepts it

**Related Settings:** [Client Secret Key](#client-secret-key), [State time limit](#state-time-limit)

<!-- /setting: enable_pkce -->

---

<!-- setting: no_sslverify -->
### Disable SSL Verify

Disable SSL certificate verification for requests to IDP.

<!-- setting-table: no_sslverify -->

| Setting Name | `no_sslverify` |
|---|---|
| Environment Variable | None |
| Location | Settings > OpenID Connect Client > Advanced > Development |
| Default Value | Unchecked (SSL verification enabled) |
| Example Value | — |
{: .setting }

<!-- /setting-table: no_sslverify -->

{: .warning-title }
> Security Implications
>
> - **ONLY works in development environments** (`WP_DEBUG=true` and `WP_ENVIRONMENT_TYPE=local`)
> - **Automatically disabled in production** for security
> - Disabling SSL verification exposes you to man-in-the-middle attacks

**When to Use:**

- Local development with self-signed certificates
- Testing with development IDP that doesn't have valid SSL

**Notes:**

- **Production Alternative**:
  - **DO NOT use this in production**
  - Fix your SSL certificates instead
  - Add your CA certificate to your server's trusted store

<!-- /setting: no_sslverify -->

---

<!-- setting: allow_internal_idp -->
### Allow Internal IDP

Allow HTTP requests to internal/private network endpoints.

<!-- setting-table: allow_internal_idp -->

| Setting Name | `allow_internal_idp` |
|---|---|
| Environment Variable | None |
| Location | Settings > OpenID Connect Client > Advanced > Development |
| Default Value | Unchecked (disabled) |
| Example Value | — |
{: .setting }

<!-- /setting-table: allow_internal_idp -->

{: .warning-title }
> Security Implications
>
> - Disabling SSRF protection can expose your server to security risks
> - Only enable for legitimate use cases
> - SSRF (Server-Side Request Forgery) protection prevents attackers from scanning your internal network
> - Only enable if you trust your IDP configuration inputs
> - Consider firewall rules as additional protection

**When to Use:**

- Local development with IDP on localhost
- Corporate internal identity providers (10.x.x.x, 192.168.x.x, 172.16-31.x.x)
- IDP is on internal network, not public internet

**Notes:**

- **Blocked by Default**:
  - `localhost`, `127.0.0.1`
  - **Private IP ranges**: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`
  - **Link-local addresses**: `169.254.0.0/16`

<!-- /setting: allow_internal_idp -->

---

## Logs

Logging for troubleshooting logins.

<!-- setting: enable_logging -->
### Enable Logging

Enable simple logging for debugging authentication issues.

<!-- setting-table: enable_logging -->

| Setting Name | `enable_logging` |
|---|---|
| Environment Variable | `OIDC_ENABLE_LOGGING` |
| Location | Settings > OpenID Connect Client > Logs > Log Settings |
| Default Value | Unchecked (logging disabled) |
| Example Value | — |
{: .setting }

<!-- /setting-table: enable_logging -->

{: .warning-title }
> Security Implications
>
> - Logs can contain personal data: usernames, login URLs, and the claims from ID tokens that failed validation.
> - Turn logging off when you've finished debugging, and keep [Log Limit](#log-limit) low.

**When to Use:**

- Troubleshooting authentication problems
- Investigating user creation issues
- Debugging IDP integration

**Notes:**

- View the log on the **Logs** page (**Settings > OpenID Connect Client > Logs**), also linked from the Logs tab. See [The Logs Page](../troubleshooting/index.md#the-logs-page).
- Only errors and notable events are logged; [Verbose Logging](#verbose-logging) adds routine steps.

**Related Settings:** [Log Limit](#log-limit), [Verbose Logging](#verbose-logging)

<!-- /setting: enable_logging -->

---

<!-- setting: log_limit -->
### Log Limit

Maximum number of log entries to keep in the database.

<!-- setting-table: log_limit -->

| Setting Name | `log_limit` |
|---|---|
| Environment Variable | `OIDC_LOG_LIMIT` |
| Location | Settings > OpenID Connect Client > Logs > Log Settings |
| Default Value | `10000` |
| Example Value | `1000` — the newest 1,000 entries<br>`10000` — the newest 10,000 entries (default) |
{: .setting }

<!-- /setting-table: log_limit -->

**Notes:**

- The default changed from 1,000 to 10,000 in 3.13.0. Sites that saved their settings before keep their value.
- Logs are kept in their own database table, and older entries are removed as new ones are added.
- Lowering the limit removes the extra entries the next time something is logged.

<!-- /setting: log_limit -->

---

<!-- setting: verbose_logging -->
### Verbose Logging

Also log routine events: each login URL built, and every token, token refresh and user info request.

<!-- setting-table: verbose_logging -->

| Setting Name | `verbose_logging` |
|---|---|
| Environment Variable | `OIDC_VERBOSE_LOGGING` |
| Location | Settings > OpenID Connect Client > Logs > Log Settings |
| Default Value | Unchecked |
| Example Value | — |
{: .setting }

<!-- /setting-table: verbose_logging -->

**When to Use:**

- While troubleshooting a login problem that the normal log doesn't explain

**Notes:**

- Since 3.13.0
- Needs [Enable Logging](#enable-logging).
- On a busy site these entries can fill the log and push out errors, so turn this off when you're done.

**Related Settings:** [Enable Logging](#enable-logging), [Log Limit](#log-limit)

<!-- /setting: verbose_logging -->

---

## Environment Variables & Constants

Many settings can be locked via PHP constants to prevent admin changes. See [Configuration Environment Variables & Constants](constants.md) for complete list.

