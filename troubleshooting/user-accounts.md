---
title: User Account Issues
parent: Troubleshooting
nav_order: 4
---

# User Creation Issues

## "User creation failed: Email already exists"

**Cause:** Email address is already used by another WordPress user.

**Solutions:**
1. **Enable Link Existing Users:**
   - Settings > OpenID Connect Client > Users
   - Check "Link Existing Users"

2. **Change identity method:**
   - Settings > OpenID Connect Client > Users > Identify with User Name
   - Check this to use username instead of email for matching

3. **Customize email formatting:**
   - Settings > OpenID Connect Client > Users > Email Formatting
   - **Use template to create unique emails**: `{sub}@company.local`

---

## "New users not being created"

**Cause:** User creation is disabled or blocked by filter.

**Solutions:**
1. **Enable user creation:**
   - Settings > OpenID Connect Client > Users
   - Check "Create user if does not exist"

2. **Check filters:**
   - Look for `openid-connect-generic-user-creation-test` filter in your theme/plugins
   - This filter can block user creation
   - Comment out or adjust filter logic

3. **Review PHP error logs:**
   - User creation may be failing due to PHP errors
   - Check WordPress debug.log
   - Enable `WP_DEBUG` to see errors

---

## "Users created with wrong role"

**Cause:** WordPress assigns Subscriber role by default.

**Solutions:**
1. **Use user creation hook:**
   ```php
   add_action('openid-connect-generic-user-create', function($user, $user_claim) {
       // Assign role based on IDP claim
       if (!empty($user_claim['role'])) {
           $user->set_role($user_claim['role']);
       }
   }, 10, 2);
   ```

2. **Use update user hook:**
   ```php
   add_action('openid-connect-generic-update-user-using-current-claim', function($user, $user_claim) {
       // Update role on every login
       if (!empty($user_claim['groups']) && in_array('admins', $user_claim['groups'])) {
           $user->set_role('administrator');
       }
   }, 10, 2);
   ```

3. **See code examples:**
   - [Hooks & Filters Reference](../extend/hooks.md)
   - [Code Examples by Use Case](../extend/code-examples.md)

---
