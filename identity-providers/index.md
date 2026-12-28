---
title: Identity Providers
nav_order: 3
has_children: true
---

# Identity Provider Configuration

Guidance for connecting the plugin to various identity providers.

**For WordPress Administrators:** This guide helps you understand the plugin's configuration needs and points you to IDP-specific setup guides.

**Related Documentation:**
- [Settings Reference](../configure/settings.md) - Complete plugin settings documentation
- [Quick Start](../index.md#quick-start) - Get started in 5 minutes
- [Troubleshooting Common Issues](../troubleshooting/index.md) - Fix configuration problems

---

## Understanding Scope

This documentation covers **plugin configuration** - how to configure the WordPress side of the authentication integration.

**What's covered here:**
- Common settings across all IDPs
- Which plugin settings you need to configure
- Where to find IDP information needed by the plugin
- Troubleshooting plugin-side issues

**What's NOT covered here:**
- How to create applications in your IDP admin console
- IDP-specific account setup and permissions
- Detailed IDP platform navigation

**For IDP-specific setup:** Consult your identity provider's official documentation for creating OAuth 2.0/OpenID Connect applications. Once you have your application created, return here to configure the plugin.

---

## General Configuration Process

### 1. Create Application in Your IDP

Every identity provider has a different admin interface, but the general process is:

1. **Log into your IDP admin console**
   - **Microsoft Entra ID**: Microsoft Entra admin center > App registrations
   - **Google Workspace**: Google Cloud Console > APIs & Services
   - **Keycloak**: Admin Console > Clients
   - **Okta**: Admin Dashboard > Applications
   - **Auth0**: Dashboard > Applications

2. **Create new OAuth 2.0 / OpenID Connect application**
   - **Application type**: "Web Application" or "Confidential Client"
   - **Name**: "WordPress" or your site name

3. **Configure redirect URI**
   - **Get from**: **Settings > OpenID Connect Client**, on the **URLs** tab
   - **Usually**: `https://example.com/wp-admin/admin-ajax.php?action=openid-connect-authorize`
   - **Or with Alternate Redirect URI**: `https://example.com/openid-connect-authorize`

4. **Get credentials and endpoints**
   - Client ID
   - Client Secret
   - Authorization Endpoint
   - Token Endpoint
   - Userinfo Endpoint
   - JWKS URI (recommended)
   - Logout Endpoint (optional)

### 2. Configure WordPress Plugin

1. **Navigate to:** WordPress Admin > Settings > OpenID Connect Client

2. **Enter Client Settings:**
   - **Client ID** - From your IDP application
   - **Client Secret** - From your IDP application (keep this secret!)
   - **OpenID Scope** - Usually: `openid email profile`
   - **Login Endpoint URL** - Authorization endpoint from IDP
   - **Userinfo Endpoint URL** - Userinfo endpoint from IDP
   - **Token Validation Endpoint URL** - Token endpoint from IDP
   - **JWKS URI** - JWKS endpoint from IDP (recommended for security)
   - **Issuer** - Usually auto-detected, configure only if needed

3. **Choose Login Type:**
   - **Button** - Adds "Login with OpenID Connect" button to `wp-login.php`
   - **Auto Login (SSO)** - Automatically redirects all users to IDP

4. **Configure User Settings:**
   - **Link Existing Users** - Match IDP accounts to existing WordPress users
   - **Create user if does not exist** - Auto-create new WordPress users on first login

5. **Save and Test**

---

## Finding IDP Configuration Information

### OpenID Connect Discovery Document

Most IDPs provide a discovery document that lists all endpoints:

**Discovery URL Pattern:**
```
https://your-idp-domain/.well-known/openid-configuration
```

**Examples:**
```
Microsoft Entra ID:
https://login.microsoftonline.com/{tenant-id}/v2.0/.well-known/openid-configuration

Google:
https://accounts.google.com/.well-known/openid-configuration

Keycloak:
https://keycloak.example.com/realms/{realm-name}/.well-known/openid-configuration

Okta:
https://{your-domain}.okta.com/.well-known/openid-configuration
```

**Discovery document includes:**
- `authorization_endpoint` → Login Endpoint URL
- `token_endpoint` → Token Validation Endpoint URL
- `userinfo_endpoint` → Userinfo Endpoint URL
- `jwks_uri` → JWKS URI
- `end_session_endpoint` → End Session Endpoint URL
- `issuer` → Issuer (if needed)

On the settings page's **Connection** tab, enter the discovery document's address and click **Load Configuration** to fill in these fields. Fields set by [constants](../configure/constants.md) are left alone, and the import says which; the import can be hidden with `OIDC_HIDE_DISCOVERY_IMPORT`.

---

## Common Settings Across All IDPs

### Required Settings

These settings are required for all IDPs:

1. **Client ID** - Unique identifier for your WordPress application
2. **Client Secret** - Secret key (not required for public clients using PKCE)
3. **OpenID Scope** - Minimum: `openid email profile`
4. **Login Endpoint URL** - Where users authenticate
5. **Token Validation Endpoint URL** - Where authorization codes are exchanged for tokens
6. **Userinfo Endpoint URL** - Where user profile information is retrieved

### Recommended Settings

These settings are optional but recommended:

1. **JWKS URI** - For JWT signature verification (highly recommended for security)
2. **Issuer** - For strict issuer validation (usually auto-detected)
3. **End Session Endpoint URL** - For single sign-out functionality

### Common Scopes

- `openid` - **Required** for OpenID Connect
- `email` - User's email address
- `profile` - User's profile information (name, username)
- `offline_access` - Enables refresh tokens (for long-lived sessions)
- `groups` - User's group memberships (IDP-specific)

**Example scope configuration:**
```
openid email profile offline_access
```

---

## Identity Provider Guides

The following guides provide IDP-specific configuration examples contributed by the community:

### Microsoft Entra ID (formerly Azure AD)

Microsoft's cloud-based identity provider, part of Microsoft 365 and Azure.

**[View Microsoft Entra ID Configuration Guide →](microsoft-entra-id.md)**

**Key notes:**
- Supports both v1.0 and v2.0 endpoints (v2.0 recommended)
- Tenant ID required in endpoint URLs
- Group claims available for role mapping

---

### Google Workspace

Google's cloud identity provider for Workspace customers.

**Reference:**
* [Configuring Google Workspace as an identity provider](https://docs.openshift.com/acs/3.66/operating/manage-user-access/configure-google-workspace-identity.html) (Red Hat documentation)
* [Signing in users with OIDC](https://cloud.google.com/identity-platform/docs/web/oidc) (Google Cloud documentation)
**Key notes:**
- Requires Google Cloud Console project
- Simple configuration with well-documented endpoints
- `email` scope required for email access

---

### Keycloak

Open-source identity and access management solution.

**[View Keycloak Configuration Guide →](keycloak.md)**

**Key notes:**
- Self-hosted or cloud options
- Realm name required in endpoint URLs
- Highly customizable with roles and groups

---

### Amazon Cognito

AWS's managed authentication service.

**[View Amazon Cognito Configuration Guide →](amazon-cognito.md)**

**Key notes:**
- AWS-native identity provider
- User pools for authentication
- Integration with other AWS services

---

### ZITADEL

Open-source identity platform, available as ZITADEL Cloud or self-hosted.

**[View ZITADEL Configuration Guide →](zitadel.md)**

**Key notes:**
- Organization scope selects the tenant in multi-tenant setups
- Set the application's Authentication Method to Post
- Post Logout URIs must include the WordPress logout address

---

### Oracle Identity Cloud Service (IDCS)

Oracle's cloud-based identity management platform.

**Reference:**
* [Oracle Identity Cloud Service](https://docs.oracle.com/en/cloud/paas/identity-cloud/index.html) (Oracle documentation)
* [Oracle Identity Cloud Service samples](https://docs.oracle.com/en/cloud/paas/identity-cloud/sample.html)
* [Querying user info](https://docs.oracle.com/en/cloud/paas/identity-cloud/rest-api/queryinguseinfo.html) (Oracle REST API)
* [OpenID Connect authorization code flow](https://docs.oracle.com/en/cloud/paas/identity-cloud/rest-api/openidconnectauthcode.html) (Oracle REST API)
**Key notes:**
- Enterprise identity management
- Part of Oracle Cloud Infrastructure

---

## IDP-Specific Troubleshooting

Problems specific to one identity provider are collected on [Identity Provider Issues](../troubleshooting/identity-providers.md).

## Advanced Configuration

### Custom Claims and Role Mapping

Map IDP claims to WordPress roles using the `openid-connect-generic-update-user-using-current-claim` action:

```php
add_action('openid-connect-generic-update-user-using-current-claim', function($user, $user_claim) {
    // Map IDP groups to WordPress roles
    if (!empty($user_claim['groups'])) {
        if (in_array('admins', $user_claim['groups'])) {
            $user->set_role('administrator');
        } elseif (in_array('editors', $user_claim['groups'])) {
            $user->set_role('editor');
        } else {
            $user->set_role('subscriber');
        }
    }
}, 10, 2);
```

See [Entra ID Role Mapping guide](../extend/entra-id-role-mapping.md) for detailed example.

---

### Multiple IDPs

The plugin supports one IDP at a time. For multiple IDPs:

1. **Use IDP-side federation:** Configure your primary IDP to federate with others
2. **Use multiple plugins:** Install separate authentication plugins for each IDP
3. **Custom solution:** Build custom authentication logic using WordPress hooks

---

### Environment-Specific Configuration

Use different settings for dev/staging/production:

```php
// wp-config.php
if (wp_get_environment_type() === 'production') {
    define('OIDC_CLIENT_ID', 'prod-client-id');
    define('OIDC_ENDPOINT_LOGIN_URL', 'https://login.production.com/oauth2/authorize');
} else {
    define('OIDC_CLIENT_ID', 'dev-client-id');
    define('OIDC_ENDPOINT_LOGIN_URL', 'https://login.dev.com/oauth2/authorize');
}
```

See [Environment Variables & Constants](../configure/constants.md) for details.

---

## Testing Your Configuration

### Checklist

Before going live, verify:

- [ ] Login button appears (if using button mode) or auto-redirect works (if using SSO)
- [ ] Clicking login redirects to IDP correctly
- [ ] Can authenticate with IDP successfully
- [ ] Redirected back to WordPress after authentication
- [ ] New users are created (if enabled)
- [ ] Existing users are linked (if enabled)
- [ ] User profile data populated correctly (name, email)
- [ ] Logout works correctly
- [ ] No errors in WordPress debug log
- [ ] No errors in plugin logs (Settings > OpenID Connect Client > Logs)

### Test Accounts

Create test accounts in your IDP for:
- New user (doesn't exist in WordPress)
- Existing user (already exists in WordPress)
- Admin user (to verify role mapping)

---

## Security Best Practices

### Production Recommendations

1. **Configure JWKS URI** - Enable JWT signature verification
2. **Set explicit Issuer** - Validate token issuer strictly
3. **Use environment constants** - Keep Client Secret out of database
4. **Limit scope** - Only request claims you need
5. **Enable logging temporarily** - Only when troubleshooting

### Network Security

1. **Whitelist IP ranges** - If IDP supports IP restrictions
2. **Use private networks** - For internal IDPs, avoid public internet exposure
3. **Configure firewalls** - Ensure WordPress can reach IDP endpoints

---

## Related Documentation

- **[Settings Reference](../configure/settings.md)** - Complete plugin settings documentation
- **[Environment Variables & Constants](../configure/constants.md)** - Lock settings via code
- **[Troubleshooting Common Issues](../troubleshooting/index.md)** - Fix configuration problems
- **[Hooks & Filters Reference](../extend/hooks.md)** - Extend plugin behavior
- **[Quick Start](../index.md#quick-start)** - 5-minute setup guide
