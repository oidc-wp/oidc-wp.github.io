---
title: Code Examples by Use Case
parent: "Customize & Extend"
nav_order: 2
---

# Code Examples by Use Case

Practical, copy-paste-ready code snippets for common OpenID Connect customization scenarios.

**For Site Developers:** These examples show OIDC-specific customizations using the plugin's hooks and filters.

---

## User Management

### Role Mapping from IDP Groups

Map IDP groups to WordPress roles automatically on every login.

```php
/**
 * Update user role based on IDP groups claim
 */
add_action(
	'openid-connect-generic-update-user-using-current-claim',
	function ( $user, $user_claim ) {
		// Get groups from IDP claim.
		$user_groups = isset( $user_claim['groups'] ) && is_array( $user_claim['groups'] ) ?
		$user_claim['groups'] :
		array();

		// Define your group-to-role mapping.
		$role_mapping = array(
			'administrator' => array( 'wordpress-admins', 'it-admins' ),
			'editor'        => array( 'content-editors', 'marketing' ),
			'author'        => array( 'content-authors' ),
			'contributor'   => array( 'guest-authors' ),
		);

		$assigned_role = 'subscriber'; // Default fallback

		// Find matching role (highest permission wins).
		foreach ( $role_mapping as $role => $groups ) {
			if ( array_intersect( $user_groups, $groups ) ) {
				$assigned_role = $role;
				break;
			}
		}

		// Update role if changed.
		$current_role = ! empty( $user->roles ) ? $user->roles[0] : 'subscriber';

		if ( $current_role !== $assigned_role ) {
			$user->set_role( $assigned_role );
		}
	},
	10,
	2
);
```

**See Also:** [Entra ID Role Mapping guide](entra-id-role-mapping.md) for a detailed Entra ID example.

---

### Block Users from Specific Domains

Prevent users from certain email domains from logging in or creating accounts.

```php
/**
 * Block login from blacklisted domains
 */
add_filter(
	'openid-connect-generic-user-login-test',
	function ( $result, $user_claim ) {
		$blocked_domains = array(
			'competitor.example',
			'spam.example',
			'temporary-email.example',
		);

		if ( isset( $user_claim['email'] ) ) {
			$email_parts = explode( '@', $user_claim['email'] );
			$domain      = isset( $email_parts[1] ) ? strtolower( $email_parts[1] ) : '';

			if ( in_array( $domain, $blocked_domains, true ) ) {
				error_log( "Login blocked for domain: {$domain}" );
				return false;
			}
		}

		return $result;
	},
	10,
	2
);

/**
 * Block account creation from blacklisted domains
 */
add_filter(
	'openid-connect-generic-user-creation-test',
	function ( $result, $user_claim ) {
		$blocked_domains = array(
			'competitor.example',
			'spam.example',
			'temporary-email.example',
		);

		if ( isset( $user_claim['email'] ) ) {
			$email_parts = explode( '@', $user_claim['email'] );
			$domain      = isset( $email_parts[1] ) ? strtolower( $email_parts[1] ) : '';

			if ( in_array( $domain, $blocked_domains, true ) ) {
				error_log( "Account creation blocked for domain: {$domain}" );
				return false;
			}
		}

		return $result;
	},
	10,
	2
);
```

---

## Security & Access Control

### Skip the Two Factor Plugin's Prompt for OpenID Connect Logins

If your IDP already asks for multi-factor authentication (MFA), skip the second prompt from the [Two Factor](https://wordpress.org/plugins/two-factor/) plugin. Password logins still get it. Requires Two Factor 0.17.0 or later.

```php
/**
 * Skip the Two Factor prompt for the user logging in with OpenID Connect
 */
add_action(
	'openid-connect-generic-update-user-using-current-claim',
	function ( $oidc_user ) {
		// Added only during an OpenID Connect login, so password logins aren't affected.
		add_filter(
			'two_factor_is_required_for_user',
			function ( $required, $user ) use ( $oidc_user ) {
				return $user->ID === $oidc_user->ID ? false : $required;
			},
			10,
			2
		);
	}
);
```

{: .warning-title }
> Security Implications
>
> - Only use this if your IDP requires MFA for everyone who can log in to the site. Otherwise, users without MFA at the IDP log in with one factor.

**See Also:** with Login Type set to Auto Login, password logins need the plugin's code form left alone: [`openid-connect-generic-auto-login-skip-actions`](hooks.md#openid-connect-generic-auto-login-skip-actions), Example 2.

---

### Prevent Concurrent Sessions

Allow only one active session per user at a time.

```php
/**
 * Destroy other sessions when user logs in
 */
add_action(
	'openid-connect-generic-user-logged-in',
	function ( $user ) {
		// Get all sessions for this user.
		$sessions = WP_Session_Tokens::get_instance( $user->ID );

		// Destroy all existing sessions.
		$sessions->destroy_all();

		// Current session will be created after this hook.
		error_log( "All previous sessions destroyed for user {$user->ID}" );
	}
);
```

---

## Integration & Customization

### Custom Session Duration by Role

Different session lengths for different user roles.

```php
add_filter(
	'openid-connect-generic-remember-me',
	function ( $remember_me, $user, $token_response, $id_token_claim, $user_claim, $subject_identity ) {
		// Role-based session duration.
		$role_sessions = array(
			'administrator' => true,   // 14 days
			'editor'        => true,   // 14 days
			'author'        => false,  // 2 days
			'contributor'   => false,  // 2 days
			'subscriber'    => false,  // 2 days
		);

		// Check user's role.
		foreach ( $user->roles as $role ) {
			if ( isset( $role_sessions[ $role ] ) ) {
				return $role_sessions[ $role ];
			}
		}

		return false; // Default: 2 days
	},
	10,
	6
);
```

---

## Getting Help

**Need more examples?**
- [Hooks & Filters Reference](hooks.md) - Complete hook documentation
- [Report Issue on GitHub](https://github.com/oidc-wp/openid-connect-generic/issues)
- Check [FAQ](../faq.md) for common questions
