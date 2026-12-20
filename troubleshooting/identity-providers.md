---
title: Identity Provider Issues
parent: Troubleshooting
nav_order: 8
---

# Identity Provider Issues

Problems specific to one identity provider. For setup, see [Identity Providers](../identity-providers/index.md).

## Microsoft Entra ID (formerly Azure AD) Issues

**Problem: "Invalid audience" error**
- **Solution:** Ensure Client ID matches Application (client) ID in Azure exactly

**Problem: Groups not available in claims**
- **Solution:** Configure optional claims in the Entra ID app registration's manifest

---

## Google Workspace Issues

**Problem: Email not returned in userinfo**
- **Solution:** Ensure `email` scope is included and enabled in Google Cloud Console

**Problem: "Invalid redirect URI"**
- **Solution:** Add exact redirect URI (including `https://`) to Authorized redirect URIs in Google Cloud Console

---

## Keycloak Issues

**Problem: "Invalid issuer" error**
- **Solution:** Issuer must include realm name: `https://keycloak.example.com/realms/{realm-name}`

**Problem: Roles not mapping correctly**
- **Solution:** Use Keycloak's client scope mappers to include roles in ID token

---
