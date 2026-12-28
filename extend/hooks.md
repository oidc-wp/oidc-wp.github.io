---
title: "Hooks & Filters Reference"
parent: "Customize & Extend"
nav_order: 1
---

# Hooks and Filters Reference

Complete reference for all hooks (filters and actions) provided by the plugin.

**For Site Developers:** This guide shows you how to extend and customize the plugin's authentication behavior using WordPress hooks.

---

## About WordPress Hooks

**Filters** modify data and must return a value:
```php
add_filter(
	'hook-name',
	function ( $value ) {
		// Modify $value.
		return $value;
	}
);
```

**Actions** trigger events and don't return values:
```php
add_action(
	'hook-name',
	function ( $data ) {
		// React to event.
	}
);
```

Learn more: [WordPress Plugin API](https://developer.wordpress.org/plugins/hooks/)

---

## User Management Hooks

### `openid-connect-generic-user-login-test`

**Type:** Filter
**Purpose:** Control whether a user is allowed to log into WordPress.

**Parameters:**
- `$result` (bool) - Default: `true` (allow login)
- `$user_claim` (array) - User information from IDP

**Use Cases:**
- Domain whitelisting/blacklisting
- Time-based access control
- Department or role-based restrictions
- LDAP group checks
- External approval system integration

**Example 1: Block Specific Users**
```php
add_filter(
	'openid-connect-generic-user-login-test',
	function ( $result, $user_claim ) {
		// Block specific email addresses.
		$blocked_emails = array( 'terry@example.com', 'spam@example.com' );

		if ( isset( $user_claim['email'] ) && in_array( $user_claim['email'], $blocked_emails, true ) ) {
			return false;
		}

		return $result;
	},
	10,
	2
);
```

**Example 2: Domain Whitelist**
```php
add_filter(
	'openid-connect-generic-user-login-test',
	function ( $result, $user_claim ) {
		// Only allow users from specific domains.
		$allowed_domains = array( 'company.com', 'subsidiary.com' );

		if ( isset( $user_claim['email'] ) ) {
			$email_parts = explode( '@', $user_claim['email'] );
			$domain      = isset( $email_parts[1] ) ? $email_parts[1] : '';

			if ( ! in_array( $domain, $allowed_domains, true ) ) {
				return false;
			}
		}

		return $result;
	},
	10,
	2
);
```

**Notes:**
- Returning `false` blocks login with a generic error message
- User will see "Login failed" but not the specific reason
- For custom error messages, use a custom redirect with URL parameters
- This hook runs after successful IDP authentication but before WordPress login

---

### `openid-connect-generic-user-creation-test`

**Type:** Filter
**Purpose:** Control whether a new WordPress user account should be created for an IDP user.

**Parameters:**
- `$result` (bool) - Default: `true` (allow creation)
- `$user_claim` (array) - User information from IDP

**Use Cases:**
- Prevent auto-registration from external domains
- Require pre-approval before account creation
- Integration with HR systems for employee verification
- Beta/invite-only access control

**Example 1: Block External Domains**
```php
add_filter(
	'openid-connect-generic-user-creation-test',
	function ( $result, $user_claim ) {
		// Don't allow anyone from example.com to create an account.
		if ( isset( $user_claim['email'] ) ) {
			$email_parts = explode( '@', $user_claim['email'] );
			$domain      = isset( $email_parts[1] ) ? $email_parts[1] : '';

			if ( $domain === 'example.com' ) {
				return false;
			}
		}

		return $result;
	},
	10,
	2
);
```

**Example 2: Require Specific IDP Group**
```php
add_filter(
	'openid-connect-generic-user-creation-test',
	function ( $result, $user_claim ) {
		// Only create accounts for users in "approved_users" group.
		if ( isset( $user_claim['groups'] ) && is_array( $user_claim['groups'] ) ) {
			if ( in_array( 'approved_users', $user_claim['groups'], true ) ) {
				return true;
			}
		}

		// User not in approved group.
		return false;
	},
	10,
	2
);
```

**Notes:**
- This only runs when "Create user if does not exist" setting is enabled
- Returning `false` prevents account creation and shows an error
- User can authenticate with IDP but cannot access WordPress
- Use in combination with `openid-connect-generic-user-login-test` for complete control

---

### `openid-connect-generic-user-create`

**Type:** Action
**Purpose:** React to a new WordPress user being created via OpenID Connect.

**Parameters:**
- `$user` (`WP_User`) - The newly created user object
- `$user_claim` (array) - User information from IDP

**Use Cases:**
- Send welcome emails
- Assign custom metadata
- Create related records in other systems
- Log user creation events
- Initialize user preferences

**Example 1: Send Welcome Email**
```php
add_action(
	'openid-connect-generic-user-create',
	function ( $user, $user_claim ) {
		// Send welcome email to new user.
		$to       = $user->user_email;
		$subject  = 'Welcome to ' . get_bloginfo( 'name' );
		$message  = "Hi {$user->first_name},\n\n";
		$message .= "Your account has been created.\n\n";
		$message .= "Username: {$user->user_login}\n";
		$message .= 'Site: ' . home_url() . "\n\n";
		$message .= 'Thanks!';

		wp_mail( $to, $subject, $message );
	},
	10,
	2
);
```

**Example 2: Assign Custom Metadata**
```php
add_action(
	'openid-connect-generic-user-create',
	function ( $user, $user_claim ) {
		// Store additional IDP data as user meta.
		if ( isset( $user_claim['department'] ) ) {
			update_user_meta( $user->ID, 'department', sanitize_text_field( $user_claim['department'] ) );
		}

		if ( isset( $user_claim['employee_id'] ) ) {
			update_user_meta( $user->ID, 'employee_id', sanitize_text_field( $user_claim['employee_id'] ) );
		}

		if ( isset( $user_claim['phone_number'] ) ) {
			update_user_meta( $user->ID, 'phone', sanitize_text_field( $user_claim['phone_number'] ) );
		}

		// Track account creation date.
		update_user_meta( $user->ID, 'oidc_account_created', current_time( 'mysql' ) );
	},
	10,
	2
);
```

**Notes:**
- Runs immediately after user is created in WordPress database
- User is not yet logged in at this point
- Perfect for one-time initialization tasks
- For recurring tasks on every login, use `openid-connect-generic-user-update`

---

### `openid-connect-generic-user-update`

**Type:** Action
**Purpose:** React to an existing user logging in via OpenID Connect.

**Parameters:**
- `$uid` (int) - The WordPress user ID

**Use Cases:**
- Track login count
- Update last login timestamp
- Log login events
- Sync with external systems
- Trigger notifications

**Example 1: Track Login Count**
```php
add_action(
	'openid-connect-generic-user-update',
	function ( $uid ) {
		// Increment login counter.
		$login_count = (int) get_user_meta( $uid, 'login_count', true );
		$login_count++;
		update_user_meta( $uid, 'login_count', $login_count );

		// Update last login timestamp.
		update_user_meta( $uid, 'last_login', current_time( 'mysql' ) );
	}
);
```

**Notes:**
- Runs for existing users only (not new users)
- Runs before `openid-connect-generic-update-user-using-current-claim`
- Does not provide access to IDP claims - use `update-user-using-current-claim` for that

---

### `openid-connect-generic-update-user-using-current-claim`

**Type:** Action
**Purpose:** Update an existing user's data using current IDP claims on every login.

**Parameters:**
- `$user` (`WP_User`) - The WordPress user object
- `$user_claim` (array) - Current user information from IDP

**Use Cases:**
- Role synchronization from IDP groups
- Update user metadata from IDP claims
- Sync profile information
- Enforce IDP-based access control

**Example 1: Role Synchronization**
```php
add_action(
	'openid-connect-generic-update-user-using-current-claim',
	function ( $user, $user_claim ) {
		// Update WordPress role based on IDP groups on every login.
		if ( ! empty( $user_claim['groups'] ) ) {
			if ( in_array( 'wordpress-admins', $user_claim['groups'], true ) ) {
				$user->set_role( 'administrator' );
			} elseif ( in_array( 'wordpress-editors', $user_claim['groups'], true ) ) {
				$user->set_role( 'editor' );
			} else {
				$user->set_role( 'subscriber' );
			}
		}
	},
	10,
	2
);
```

**Example 2: Sync Profile Data**
```php
add_action(
	'openid-connect-generic-update-user-using-current-claim',
	function ( $user, $user_claim ) {
		// Update user profile with latest IDP data.
		$update_data = array( 'ID' => $user->ID );

		if ( ! empty( $user_claim['given_name'] ) ) {
			$update_data['first_name'] = sanitize_text_field( $user_claim['given_name'] );
		}

		if ( ! empty( $user_claim['family_name'] ) ) {
			$update_data['last_name'] = sanitize_text_field( $user_claim['family_name'] );
		}

		if ( count( $update_data ) > 1 ) {
			wp_update_user( $update_data );
		}

		// Update user meta.
		if ( ! empty( $user_claim['department'] ) ) {
			update_user_meta( $user->ID, 'department', sanitize_text_field( $user_claim['department'] ) );
		}

		if ( ! empty( $user_claim['job_title'] ) ) {
			update_user_meta( $user->ID, 'job_title', sanitize_text_field( $user_claim['job_title'] ) );
		}
	},
	10,
	2
);
```

**Notes:**
- Runs on every login for existing users
- Perfect for keeping WordPress data synchronized with IDP
- Runs after `openid-connect-generic-user-update`
- Has access to both user object and current IDP claims

---

### `openid-connect-generic-alter-user-data`

**Type:** Filter
**Purpose:** Modify user data immediately before a new WordPress user is created.

**Parameters:**
- `$user_data` (array) - User data to be passed to `wp_insert_user()`
- `$user_claim` (array) - User information from IDP

**Use Cases:**
- Transform email addresses
- Generate custom usernames
- Set default role based on IDP claims
- Populate additional user fields

**Example 1: Custom Email Domain**
```php
add_filter(
	'openid-connect-generic-alter-user-data',
	function ( $user_data, $user_claim ) {
		// Replace real email with internal domain.
		if ( ! empty( $user_data['user_email'] ) ) {
			$email_parts = explode( '@', $user_data['user_email'] );
			if ( isset( $email_parts[0] ) ) {
				$user_data['user_email'] = $email_parts[0] . '@internal.company.com';
			}
		}

		return $user_data;
	},
	10,
	2
);
```

**Example 2: Custom Username Generation**
```php
add_filter(
	'openid-connect-generic-alter-user-data',
	function ( $user_data, $user_claim ) {
		// Generate username from employee ID instead of email.
		if ( ! empty( $user_claim['employee_id'] ) ) {
			$user_data['user_login'] = 'emp_' . sanitize_user( $user_claim['employee_id'] );
		}

		return $user_data;
	},
	10,
	2
);
```

**Notes:**
- Only affects new user creation, not existing user updates
- Runs immediately before `wp_insert_user()` is called
- Follows `wp_insert_user()` data structure
- **Available fields**: `user_login`, `user_email`, `user_pass`, `first_name`, `last_name`, `display_name`, `role`, etc.

---

### `openid-connect-generic-alter-user-claim`

**Type:** Filter
**Purpose:** Change the user claim before a new user is created from it.

**Parameters:**
- `$user_claim` (array) - The user claim from the IDP

**Return:** The user claim.

**Use Cases:**
- Clean up claim values before they become the new user's username, email, nickname and display name
- Fill in a claim the IDP doesn't send

**Example: Use the Email's Local Part When There's No Username**
```php
add_filter(
	'openid-connect-generic-alter-user-claim',
	function ( $user_claim ) {
		if ( empty( $user_claim['preferred_username'] ) && ! empty( $user_claim['email'] ) ) {
			$user_claim['preferred_username'] = strstr( $user_claim['email'], '@', true );
		}
		return $user_claim;
	}
);
```

**Notes:**
- Only runs when a new user is created, not on later logins.
- To change the user's data itself, use [`openid-connect-generic-alter-user-data`](#openid-connect-generic-alter-user-data).

**Related Hooks:** [`openid-connect-generic-alter-user-data`](#openid-connect-generic-alter-user-data), [`openid-connect-generic-user-creation-test`](#openid-connect-generic-user-creation-test)

---

### `openid-connect-generic-user-logged-in`

**Type:** Action
**Purpose:** Final event when a user successfully logs in via OpenID Connect.

**Parameters:**
- `$user` (`WP_User`) - The WordPress user object

**Use Cases:**
- Final login notifications
- Redirect logic
- Session initialization
- Post-login cleanup

**Example 1: Admin Login Alert**
```php
add_action(
	'openid-connect-generic-user-logged-in',
	function ( $user ) {
		// Send alert when admin logs in.
		if ( in_array( 'administrator', $user->roles, true ) ) {
			$to      = get_option( 'admin_email' );
			$subject = 'Admin Login Alert';
			$message = "Admin user {$user->user_login} logged in via OpenID Connect at " . current_time( 'mysql' );

			wp_mail( $to, $subject, $message );
		}
	}
);
```

**Notes:**
- This is the last hook that fires during login
- Fires for both new and existing users
- User is logged in at this point
- Perfect for final redirect logic or post-login initialization

---

### `openid-connect-generic-backchannel-logout`

**Type:** Action
**Purpose:** React after a [back-channel logout](../configure/settings.md#back-channel-logout) has ended a user's WordPress sessions.

**Parameters:**
- `$user` (`WP_User`) - The user who was logged out
- `$claims` (array) - The logout token's claims, such as `sub`, `sid` and `iss`

**Use Cases:**
- Clear data your site keeps for a user's session
- Record logouts that came from the IDP

**Example: Clear a User's Cached Data**
```php
add_action(
	'openid-connect-generic-backchannel-logout',
	function ( $user, $claims ) {
		delete_user_meta( $user->ID, 'my_plugin_dashboard_cache' );
	},
	10,
	2
);
```

**Notes:**
- Since 3.13.0
- Only fires when [Back-Channel Logout](../configure/settings.md#back-channel-logout) is on and the logout token is valid.
- Doesn't fire for a user who isn't on the site, or a `sid` that matches no session.

---

## Security & Authentication Hooks

### `openid-connect-generic-private-site-allowed-public`

**Type:** Filter
**Purpose:** Keep chosen requests public while [Enforce Privacy](../configure/settings.md#enforce-privacy) is on, so visitors who aren't logged in aren't sent to log in.

**Parameters:**
- `$public` (bool) - Whether visitors who aren't logged in may see the request. Default `false`.

**Return:** `true` to keep the request public. Anything else keeps it private.

**Use Cases:**
- A contact or landing page anyone may see
- A kiosk or office network that sees the site without logging in

**Example 1: A Public Page**
```php
add_filter(
	'openid-connect-generic-private-site-allowed-public',
	function ( $public ) {
		return is_page( 'contact' ) ? true : $public;
	}
);
```

**Example 2: An Office Network**
```php
add_filter(
	'openid-connect-generic-private-site-allowed-public',
	function ( $public ) {
		$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
		return '203.0.113.10' === $ip ? true : $public;
	}
);
```

**Notes:**
- Since 3.13.0
- Runs on `template_redirect`, so conditional tags such as `is_page()` work.
- It only skips the redirect to the login page: comments, pingbacks and trackbacks stay closed, and feeds still show "Private site".
- Feeds, embeds (`/page/embed/`) and `robots.txt` are requests too, so a broad callback makes them public as well.
- Blocks or scripts on a public page that call the REST API also need [`openid-connect-generic-private-site-rest-allowed-public`](#openid-connect-generic-private-site-rest-allowed-public).
- Theme menus and widgets on a public page can show the titles of private content.

**Related Hooks:** [`openid-connect-generic-private-site-rest-allowed-public`](#openid-connect-generic-private-site-rest-allowed-public)

---

### `openid-connect-generic-private-site-rest-allowed-public`

**Type:** Filter
**Purpose:** Keep chosen REST API requests public while [Enforce Privacy](../configure/settings.md#enforce-privacy) is on.

**Parameters:**
- `$public` (bool) - Whether visitors who aren't logged in may make the request. Default `false`.
- `$request` (`WP_REST_Request`) - The request, with its route, method and parameters

**Return:** `true` to keep the request public. Anything else refuses it with a 401.

**Use Cases:**
- A form plugin whose submissions go through the REST API
- A webhook that another service calls

**Example: Keep Contact Form 7 Submissions Working**
```php
add_filter(
	'openid-connect-generic-private-site-rest-allowed-public',
	function ( $public, $request ) {
		return 0 === strpos( $request->get_route(), '/contact-form-7/v1/' ) ? true : $public;
	},
	10,
	2
);
```

**Notes:**
- Since 3.13.0
- Runs for each request in a batch and each embedded response. Preflight `OPTIONS` requests are always answered.
- WordPress counts a cookie login for a REST request only when it sends a nonce (`X-WP-Nonce`), so theme or plugin scripts without one are refused too.

**Related Hooks:** [`openid-connect-generic-private-site-allowed-public`](#openid-connect-generic-private-site-allowed-public)

---

### `openid-connect-generic-auto-login-skip-actions`

**Type:** Filter
**Purpose:** Keep other `wp-login.php` screens working when [Login Type](../configure/settings.md#login-type) is Auto Login, or a login link uses `force_redirect`. Auto Login sends every `wp-login.php` request to the IDP except the actions in this list.

**Parameters:**
- `$actions` (array) - The `wp-login.php` actions (the `action` query argument) to leave alone. Default `logout` and `postpass`.

**Return:** The array of actions. Add to it; `logout` and `postpass` are always left alone, and a value that isn't an array is ignored.

**Use Cases:**
- Password resets for accounts that log in with a WordPress password
- Another plugin's screen on `wp-login.php`, such as a two-factor code
- A login form address for administrators who log in with a password

**Example 1: Password Resets**
```php
add_filter(
	'openid-connect-generic-auto-login-skip-actions',
	function ( $actions ) {
		$actions[] = 'lostpassword'; // The lost password form.
		$actions[] = 'checkemail'; // "Check your email" after asking for a reset link.
		$actions[] = 'resetpass'; // The reset link from the email and the new password form.
		return $actions;
	}
);
```

**Example 2: The Two Factor Plugin**
```php
add_filter(
	'openid-connect-generic-auto-login-skip-actions',
	function ( $actions ) {
		$actions[] = 'validate_2fa'; // The code form after logging in.
		$actions[] = 'revalidate_2fa'; // Confirming the code again for sensitive changes.
		return $actions;
	}
);
```

**Example 3: A Login Form Address for Administrators**
```php
add_filter(
	'openid-connect-generic-auto-login-skip-actions',
	function ( $actions ) {
		$actions[] = 'sso-bypass';
		return $actions;
	}
);
```

WordPress shows its normal login form for an action it doesn't know, so `https://example.com/wp-login.php?action=sso-bypass` shows the password form while everyone else is sent to the IDP. Anyone can open the address, so limit who can log in with a password with [Password Login](../configure/settings.md#password-login) set to roles and [Roles Allowed to Use a Password](../configure/settings.md#roles-allowed-to-use-a-password).

**Notes:**
- Since 3.13.0
- Add the callback in a plugin or the theme's `functions.php`. The plugin reads the list on `init`, so a callback added on `init` or later (such as on `login_init`) is too late.
- Runs on `wp-login.php` requests that have an `action`, `key` or `checkemail` query argument, when Auto Login is on or the request has `force_redirect`.
- A request is left alone when its `action` is in the list, or the screen WordPress shows for it is: `checkemail` for a "Check your email" address (`wp-login.php?checkemail=confirm`), and `resetpass` for a reset link with a `key`. Names WordPress uses for the same screen match each other: `rp` and `resetpass`, `lostpassword` and `retrievepassword`. An action WordPress doesn't know is matched by its own name only.
- Form submissions with a `wp-submit` field, such as the login, lost password and reset password forms, are never redirected, with or without this filter.
- With Password Login on, users it blocks still can't reset their password, even if `lostpassword` is in the list.
- On multisite, the lost password and reset password forms go to the main site's `wp-login.php`, so the callback must run there too.

**Related Hooks:** [`openid-connect-generic-auth-url`](#openid-connect-generic-auth-url)

---

### `openid-connect-generic-remember-me`

**Type:** Filter
**Purpose:** Control WordPress session duration (remember me functionality).

**Parameters:**
- `$remember_me` (bool) - Default: `false` (2-day session)
- `$user` (`WP_User`) - The user logging in
- `$token_response` (array) - Token response from IDP
- `$id_token_claim` (array) - Decoded ID token claims
- `$user_claim` (array) - User claims from userinfo endpoint
- `$subject_identity` (string) - User's subject identifier

**Use Cases:**
- Role-based session duration (admins get longer sessions)
- Device-based session control
- Security-based session limits
- IDP claim-based session duration

**Example 1: Role-Based Session Duration**
```php
add_filter(
	'openid-connect-generic-remember-me',
	function ( $remember_me, $user, $token_response, $id_token_claim, $user_claim, $subject_identity ) {
		// Give administrators 14-day sessions, regular users 2 days.
		if ( in_array( 'administrator', $user->roles, true ) ) {
			return true;  // 14 days
		}

		return false;  // 2 days (default)
	},
	10,
	6
);
```

**Notes:**
- `true` = 14-day session (remember me enabled)
- `false` = 2-day session (default WordPress behavior)
- This affects WordPress session duration, not IDP token expiration
- Session can be customized further with `auth_cookie_expiration` filter

---

### `openid-connect-generic-no-state-provided`

**Type:** Action
**Purpose:** React to a login response from the IDP that has an authorization code but no `state`.

**Parameters:** None

**Use Cases:**
- Log or count failed logins caused by a missing state
- Spot an IDP configuration that drops the `state` parameter

**Example: Log Responses Without a State**
```php
add_action(
	'openid-connect-generic-no-state-provided',
	function () {
		$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : 'unknown';
		error_log( 'OIDC: login response without a state from ' . $ip );
	}
);
```

**Notes:**
- The login then fails with the `missing-state` error ("Missing state."). See [Invalid state or Missing state](../troubleshooting/authentication.md#invalid-state-or-missing-state).
- Every login the plugin starts sends a state, so a response without one usually means the IDP dropped it, or someone opened the redirect URI directly.

**Related Hooks:** [`openid-connect-generic-state-not-found`](#openid-connect-generic-state-not-found), [`openid-connect-generic-state-expired`](#openid-connect-generic-state-expired)

---

### `openid-connect-generic-state-not-found`

**Type:** Action
**Purpose:** React to OAuth state parameter not found (potential CSRF attack or cache issue).

**Parameters:**
- `$state` (string) - The state value that was not found

**Use Cases:**
- Log potential security events
- Alert administrators
- Track authentication issues
- Block suspicious IP addresses

**Example 1: Security Logging**
```php
add_action(
	'openid-connect-generic-state-not-found',
	function ( $state ) {
		// Log the security event.
		error_log( 'OIDC Security: State not found - ' . $state . ' from IP ' . ( isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : 'unknown' ) );
	}
);
```

**Example 2: Admin Alert**
```php
add_action(
	'openid-connect-generic-state-not-found',
	function ( $state ) {
		// Send email alert for potential attack.
		$admin_email = get_option( 'admin_email' );
		$subject     = 'OIDC Security Alert: State Not Found';
		$message     = "State not found: {$state}\nIP: " . ( isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : 'unknown' ) . "\nTime: " . current_time( 'mysql' );

		wp_mail( $admin_email, $subject, $message );
	}
);
```

**Notes:**
- State not found could indicate:
  - CSRF attack attempt
  - Aggressive cache eviction
  - User clicking back button after authentication
  - Object cache issue (Redis, Memcached flushing transients)
- Not always malicious - could be legitimate cache/timing issues
- Consider server-side transient storage if using aggressive object caching

---

### `openid-connect-generic-state-expired`

**Type:** Action
**Purpose:** React to OAuth state parameter expiring before authentication completes.

**Parameters:**
- `$state` (string) - The expired state value

**Use Cases:**
- Track slow authentication flows
- Alert users to complete login faster
- Log timeout events
- Adjust state time limit setting

**Example: Log Expiration Events**
```php
add_action(
	'openid-connect-generic-state-expired',
	function ( $state ) {
		// Log expired state for monitoring.
		error_log( 'OIDC: State expired - ' . $state . ' from IP ' . ( isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : 'unknown' ) );
	}
);
```

**Notes:**
- Default state timeout is 180 seconds (3 minutes)
- Can be increased with the [State time limit](../configure/settings.md#state-time-limit) setting
- Common causes:
  - User takes too long at IDP login screen
  - Multi-factor authentication delays
  - Network latency
  - IDP performance issues
- Consider increasing timeout if this happens frequently

---

### `openid-connect-generic-new-state-value`

**Type:** Filter
**Purpose:** Modify the OAuth state data before it's stored.

**Parameters:**
- `$state_value` (array) - State data to be stored
  - `redirect_to` (string) - Where to redirect after login
  - Other custom data can be added
- `$client` (OpenID_Connect_Generic_Client) - The OIDC client instance

**Use Cases:**
- Add custom tracking data to state
- Store session information
- Add security tokens
- Track user journey

**Example 1: Add Tracking Token**
```php
add_filter(
	'openid-connect-generic-new-state-value',
	function ( $state_value, $client ) {
		// Add custom tracking ID.
		$state_value['tracking_id'] = uniqid( 'track_', true );
		$state_value['source_page'] = isset( $_SERVER['REQUEST_URI'] ) ? esc_url_raw( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '';
		$state_value['timestamp']   = time();

		return $state_value;
	},
	10,
	2
);
```

**Example 2: Store Campaign Data**
```php
add_filter(
	'openid-connect-generic-new-state-value',
	function ( $state_value, $client ) {
		// Preserve UTM parameters through authentication.
		if ( isset( $_GET['utm_source'] ) ) {
			$state_value['utm_source'] = sanitize_text_field( wp_unslash( $_GET['utm_source'] ) );
		}

		if ( isset( $_GET['utm_campaign'] ) ) {
			$state_value['utm_campaign'] = sanitize_text_field( wp_unslash( $_GET['utm_campaign'] ) );
		}

		return $state_value;
	},
	10,
	2
);
```

**Notes:**
- State is stored as a transient with the state hash as the key
- State lifetime is determined by the [State time limit](../configure/settings.md#state-time-limit) setting (default 180 seconds)
- Keep state data small - large data can cause issues
- State is deleted after successful authentication
- Use for temporary tracking only, not long-term storage

---

### `openid-connect-generic-browser-cookie-name`

**Type:** Filter
**Purpose:** Change the name of the cookie that ties a login to the browser that started it.

**Parameters:**
- `$name` (string) - The cookie name. Default: `wordpress_openid_connect_generic_browser` (`wp-openid_connect_generic_browser` in 3.11.5)

**Use Cases:**
- A host or proxy only passes cookies with certain names to PHP, and the default name isn't one of them. The default starts with `wordpress_`, which WP Engine and Pantheon pass through

**Example: Use a Host-Approved Cookie Name**
```php
/**
 * Use a cookie name this host passes through to WordPress.
 *
 * @param string $name The default cookie name.
 *
 * @return string
 */
add_filter(
	'openid-connect-generic-browser-cookie-name',
	function ( $name ) {
		return 'wordpress_oidc_browser';
	}
);
```

**Notes:**
- Since 3.11.5.
- Use letters, numbers, hyphens and underscores only. Any other value is ignored and the default is used.
- Add the filter in a plugin, must-use plugin or the theme's `functions.php`, and don't make it conditional: the login page, the login URL and the callback must all use the same name.
- Changing the name invalidates logins in progress, so users who were mid-login need to start again.
- If logins fail with "Invalid state", enable logging: a log entry of type `invalid-state` that says "Browser cookie missing from the request." means the cookie isn't reaching WordPress. See [Troubleshooting](../troubleshooting/authentication.md#invalid-state-or-missing-state).

**Related Hooks:** [openid-connect-generic-state-not-found](#openid-connect-generic-state-not-found)

---

## Token & Request Hooks

### `openid-connect-modify-token-response-before-validation`

**Type:** Filter
**Purpose:** Modify the token response from IDP before validation.

**Parameters:**
- `$token_response` (array) - Token response from IDP
  - `id_token` (string) - JWT ID token
  - `access_token` (string) - Access token
  - `refresh_token` (string) - Refresh token (if provided)
  - `token_type` (string) - Usually "Bearer"
  - `expires_in` (int) - Token expiration time

**Use Cases:**
- IDP compatibility fixes
- Add missing claims
- Transform non-standard responses
- Debugging token issues

**Example 1: Add Missing Claims**
```php
add_filter(
	'openid-connect-modify-token-response-before-validation',
	function ( $token_response ) {
		// Some IDPs don't include all required fields.
		// Add defaults if missing.
		if ( ! isset( $token_response['token_type'] ) ) {
			$token_response['token_type'] = 'Bearer';
		}

		if ( ! isset( $token_response['expires_in'] ) ) {
			$token_response['expires_in'] = 3600;
		}

		return $token_response;
	}
);
```

**Example 2: IDP Compatibility Layer**
```php
add_filter(
	'openid-connect-modify-token-response-before-validation',
	function ( $token_response ) {
		// Handle non-standard IDP responses.
		// Example: IDP uses 'jwt' instead of 'id_token'.
		if ( isset( $token_response['jwt'] ) && ! isset( $token_response['id_token'] ) ) {
			$token_response['id_token'] = $token_response['jwt'];
			unset( $token_response['jwt'] );
		}

		return $token_response;
	}
);
```

**Security Warning:**
- Be very careful modifying tokens
- Incorrect modifications can break authentication
- Don't add fake claims - this compromises security
- Only use for legitimate IDP compatibility issues

---

### `openid-connect-modify-id-token-claim-before-validation`

**Type:** Filter
**Purpose:** Modify ID token claims before validation.

**Parameters:**
- `$id_token_claim` (array) - Decoded ID token claims
  - `iss` (string) - Issuer
  - `sub` (string) - Subject (user ID)
  - `aud` (string) - Audience (client ID)
  - `exp` (int) - Expiration timestamp
  - `iat` (int) - Issued at timestamp
  - Other claims vary by IDP

**Use Cases:**
- Normalize claim names across IDPs
- Add missing required claims
- Transform claim values
- IDP compatibility fixes

**Example 1: Normalize Claim Names**
```php
add_filter(
	'openid-connect-modify-id-token-claim-before-validation',
	function ( $id_token_claim ) {
		// Some IDPs use different claim names.
		// Normalize to standard OpenID Connect claims.

		// Map 'emailAddress' to standard 'email'.
		if ( isset( $id_token_claim['emailAddress'] ) && ! isset( $id_token_claim['email'] ) ) {
			$id_token_claim['email'] = $id_token_claim['emailAddress'];
		}

		// Map 'username' to 'preferred_username'.
		if ( isset( $id_token_claim['username'] ) && ! isset( $id_token_claim['preferred_username'] ) ) {
			$id_token_claim['preferred_username'] = $id_token_claim['username'];
		}

		return $id_token_claim;
	}
);
```

**Example 2: Transform Group Claims**
```php
add_filter(
	'openid-connect-modify-id-token-claim-before-validation',
	function ( $id_token_claim ) {
		// Transform IDP's group format to array if it's a string.
		if ( isset( $id_token_claim['groups'] ) && is_string( $id_token_claim['groups'] ) ) {
			// Split comma-separated string into array.
			$id_token_claim['groups'] = array_map( 'trim', explode( ',', $id_token_claim['groups'] ) );
		}

		return $id_token_claim;
	}
);
```

**Security Warning:**
- Modifications happen before signature validation
- Don't bypass security checks
- Only use for legitimate compatibility issues
- Incorrect modifications can break authentication

---

### `openid-connect-generic-alter-request`

**Type:** Filter
**Purpose:** Modify HTTP requests sent to the IDP before they're sent.

**Parameters:**
- `$request` (array) - Request parameters
- `$operation` (string) - Operation type:
  - `get-authentication-token` - Exchanging auth code for tokens
  - `refresh-token` - Using refresh token to get new access token
  - `get-userinfo` - Fetching user profile information

**Use Cases:**
- Add custom headers
- Add extra parameters for specific IDPs
- Modify request format for compatibility
- Add authentication methods

**Example 1: Add IDP-Specific Parameters**
```php
add_filter(
	'openid-connect-generic-alter-request',
	function ( $request, $operation ) {
		// Some IDPs require additional parameters.
		if ( $operation === 'get-authentication-token' ) {
			if ( ! isset( $request['body'] ) ) {
				$request['body'] = array();
			}

			// Add custom parameter required by your IDP.
			$request['body']['resource'] = 'https://api.company.com';
		}

		return $request;
	},
	10,
	2
);
```

**Example 2: Increase Timeout for Slow IDPs**
```php
add_filter(
	'openid-connect-generic-alter-request',
	function ( $request, $operation ) {
		// Increase timeout for userinfo requests.
		if ( $operation === 'get-userinfo' ) {
			$request['timeout'] = 30; // 30 seconds instead of default 5
		}

		return $request;
	},
	10,
	2
);
```

**Notes:**
- Request follows WordPress `wp_remote_post()` format
- **Available keys**: `body`, `headers`, `timeout`, `sslverify`, etc.
- Be careful not to break required parameters
- Operations occur at different points in the OAuth flow

---

## Customization Hooks

### `openid-connect-generic-login-button-text`

**Type:** Filter
**Purpose:** Customize the login button text.

**Parameters:**
- `$text` (string) - Default: "Login with OpenID Connect"

**Use Cases:**
- Branding
- Localization
- IDP-specific naming

**Example 1: Custom Branding**
```php
add_filter(
	'openid-connect-generic-login-button-text',
	function ( $text ) {
		return 'Login with Acme Corp SSO';
	}
);
```

**Example 2: Multi-Language Support**
```php
add_filter(
	'openid-connect-generic-login-button-text',
	function ( $text ) {
		// Use WordPress translation functions.
		return __( 'Sign in with Single Sign-On', 'my-theme' );
	}
);
```

**Notes:**
- Only affects button mode (not auto-login)
- Can also be set via plugin settings
- This filter overrides the setting value

---

### `openid-connect-generic-auth-url`

**Type:** Filter
**Purpose:** Modify the authentication URL before redirecting users to IDP.

**Parameters:**
- `$url` (string) - The authorization URL

**Use Cases:**
- Add custom URL parameters
- Force re-authentication
- Add IDP-specific parameters
- A/B testing

**Example 1: Force Re-Authentication**
```php
add_filter(
	'openid-connect-generic-auth-url',
	function ( $url ) {
		// Add prompt=login to force user to re-authenticate.
		$url .= '&prompt=login';

		return $url;
	}
);
```

**Example 2: Conditional Parameters**
```php
add_filter(
	'openid-connect-generic-auth-url',
	function ( $url ) {
		// Add parameters based on context.
		if ( isset( $_GET['force_select_account'] ) ) {
			$url .= '&prompt=select_account';
		}

		return $url;
	}
);
```

---

### `openid-connect-generic-client-redirect-to`

**Type:** Filter
**Purpose:** Modify the redirect URL stored with the state.

**Parameters:**
- `$redirect_url` (string) - Where to redirect after authentication

**Use Cases:**
- Custom redirect logic
- Conditional redirects
- URL manipulation

**Example 1: Conditional Redirect**
```php
add_filter(
	'openid-connect-generic-client-redirect-to',
	function ( $redirect_url ) {
		// Redirect to admin dashboard if admin parameter is set.
		if ( isset( $_GET['go_to_admin'] ) ) {
			return admin_url();
		}

		return $redirect_url;
	}
);
```

---

### `openid-connect-generic-redirect-uri`

**Type:** Filter
**Purpose:** Change the redirect URI the plugin sends to the IDP, the callback URL the IDP returns users to after they log in.

**Parameters:**
- `$redirect_uri` (string) - The redirect URI. Default: `admin-ajax.php?action=openid-connect-authorize` under the WordPress address, or `/openid-connect-authorize` under the site address with [Alternate Redirect URI](../configure/settings.md#alternate-redirect-uri) enabled
- `$settings` (OpenID_Connect_Generic_Option_Settings) - The plugin settings

**Use Cases:**
- Keep sending the redirect URI your IDP already allows after it changed in 3.12.0 (Alternate Redirect URI with WordPress in a subdirectory, such as Bedrock)
- Send a URI that a proxy or rewrite rule maps to the plugin's callback

**Example: Keep the Pre-3.12.0 Redirect URI on a Subdirectory Install**
```php
/**
 * Send the redirect URI under the WordPress address, as before 3.12.0.
 *
 * The server must route this URI to the plugin's callback.
 *
 * @param string                                 $redirect_uri The redirect URI.
 * @param OpenID_Connect_Generic_Option_Settings $settings     The plugin settings.
 *
 * @return string
 */
add_filter(
	'openid-connect-generic-redirect-uri',
	function ( $redirect_uri, $settings ) {
		if ( empty( $settings->alternate_redirect_uri ) ) {
			return $redirect_uri;
		}

		return site_url( '/openid-connect-authorize' );
	},
	10,
	2
);
```

**Notes:**
- Since 3.12.0.
- This changes only the URI that is sent. Requests to it must still reach the plugin's callback, and your IDP must allow it.
- The redirect URI shown on the settings page's **URLs** tab includes this filter.

**Related Hooks:** [openid-connect-generic-auth-url](#openid-connect-generic-auth-url), [openid-connect-generic-client-redirect-to](#openid-connect-generic-client-redirect-to)

---

### `openid-connect-generic-redirect-user-back`

**Type:** Action
**Purpose:** Control where users are redirected after successful login.

**Parameters:**
- `$redirect_url` (string) - Where user will be redirected
- `$user` (`WP_User`) - The logged-in user

**Use Cases:**
- Role-based redirects
- Custom post-login flows

**Example 1: Role-Based Redirect**
```php
add_action(
	'openid-connect-generic-redirect-user-back',
	function ( $redirect_url, $user ) {
		// Send admins to user management, others to homepage.
		if ( in_array( 'administrator', $user->roles, true ) ) {
			wp_safe_redirect( admin_url( 'users.php' ) );
			exit;
		} else {
			wp_safe_redirect( home_url() );
			exit;
		}
	},
	10,
	2
);
```

**Notes:**
- Only fires if "Redirect Back to Origin Page" setting is enabled
- Use `wp_redirect()` and `exit` to override default behavior
- This is the last hook before user sees a page

---

### `openid-connect-generic-settings-fields`

**Type:** Filter
**Purpose:** Add or modify plugin settings fields in the admin UI.

**Parameters:**
- `$fields` (array) - Array of settings field definitions

**Use Cases:**
- Add custom settings
- Modify existing settings
- Create IDP-specific configuration options

**Example 1: Add Custom Setting**
```php
add_filter(
	'openid-connect-generic-settings-fields',
	function ( $fields ) {
		$fields['custom_setting'] = array(
			'title'       => 'Custom Feature',
			'description' => 'Enable my custom feature',
			'type'        => 'checkbox',
			'section'     => 'authorization_settings',
		);

		return $fields;
	}
);
```

**Example 2: Add Select Field**
```php
add_filter(
	'openid-connect-generic-settings-fields',
	function ( $fields ) {
		$fields['custom_environment'] = array(
			'title'       => 'Environment',
			'description' => 'Select deployment environment',
			'type'        => 'select',
			'options'     => array(
				'dev'        => 'Development',
				'staging'    => 'Staging',
				'production' => 'Production',
			),
			'section'     => 'client_settings',
		);

		return $fields;
	}
);
```

**Notes:**
- Settings added this way are saved with the plugin's settings. Read them with `get_option( 'openid_connect_generic_settings' )`.
- Give each new field a `section`. The plugin's sections, and the tab each one is on:
  - **Connection:** `client_settings`, `endpoint_settings`
  - **Login:** `login_settings`
  - **Users:** `user_settings`, `profile_settings`, `session_settings`
  - **Site Privacy:** `authorization_settings`
  - **Advanced:** `advanced_settings`, `development_settings`
  - **Logs:** `log_settings`
- A section your code adds with `add_settings_section()` gets a tab of its own (since 3.13.0).
- **Field types**: `text`, `number`, `checkbox`, `checkboxes`, `select`
- The plugin places its own settings in its sections; changing one of their fields doesn't move it.

---

### `openid-connect-generic-settings`

**Type:** Filter
**Purpose:** Change any of the plugin's settings in code, for every request, before the plugin uses them.

**Parameters:**
- `$settings` (`OpenID_Connect_Generic_Option_Settings`) - The settings object. Read and change settings as properties, such as `$settings->client_id`.

**Return:** The settings object.

**Use Cases:**
- Take settings from the server environment instead of the database
- Give every site in a multisite network the same settings
- Use different settings on staging and production

**Example 1: Settings from Environment Variables**
```php
add_filter(
	'openid-connect-generic-settings',
	function ( $settings ) {
		$client_id = getenv( 'OIDC_CLIENT_ID' );
		if ( false !== $client_id && '' !== $client_id ) {
			$settings->client_id = $client_id;
		}
		return $settings;
	}
);
```

**Example 2: The Same Settings on Every Site of a Network**
```php
// In a must-use plugin, so it runs for every site in the network.
add_filter(
	'openid-connect-generic-settings',
	function ( $settings ) {
		$settings->login_type   = 'button';
		$settings->identity_key = 'preferred_username';
		$settings->nickname_key = 'preferred_username';
		return $settings;
	}
);
```

**Example 3: The Client Secret from a File**
```php
// In a must-use plugin. Keep the file outside the web root.
add_filter(
	'openid-connect-generic-settings',
	function ( $settings ) {
		$file = '/var/secrets/oidc-client-secret';
		if ( is_readable( $file ) ) {
			$settings->client_secret = trim( file_get_contents( $file ) );
		}
		return $settings;
	}
);
```

**Notes:**
- Runs on every request, so cache the result of anything slow, such as a request to a secret manager.
- Runs on WordPress's `init` action, so add the filter earlier: in a plugin, a must-use plugin or a theme's `functions.php`.
- On the settings page, settings show the filtered values, and saving the page stores them in the database. The Client Secret is the exception: a filtered one is never stored.
- For values that admins shouldn't change, [constants](../configure/constants.md) are simpler: a setting defined as a constant can't be changed on the settings page.

**Related Hooks:** [`openid-connect-generic-settings-fields`](#openid-connect-generic-settings-fields)

---

### `openid-connect-generic-show-discovery-import`

**Type:** Filter
**Purpose:** Show or hide the discovery document import on the settings page.

**Parameters:**
- `$show` (bool) - Whether to show the import. Default `true`, or `false` when `OIDC_HIDE_DISCOVERY_IMPORT` is `true`.

**Return:** Whether to show the import.

**Use Cases:**
- Stop admins from overwriting the endpoints on production

**Example: Hide It on Production**
```php
add_filter(
	'openid-connect-generic-show-discovery-import',
	function ( $show ) {
		return 'production' === wp_get_environment_type() ? false : $show;
	}
);
```

**Notes:**
- Since 3.13.0
- The [`OIDC_HIDE_DISCOVERY_IMPORT`](../configure/constants.md#other-constants) constant does the same without code.

---

## Utility Hooks

### `openid-connect-generic-cron-daily`

**Type:** Action
**Purpose:** Daily maintenance tasks.

**Parameters:** None

**Use Cases:**
- Cleanup old data
- Generate reports
- Sync with external systems
- Maintenance tasks

**Example: Cleanup Old User Meta**
```php
add_action(
	'openid-connect-generic-cron-daily',
	function () {
		// Clean up old login tracking data.
		$users = get_users( array( 'meta_key' => 'oidc_last_login' ) );

		foreach ( $users as $user ) {
			$last_login = get_user_meta( $user->ID, 'oidc_last_login', true );

			// Remove meta if user hasn't logged in for 90 days.
			if ( $last_login && strtotime( $last_login ) < strtotime( '-90 days' ) ) {
				delete_user_meta( $user->ID, 'oidc_last_login' );
			}
		}
	}
);
```

**Notes:**
- Runs once per day via WordPress cron
- Used internally by plugin for cleanup
- Can be used for your own daily tasks

---

## Deprecated Hooks

### `openid-connect-generic-cookie-redirect-url`

**Status:** Deprecated since 3.8.2. It still runs, with a deprecation notice.
**Replacement:** Use [openid-connect-generic-client-redirect-to](#openid-connect-generic-client-redirect-to)

**Why Deprecated:**
The plugin no longer uses a cookie to remember where to send users after login; it stores that with the login state.

**Example: Move to the Replacement**
```php
// Instead of 'openid-connect-generic-cookie-redirect-url':
add_filter(
	'openid-connect-generic-client-redirect-to',
	function ( $redirect_url ) {
		return admin_url( 'profile.php' );
	}
);
```

## Building on the Plugin

Hooks are part of the plugin's supported API. For the rest of it, and what's internal, see [Building on the Plugin](building-on-the-plugin.md).

---

## Getting Help

**For hook-specific questions:**
- [Report Issue on GitHub](https://github.com/oidc-wp/openid-connect-generic/issues)
- Check [FAQ](../faq.md) for common questions
- See [Code Examples by Use Case](code-examples.md) for practical recipes

**Include in your issue:**
- Which hook you're using
- Your code (redact secrets!)
- Expected vs actual behavior
- Relevant log entries
- WordPress, PHP, and plugin versions
