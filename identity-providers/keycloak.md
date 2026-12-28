---
title: Keycloak
parent: Identity Providers
nav_order: 1
---

# Keycloak

**IDP Reference Resources**

* [Keycloak Server Administration Guide - Creating an OpenID Connect Client](https://www.keycloak.org/docs/latest/server_admin/index.html#assembly-managing-clients_server_administration_guide)
* [Keycloak Server Administration OpenID Connect Clients Guide](https://www.keycloak.org/docs/latest/server_admin/index.html#_oidc_clients)
* [Keycloak: Securing applications with OpenID Connect](https://www.keycloak.org/securing-apps/oidc-layers)
* [Apache APISIX Keycloak OpenID Connect Client Creation](https://apisix.apache.org/blog/2021/12/10/integrate-keycloak-auth-in-apisix/)

## Overview

The settings outline in this guide are a starting point reference of a known working Keycloak OpenID Connect Client configuration for the plugin. As with all Identity Providers many other configuration options within the platform could effect how these settings work. This setup was performed using the Keycloak on Docker setup with a basic setup and creating a new realm, not using the default `Master` realm.

## Keycloak OpenID Connect Client Configuration

### A. Create the OpenID Connect Client

1. The first step is to login to the Keycloak Administration Console and switch to the realm you will use for authentication. After logging in navigate to "Clients", and click "Create".<br>![Realm Configured Clients List](/assets/images/0_create_client.png)
2. Next enter in a "Client ID", this must be a unique ID with no spaces, that will identify the WordPress site that will be authenticating to the Keycloak server. As well as the "Root URL".<br>![Add Client Screen](/assets/images/1_create_client.png)

### B. Configure the OpenID Connect Client

1. Configure the client per the screenshot. The key items to be set are: "Access Type" set to "confidential", "Standard Flow Enabled" set to "On", "Direct Access Grants Enabled" set to "Off".<br>![Client Configuration Settings Screen Top Section](/assets/images/2_configure_client.png)
2. The additional items to not are the setup of "Root URL", "Valid Redirect URIs", "Base URL", "Admin URL", and "Backchannel Logout Session Required" should be "Off".<br>![Client Configuration Settings Screen Bottom Section](/assets/images/3_configure_client.png)
3. The OpenID Connect Compatibility Modes should be setup to allow Refresh Tokens.<br>![OpenID Connect Compatibility Modes Section](/assets/images/4_configure_client.png)

### C. Setup Client Scopes

Setup the Assigned Default and Assigned Optional Scopes with a minimum of Assigned Scopes being `email` and `profile`, others can be included as needed.

![Client Scopes Configuration](/assets/images/5_configure_client_scopes.png)

## Configure the Plugin

When setting up the plugin on the WordPress site most of the key client configuration can be found from the Keycloak Realm OpenID Connect configuration endpoint.

> Example: `https://<keycloak-domain>/auth/realms/<realm-id>/.well-known/openid-configuration`

This will provide all of the endpoints needed for configuring the plugin, as well as the supported claims that are the attributes to be used for matching & creating user accounts.

1. Copy the Client Secret from the "Credentials" tab within Keycloak for the configured client. The "Client ID" is what was initial created and listed on the "Settings" tab and the "Client Secret Key" is the "Secret" on the "Credentials" tab.
![Client Credentials](/assets/images/6_client_credentials.png)
2. Enter the "Client ID" & "Client Secret Key" into the plugin settings screen.
3. Enter in the "OpenID Scopes" with the recommended list of `email profile openid offline_access`.
4. Enter in all of the endpoints as found when viewing the client configuration endpoint URL.
5. "Username Key" works when using `email`.
6. "Nickname Key" can be configured with `preferred_username`, `name`, or `sub` as they are generally all valid claims. You can confirm these in the client configuration endpoint.
7. "Email Formatting" should work as `{email}`.
8. "Display Name Formatting" should work as `{given_name} {family_name}` but confirm these claims exist int eh client configuration endpoint.
9. "Enable Refresh Token" should be checked.

With this setup you should now be able to login with your Keycloak server as the IDP and logout of WordPress & Keycloak resulting with being taken back to the WordPress login screen.

## Logout Redirect

When the plugin's "End Session Endpoint URL" is set, logging out of WordPress also ends the Keycloak session and then sends the user back to the WordPress login screen. Keycloak only redirects back to addresses listed in the client's **Valid post logout redirect URIs** setting (in the client's "Login settings"), which newer versions of Keycloak require separately from "Valid Redirect URIs".

Add your site there, for example:

```
https://example.com/*
```

If it's missing, logging out ends on a Keycloak error page with `invalid_redirect_uri`, naming the `wp-login.php?loggedout=true` address the plugin sent.

## Back-Channel Logout

With [Back-Channel Logout](../configure/settings.md#back-channel-logout), Keycloak can end a user's WordPress sessions, for example when the user logs out of another application or an administrator signs them out. Since 3.13.0.

1. In the plugin's settings, tick **Back-Channel Logout** (Users tab), and copy the **Back-Channel Logout URL** from the URLs tab. It looks like `https://example.com/wp-admin/admin-ajax.php?action=openid-connect-backchannel-logout`.
2. In Keycloak, open the client, and under **Logout settings**:
   - Set **Backchannel logout URL** to that address.
   - Turn on **Backchannel logout session required**, so each logout token names the session (`sid`) to end.
3. Save.

**What Keycloak sends:**

- When a user logs out, or an administrator uses **Sign out** on the user, Keycloak sends one logout token naming one session (`sid`), and the plugin ends the matching WordPress session. A user's other WordPress sessions stay logged in.
- The realm's **Sign out all active sessions** doesn't send logout tokens, so it doesn't log anyone out of WordPress.

Failed logout requests are logged as `backchannel-logout-failed` when [logging](../troubleshooting/index.md#turning-on-logging) is on.

## Related Documentation

- [Identity Provider Configuration](index.md)
- [Settings Reference](../configure/settings.md)
- [Keycloak issues](../troubleshooting/identity-providers.md#keycloak-issues)
- [Troubleshooting Common Issues](../troubleshooting/index.md)
