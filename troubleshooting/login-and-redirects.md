---
title: Login Button and Redirects
parent: Troubleshooting
nav_order: 6
---

# Login Button and Redirects

## Login Button Not Appearing

### "OpenID Connect button doesn't show on login page"

**Cause:** Login Type is set to Auto Login, or theme/plugin conflict.

**Solutions:**
1. **Check Login Type:**
   - Settings > OpenID Connect Client > Login > Login Type
   - Change from "Auto Login" to "OpenID Connect button"

2. **Test with default theme:**
   - Switch to Twenty Twenty-Four or another default theme
   - If button appears, your theme has a custom login page

3. **Check for login page customization:**
   - Some plugins (WooCommerce, custom login plugins) replace `wp-login.php`
   - **Use shortcode instead**: `[openid_connect_generic_login_button]`
   - See [Shortcodes](../extend/shortcodes.md) for details

---

## Redirect Issues

### "Stuck in redirect loop after login"

**Cause:** Redirect URL misconfiguration or conflict.

**Solutions:**
1. **Try Alternate Redirect URI:**
   - Settings > OpenID Connect Client > Connection > Alternate Redirect URI
   - Check the box
   - **Important:** Visit Settings > Permalinks and click Save (flush rewrites)

2. **Update IDP redirect URI:**
   - Get correct redirect URI from Settings > OpenID Connect Client (shown at top)
   - Update in your IDP application configuration

3. **Check Enforce Privacy:**
   - Settings > OpenID Connect Client > Site Privacy > Enforce Privacy
   - If enabled, may cause loops with certain plugins

4. **Disable conflicting plugins:**
   - Temporarily disable caching plugins
   - Disable security plugins that might interfere

---

### "Returns to wrong page after login"

**Cause:** Redirect settings or WordPress defaults.

**Solutions:**
1. **Enable Redirect Back to Origin:**
   - Settings > OpenID Connect Client > Users > Redirect Back to Origin Page
   - Users return to page where they clicked login

2. **Use redirect hook:**
   ```php
   add_action('openid-connect-generic-redirect-user-back', function($redirect_url, $user) {
       // Custom redirect logic
       if ($user->has_cap('edit_posts')) {
           wp_redirect(admin_url('edit.php'));
           exit;
       }
   }, 10, 2);
   ```

---
