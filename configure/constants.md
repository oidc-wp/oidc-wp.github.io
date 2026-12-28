---
title: "Environment Variables & Constants"
parent: Configure the Plugin
nav_order: 2
---

# Environment Variables & Constants

Every setting except two can be set with a PHP constant in `wp-config.php` instead of on the settings page. A setting set with a constant:

- takes the constant's value everywhere, and is shown disabled on the settings page;
- keeps the value saved on the settings page before, for when you remove the constant.

The settings page's **Help** panel lists every constant, the values it takes, and which are set on your site, without showing their values.

## All Constants

All 37 setting constants, grouped by the settings page tab they belong to. Copy what you need, and delete the lines for settings you want to keep managing on the settings page. The Connection values are examples; every other value is the setting's default.

```php
// Paste into wp-config.php, above the "That's all, stop editing!" line.

// Connection tab.
define( 'OIDC_CLIENT_ID', 'my-wordpress-client' ); // Client ID.
define( 'OIDC_CLIENT_SECRET', 'your-client-secret' ); // Client Secret Key.
define( 'OIDC_CLIENT_SCOPE', 'openid email profile offline_access' ); // OpenID Scope.
define( 'OIDC_ACR_VALUES', '' ); // ACR values.
define( 'OIDC_ENDPOINT_LOGIN_URL', 'https://idp.example.com/oauth2/authorize' ); // Login Endpoint URL.
define( 'OIDC_ENDPOINT_TOKEN_URL', 'https://idp.example.com/oauth2/token' ); // Token Validation Endpoint URL.
define( 'OIDC_ENDPOINT_USERINFO_URL', 'https://idp.example.com/oauth2/userinfo' ); // Userinfo Endpoint URL.
define( 'OIDC_ENDPOINT_LOGOUT_URL', 'https://idp.example.com/oauth2/logout' ); // End Session Endpoint URL.
define( 'OIDC_ENDPOINT_JWKS_URL', 'https://idp.example.com/.well-known/jwks.json' ); // JWKS URI.
define( 'OIDC_ISSUER', '' ); // Issuer. Empty: derived from the login endpoint.
define( 'OIDC_JWKS_CACHE_TTL', 3600 ); // JWKS Cache TTL (seconds).
define( 'OIDC_ALTERNATE_REDIRECT_URI', false ); // Alternate Redirect URI.

// Login tab.
define( 'OIDC_LOGIN_TYPE', 'button' ); // Login Type.
define( 'OIDC_LOGIN_BUTTON_TEXT', '' ); // Login Button Text. Empty: the default text.
define( 'OIDC_LOGIN_BUTTON_ICON', '' ); // Login Button Icon.
define( 'OIDC_WOOCOMMERCE_LOGIN', '' ); // WooCommerce Login.
define( 'OIDC_PASSWORD_LOGIN', '' ); // Password Login.
define( 'OIDC_PASSWORD_LOGIN_ROLES', array( 'subscriber', 'customer' ) ); // Roles Allowed to Use a Password. Used when Password Login is 'roles'.

// Users tab.
define( 'OIDC_IDENTITY_KEY', 'preferred_username' ); // Username Key.
define( 'OIDC_IDENTIFY_WITH_USERNAME', false ); // Identify with User Name.
define( 'OIDC_LINK_EXISTING_USERS', false ); // Link Existing Users.
define( 'OIDC_LINK_UNVERIFIED_USERS', false ); // Link Users Without Verified Email.
define( 'OIDC_CREATE_IF_DOES_NOT_EXIST', true ); // Create user if does not exist.
define( 'OIDC_NICKNAME_KEY', 'preferred_username' ); // Nickname Key.
define( 'OIDC_EMAIL_FORMAT', '{email}' ); // Email Formatting.
define( 'OIDC_DISPLAYNAME_FORMAT', '' ); // Display Name Formatting.
define( 'OIDC_REDIRECT_USER_BACK', false ); // Redirect Back to Origin Page.
define( 'OIDC_ENABLE_REFRESH_TOKEN', true ); // Enable Refresh Token.
define( 'OIDC_REDIRECT_ON_LOGOUT', true ); // Redirect to the login screen when session is expired. No effect since 3.10.0.
define( 'OIDC_BACKCHANNEL_LOGOUT', false ); // Back-Channel Logout.

// Site Privacy tab.
define( 'OIDC_ENFORCE_PRIVACY', false ); // Enforce Privacy.

// Advanced tab.
define( 'OIDC_HTTP_REQUEST_TIMEOUT', 5 ); // HTTP Request Timeout.
define( 'OIDC_STATE_TIME_LIMIT', 180 ); // State time limit.
define( 'OIDC_ENABLE_PKCE', true ); // Use PKCE.

// Logs tab.
define( 'OIDC_ENABLE_LOGGING', false ); // Enable Logging.
define( 'OIDC_LOG_LIMIT', 10000 ); // Log Limit.
define( 'OIDC_VERBOSE_LOGGING', false ); // Verbose Logging.

// Not a setting: hide the discovery document import on the settings page.
define( 'OIDC_HIDE_DISCOVERY_IMPORT', true );
```

