---
title: Home
nav_order: 1
permalink: /
---

# OpenID Connect Generic Client

Log in to WordPress with any OpenID Connect provider.

## Description

The plugin lets people log in to WordPress through an OpenID Connect identity provider (IDP), using the Authorization Code Flow. It can send everyone straight to the IDP (Auto Login), or add a "Login with OpenID Connect" button to the login form. Once the IDP has authenticated someone, the plugin logs them in to their WordPress account, and by default creates one if they don't have one yet (see [Create user if does not exist](configure/settings.md#create-user-if-does-not-exist)).

## Quick Start

Get up and running with OpenID Connect in 5 minutes:

### 1. Install the Plugin

Install via WordPress.org plugin repository (search for "OpenID Connect Generic Client") or manually upload to `/wp-content/plugins/`. A copy downloaded from GitHub needs one extra step; see [Installing from Source](#installing-from-source).

### 2. Gather IDP Information

From your Identity Provider (Microsoft Entra ID, Google, Keycloak, etc.), you'll need:
- **Client ID** - Your application identifier
- **Client Secret** - Your application secret key
- **Authorization Endpoint** - Login URL
- **Token Endpoint** - Token validation URL
- **Userinfo Endpoint** - User information URL

Most IDPs provide these in their OpenID Connect discovery document at `https://your-idp.com/.well-known/openid-configuration`.

### 3. Configure Basic Settings

Go to **Settings > OpenID Connect Client** in WordPress admin. The **Documentation** link beside the Settings and Logs buttons at the top of the page opens this site.

1. **URLs** tab: copy the **Redirect URI** and register it with your IDP as the client's redirect URI.
2. **Connection** tab:
   - Enter the **Client ID** and **Client Secret Key**, and the **OpenID Scope** (typically `openid email profile`).
   - Enter the endpoints, or enter your IDP's discovery document address and click **Load Configuration** to fill them in: Login Endpoint URL, Token Validation Endpoint URL, Userinfo Endpoint URL and JWKS URI.
3. **Login** tab: choose the **Login Type**:
   - **OpenID Connect button on login form** - Adds a "Login with OpenID Connect" button to `wp-login.php`
   - **Auto Login - SSO** - Sends users straight to the IDP
   - **Shortcode Only** - No button on the login form; place it with the [shortcode](extend/shortcodes.md)

   The tab's **Preview** shows the login button as it will look.
4. Save the settings.

### 4. Test Authentication

1. Log out of WordPress
2. Visit your login page
3. Click the OpenID Connect button (or get auto-redirected)
4. Authenticate with your IDP
5. You should be logged into WordPress

### Next Steps

- **[Configure all settings](configure/settings.md)** - Explore all 39 settings
- **[Set up environment variables](configure/constants.md)** - Use constants for production
- **[Customize with hooks](extend/hooks.md)** - Extend authentication behavior
- **[Troubleshoot issues](troubleshooting/index.md)** - Common problems & solutions

---

## I Want To...

### 🔧 Configure the Plugin (WordPress Admins)

You're a WordPress administrator setting up authentication.

**Start here:**
- **[Settings Reference](configure/settings.md)** - Understand all 39 plugin settings
- **[Environment Variables & Constants](configure/constants.md)** - Lock down settings for production
- **[Identity Provider Configuration](identity-providers/index.md)** - General IDP setup guidance
- **[Troubleshooting Common Issues](troubleshooting/index.md)** - Fix authentication problems

**Popular IDP guides:**
- [Microsoft Entra ID](identity-providers/microsoft-entra-id.md)
- [Google Workspace](identity-providers/index.md#google-workspace)
- [Keycloak](identity-providers/keycloak.md)
- [Amazon Cognito](identity-providers/amazon-cognito.md)
- [Oracle IDCS](identity-providers/index.md#oracle-identity-cloud-service-idcs)

### 🎨 Customize & Extend (Site Developers)

You're a developer extending the plugin for custom requirements.

**Start here:**
- **[Hooks & Filters Reference](extend/hooks.md)** - All 24 hooks with working examples
- **[Code Examples by Use Case](extend/code-examples.md)** - Copy-paste code recipes

**Common customizations:**
- Control who can log in (domain restrictions, role-based access)
- Sync user data with external systems (CRM, HR, analytics)
- Custom role mapping from IDP claims
- Enhanced logging and audit trails
- Session management and security controls

**Other resources:**
- **[Shortcodes](extend/shortcodes.md)** - Display user information and login buttons
- **[FAQ](faq.md)** - Frequently asked questions

---

## Installation

### WordPress.org Plugin Repository

1. Go to "Plugins" in your WordPress dashboard.
2. Click on "Add New".
3. Search for the plugin using "OpenID Connect Generic Client".
4. Click the "Install Now" button.
5. "Activate" the plugin.

### Manual

1. Download the plugin from [WordPress.org](https://wordpress.org/plugins/daggerhart-openid-connect-generic/)
1. Upload to the `/wp-content/plugins/` directory
1. Activate the plugin
1. Visit Settings > OpenID Connect Client and configure to meet your needs

### Installing with Composer

- **WPackagist:** `composer require wpackagist-plugin/daggerhart-openid-connect-generic` installs the WordPress.org package.
- **Packagist:** `composer require daggerhart/openid-connect-generic` installs the plugin's dependencies in your project's `vendor/` folder, so your site must load the project's `vendor/autoload.php` (Bedrock does). Supported from 3.12.0.

### Installing from Source

The GitHub repository and its "Download ZIP" button contain the source code, without the `vendor/` folder the plugin needs. Activating that copy fails with a fatal error about `vendor/autoload.php`.

To run the plugin from source, install its dependencies with [Composer](https://getcomposer.org/) in the plugin folder before activating it:

```bash
cd wp-content/plugins/openid-connect-generic
composer install --no-dev
```
