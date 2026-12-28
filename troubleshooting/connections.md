---
title: Connection Problems
parent: Troubleshooting
nav_order: 5
---

# SSL Certificate Problems

## "SSL certificate problem: unable to get local issuer certificate"

**Cause:** WordPress cannot verify IDP's SSL certificate.

**Solutions:**
1. **Fix SSL certificates (production):**
   - **Do not disable SSL verification in production**
   - Install proper SSL certificates on IDP
   - Or add IDP's CA certificate to server's trusted store

2. **Development only - Disable SSL Verify:**
   - Settings > OpenID Connect Client > Advanced > Disable SSL Verify
   - **Only works with:** `WP_DEBUG=true` and `WP_ENVIRONMENT_TYPE=local`
   - **Automatically disabled in production**

3. **Update CA certificates:**
   ```bash
   # Ubuntu/Debian
   sudo apt-get update
   sudo apt-get install ca-certificates
   sudo update-ca-certificates

   # CentOS/RHEL
   sudo yum update ca-certificates
   ```

---

## "Cannot connect to internal IDP (localhost, 192.168.x.x)"

**Cause:** SSRF protection blocks requests to internal/private networks.

**Solutions:**
1. **Enable Allow Internal IDP:**
   - Settings > OpenID Connect Client > Advanced > Allow Internal IDP
   - **Security warning:** Only enable for legitimate internal IDPs

2. **Use public URLs:**
   - If possible, use public URLs even for development
   - Use ngrok or similar tools to expose local IDP

---