Constants must be defined before WordPress loads its settings: above the `require_once ABSPATH . 'wp-settings.php';` line, or the "That's all, stop editing!" comment above it.

## Values

- **Checkboxes:** `true` or `false`.
- **Numbers:** an integer, such as `define( 'OIDC_LOG_LIMIT', 5000 );`.
- **Choices:** the option's value, not its label. For example `OIDC_LOGIN_TYPE` takes `'button'`, `'auto'` or `'shortcode'`. Each setting's values are in the [Settings Reference](settings.md).
- **Lists:** `OIDC_PASSWORD_LOGIN_ROLES` takes an array of role names, such as `array( 'administrator', 'editor' )`.
- **Text:** a string. An empty string means the setting's default behavior.

## Settings Without Constants

[Disable SSL Verify](settings.md#disable-ssl-verify) and [Allow Internal IDP](settings.md#allow-internal-idp) have no constants on purpose: they turn off security checks, so they can only be changed on the settings page, where the change is visible.

## Other Constants

- **`OIDC_HIDE_DISCOVERY_IMPORT`:** `true` hides the discovery document import on the settings page, for sites whose settings all come from constants. The [`openid-connect-generic-show-discovery-import`](../extend/hooks.md#openid-connect-generic-show-discovery-import) filter does the same in code.

## Values from Environment Variables

To keep secrets out of `wp-config.php`, read them from the server's environment. With your host's environment variables, or a `.env` file loaded by a library such as [PHP dotenv](https://github.com/vlucas/phpdotenv):

```php
$oidc_secret = getenv( 'OIDC_CLIENT_SECRET' );
if ( false !== $oidc_secret && '' !== $oidc_secret ) {
	define( 'OIDC_CLIENT_SECRET', $oidc_secret );
}
```

To change settings in code without locking them, use the [`openid-connect-generic-settings`](../extend/hooks.md#openid-connect-generic-settings) filter instead.

## Set Settings with WP-CLI

To change a stored setting from a deployment script, use `wp option patch insert` with the setting's name from the [Settings Reference](settings.md):

```bash
wp option patch insert openid_connect_generic_settings state_time_limit 600
wp option patch insert openid_connect_generic_settings password_login_roles '["administrator"]' --format=json
```

Use `insert` rather than `update`. A setting isn't stored until it's first saved, and `update` fails for one that isn't stored yet (`No data exists for key`). `insert` adds the setting, or replaces its value if it's already stored.

On a new site where the plugin's settings have never been saved, create the option first:

```bash
wp option add openid_connect_generic_settings '{}' --format=json
```

- **Defaults:** settings you don't store keep their default values, so you don't need to save the settings page after an update.
- **Checkboxes:** `1` (on) or `0` (off).
- **Lists:** JSON, with `--format=json`. An empty list (`[]`) for `password_login_roles` blocks password logins for every role, including administrators, when [Password Login](settings.md#password-login) is `roles`.
- **Constants:** a setting set with a constant keeps the constant's value.
- **No checks:** WP-CLI doesn't check values the way the settings page does, so check the name and value first.

## Troubleshooting

**A constant has no effect:**
- Check that it's defined above `require_once ABSPATH . 'wp-settings.php';` in `wp-config.php`.
- Check the name: constants are case-sensitive.
- Check the settings page's Help panel, which lists the constants it sees.

**A setting is disabled on the settings page:**
- A constant sets it. Change or remove the constant in `wp-config.php`.

## Related Documentation

- [Settings Reference](settings.md) - What each setting does
- [Multisite](multisite.md) - Sharing one configuration across a multisite network
