---
title: Activation Errors
parent: Troubleshooting
nav_order: 1
---

# Activation Errors

## "OpenID Connect Generic is not running because its dependencies are missing"

**Symptoms:** An admin notice with this message, and no login button. Before 3.12.0, activation failed instead with a fatal error like `require_once(.../openid-connect-generic/vendor/autoload.php): failed to open stream: No such file or directory`.

**Cause:** The plugin was installed from the GitHub source code (the repository or its "Download ZIP" button), which doesn't include the `vendor/` folder. With a Packagist install, the site isn't loading the project's `vendor/autoload.php`.

**Solution:**
- Install the plugin from [WordPress.org](https://wordpress.org/plugins/daggerhart-openid-connect-generic/) (**Plugins > Add New**), which includes everything it needs.
- Or, to run it from source, run `composer install --no-dev` in the plugin folder, then activate it. See [Installing from Source](../index.md#installing-from-source).
- For a Packagist install, load the project's `vendor/autoload.php` in `wp-config.php` (Bedrock does this already). See [Installing with Composer](../index.md#installing-with-composer).

---
