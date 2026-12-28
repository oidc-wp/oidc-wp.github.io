---
title: Shortcodes
parent: "Customize & Extend"
nav_order: 3
---

# Shortcodes

## When to Use Shortcodes

Use these shortcodes when:
- The plugin's automatic login button doesn't appear (custom login pages, themes)
- You want to place login buttons in custom locations (pages, widgets, headers)
- You need custom styling that the default button doesn't support
- You want the button only where you place it: set [Login Type](../configure/settings.md#login-type) to Shortcode Only to leave it off the login form

---

## Login Button - `[openid_connect_generic_login_button]`

This will place a link on the page with some simple styling.

### Attributes

Most parts of the login URL generated with the button/link are configurable as shortcode attributes, but it's uncommon to need to modify more than just the `redirect_to` attribute. Any attribute not provided in the shortcode will use the plugin settings.

* `button_text` - Change the text of the button.
* `endpoint_login` - Another page on your IDP to send the visitor to, such as its sign-up page. See [Link to Another Page on Your IDP](#link-to-another-page-on-your-idp)
* `scope` - Authorization scopes
* `acr_values` - Authentication context values to request
* `redirect_to` - After login, where the visitor should be redirected to on the WordPress site

### Who Sees the Button

Since 3.13.0, the shortcode shows its button only to visitors who aren't logged in. Use the `show_to` attribute to change that:

* `show_to="logged-out"` - Only visitors who aren't logged in (the default)
* `show_to="everyone"` - Logged-in users too

To show it to everyone in every shortcode on the site, set the attribute with WordPress's shortcode attributes filter:

```php
add_filter(
	'shortcode_atts_openid_connect_generic_login_button',
	function ( $atts ) {
		$atts['show_to'] = 'everyone';
		return $atts;
	}
);
```

{: .important }
> If a page cache stores page fragments without regard to login state, use `show_to="everyone"`. Otherwise a fragment cached for a logged-in user can show visitors an empty spot where the button should be.

When the button is hidden, the [`openid-connect-generic-login-button-text`](hooks.md#openid-connect-generic-login-button-text) filter doesn't run. The button on the login form and in the WooCommerce login forms isn't affected by `show_to`.

### Examples

```
[openid_connect_generic_login_button button_text="My custom button"]
[openid_connect_generic_login_button show_to="everyone"]
```

### Styling

The button has the classes `openid-connect-generic--login-button`, and `openid-connect-generic--login-button-icon` when it shows an icon. The older `openid-connect-login-button` and `openid-connect-login-button-icon` classes are still on the button, but deprecated since 3.13.0: style the new ones.

## Login URL - `[openid_connect_generic_auth_url]`

For great styling flexibility, this shortcode will provide just the login URL.

### Attributes

Most parts of the login URL are configurable as shortcode attributes, but it's uncommon to need to modify more than just the `redirect_to` attribute. Any attribute not provided in the shortcode will use the plugin settings.

* `endpoint_login` - Another page on your IDP to send the visitor to, such as its sign-up page. See [Link to Another Page on Your IDP](#link-to-another-page-on-your-idp)
* `scope` - Authorization scopes
* `acr_values` - Authentication context values to request
* `redirect_to` - After login, where the visitor should be redirected to on the WordPress site

### Example

```html
<a href="[openid_connect_generic_auth_url redirect_to='/some-page-on-the-wordpress-site/']">Login</a>
```

### The URL Is HTML-Escaped

Since 3.13.0 the shortcode returns the URL HTML-escaped (`&` becomes `&#038;`), which is right inside an `href` or as text. In PHP, for a redirect or for JavaScript, get the raw URL with `oidcg_get_authentication_url()` instead of running the shortcode:

```php
add_action(
	'template_redirect',
	function () {
		if ( ! is_user_logged_in() && is_page( 'members' ) ) {
			// wp_redirect(), not wp_safe_redirect(): the IDP is on another host.
			wp_redirect( oidcg_get_authentication_url() );
			exit;
		}
	}
);
```

---

## Link to Another Page on Your IDP

Set `endpoint_login` on either shortcode to send visitors to a different page on your IDP, for example to register:

```
[openid_connect_generic_login_button button_text="Sign up" endpoint_login="https://idp.example.com/register"]
```

Since 3.13.0:

- The URL must have the same scheme, host and port as the [Login Endpoint URL](../configure/settings.md#login-endpoint-url) setting. Otherwise the plugin uses that setting, and the button works as a normal login button. With [Verbose Logging](../configure/settings.md#verbose-logging) on, the log has a `shortcode-endpoint-ignored` entry
- The URL's own query arguments are kept, except the ones that control the login request, such as `scope`, `acr_values`, `state` and `claims`. To set the scope or `acr_values`, use the shortcode attributes with those names
- The `client_id` and `redirect_uri` attributes are ignored, because the plugin always completes a login with its settings

These rules apply to attributes typed into a shortcode. To set other values, use the [`openid-connect-generic-auth-url`](hooks.md#openid-connect-generic-auth-url) filter.

---

## Related Documentation

- [Login Button Text setting](../configure/settings.md#login-button-text) - Customize button text globally
- [Login Type setting](../configure/settings.md#login-type) - Configure auto-login vs button mode
- [Troubleshooting: Login Button Not Appearing](../troubleshooting/login-and-redirects.md#login-button-not-appearing)
