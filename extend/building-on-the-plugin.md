---
title: Building on the Plugin
parent: "Customize & Extend"
nav_order: 5
---

# Building on the Plugin

For plugins and themes that work with this one. Build on the plugin's supported API, so your code keeps working through updates.

## The Supported API

- **[Hooks](hooks.md):** the filters and actions in the Hooks & Filters Reference. Their names, timing and arguments stay the same through 3.x; a hook that's going away is deprecated first, with a notice, and removed no earlier than 4.0.
- **Public functions:**
  - `oidcg_get_authentication_url()` returns a login URL for the IDP, unescaped, for redirects and scripts.
  - `oidcg_refresh_user_claim( $user, $token_response )` fetches the user's claims again and updates their stored claim.
- **[Constants](../configure/constants.md)** and the [`openid-connect-generic-settings`](hooks.md#openid-connect-generic-settings) filter, for settings in code.
- **[Shortcodes](shortcodes.md)**, for the login button and login URL in content.

Everything else is internal: the plugin's classes and their methods and properties, the code in `src/`, and the templates. Internal code can change in any release, including security releases, so code that relies on it can stop working after an update. If the supported API doesn't cover something you need, [open an issue](https://github.com/oidc-wp/openid-connect-generic/issues).

## Changes in 3.13.0

- **Logging:** logs moved to a database table and their own [Logs page](../troubleshooting/index.md#the-logs-page). `OpenID_Connect_Generic_Option_Logger` is deprecated when other code constructs it, along with its `get_option_name()` and `get_logs_table()` methods and `OPTION_NAME` constant; all are removed in 4.0. `get_logs()` returns the same keys, but logged objects come back as arrays, `time` and `user_ID` as integers, and `processing_time` as a float or `null`. Log types were renamed; see [Log Types](../troubleshooting/index.md#log-types).
- **php-jwt:** the plugin bundles php-jwt under its own namespace, so it no longer provides the `Firebase\JWT` classes. Code that used them from this plugin should require `firebase/php-jwt` itself, and setting `\Firebase\JWT\JWT::$leeway` no longer changes the plugin's allowance for clock differences. Sites that install the plugin with Composer keep using their project's php-jwt.
- **Login button:** its classes are now `openid-connect-generic--login-button` and `openid-connect-generic--login-button-icon`; the old ones are deprecated (see [Styling](shortcodes.md#styling)). The icon's styles are an enqueued stylesheet instead of a `<style id="openid-connect-login-button-icon">` element, so CSS or scripts that looked for that element need updating.
- **Login URL shortcode:** `[openid_connect_generic_auth_url]` returns an HTML-escaped URL; use `oidcg_get_authentication_url()` for a raw one. See [The URL Is HTML-Escaped](shortcodes.md#the-url-is-html-escaped).
- **Settings page:** its stylesheet and script handle is now `daggerhart-openid-connect-generic-admin-settings`.

## What's Coming

The plugin's code is being restructured for 4.0. The plan, including what stays stable for code that builds on the plugin, is in [Discussion #765](https://github.com/oidc-wp/openid-connect-generic/discussions/765).

## Related Documentation

- [Hooks & Filters Reference](hooks.md)
- [Code Examples by Use Case](code-examples.md)
- [Environment Variables & Constants](../configure/constants.md)
