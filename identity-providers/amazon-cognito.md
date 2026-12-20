---
title: Amazon Cognito
parent: Identity Providers
nav_order: 3
---

# Amazon Cognito

**IDP Reference Resources**

* [OpenID Connect in Amazon Cognito](https://docs.aws.amazon.com/cognito/latest/developerguide/open-id.html) (AWS documentation)
* [Using OIDC identity providers with a user pool](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-oidc-idp.html) (AWS documentation)
* [OIDC user pool IdP authentication flow](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-oidc-flow.html) (AWS documentation)
* [OpenID Connect authorization code flow with AWS Cognito](https://medium.com/@robert.broeckelmann/openid-connect-authorization-code-flow-with-aws-cognito-246997abd11a) (Robert Broeckelmann, Medium)

## Overview

This guide is a starting point: a known working Amazon Cognito configuration for the OpenID Connect Generic plugin, contributed by the user community. As with any identity provider, other options in Cognito can affect how these settings work.

## Create the User Pool

### Start a New User Pool

In the Amazon Cognito console, click **Create user pool**.

![The Amazon Cognito User pools page, with the Create user pool button](https://user-images.githubusercontent.com/32608044/184849630-59ea6f75-5563-4060-81e1-eeb3e113da7b.png)

This guide uses the default Cognito user pool.

- You can add federated identity providers, such as Google or Facebook, after creating the user pool.
- WordPress shows usernames in author archive URLs (`https://example.com/author/user_nicename`), so this guide allows only **Email** as the sign-in option. Choose the options you need here: they can't be changed after the user pool is created.

![The sign-in experience step, with Email selected as the sign-in option](https://user-images.githubusercontent.com/32608044/184850725-4c7eb4e5-7e3c-419a-ad86-1a51bf79ccf3.png)

### Security Requirements (Password Policy, MFA and Account Recovery)

- **Password Policy**: the Cognito default is fine.
- **Multi-factor Authentication**: this guide uses **No MFA** to keep the example simple.
- **Account recovery**: if you don't collect phone numbers at registration, keep the default self-service account recovery by email.
- You can change all of these after the user pool is created.

![The security requirements step: password policy, multi-factor authentication and account recovery](https://user-images.githubusercontent.com/32608044/184851801-e0208824-7367-4882-8d55-8daff5c7ce0b.png)

### Sign-Up Experience (Self-Service, Account Confirmation and Required Attributes)

- **Self-service sign-up**: enable it if visitors should register themselves, as on multi-author blogs, WooCommerce stores and membership sites.
- **Attribute verification and account confirmation**: keep the defaults.
- **Required Attributes**: WordPress needs a username and a display name. Besides the default `email`, make `preferred_username`, `given_name` and `family_name` required, so the plugin can build the display name. Required attributes can't be changed after the user pool is created.

![The sign-up experience step: self-service sign-up and required attributes](https://user-images.githubusercontent.com/32608044/184853078-c4eaf699-4682-4aac-9f75-0dc071384fd3.png)

### Message Delivery (Email Through Amazon SES)

- You need an active Amazon SES account to configure this step.
- Setting up Amazon SES is outside the scope of this guide; see the [Amazon SES documentation](https://docs.aws.amazon.com/ses/).

![The message delivery step, sending email with Amazon SES](https://user-images.githubusercontent.com/32608044/184853782-e0ce6f1b-41cb-4eb2-ab4e-acb0da55248d.png)

## Create the OpenID Connect Client Application

- Name the user pool, the hosted domain and the app client.
- Choose **Public client** as the app type.
- **Client Secret**: choose **Don't generate a client secret**. The plugin still needs a client secret, but a secret generated here failed in the contributor's tests. Generate a random key in your password manager instead, and use it in the plugin's settings.
- **Allowed Callback URLs**: use the plugin's redirect URI, shown on its settings page. It usually looks like `https://example.com/openid-connect-authorize`.

![The app client step: app type, client secret and allowed callback URLs](https://user-images.githubusercontent.com/32608044/184853968-10af61ff-7c34-4744-981c-01b085d816b7.png)

- **Authentication Flows**: of the default flows, deselect the Lambda trigger-based `ALLOW_CUSTOM_AUTH` and keep the other two. The plugin doesn't need `ALLOW_CUSTOM_AUTH`.
- **OpenID Connect Scopes**: this guide removes the `phone` scope and adds `profile`. Choose the scopes that match the attributes you use.

![The advanced app client settings: authentication flows and OpenID Connect scopes](https://user-images.githubusercontent.com/32608044/184854942-694a39a9-0842-44ff-9bf1-52091702b669.png)

- These permissions control which user pool attributes the plugin can read and write. Deselect everything except the required registration attributes.
- **Note**: Cognito requires apps to have write permission on these attributes, so also grant read permission on `email_verified` and `phone_verified`.

![The attribute read and write permissions for the app client](https://user-images.githubusercontent.com/32608044/184855342-34f0f847-8eb2-47ca-b824-5a09976fff69.png)

## Review and Create the User Pool

Review the settings on this screen.

![The review screen, listing the user pool and app client settings](https://user-images.githubusercontent.com/32608044/184856049-ce230360-7b6b-4210-a145-c19138f17dcd.png)

When everything looks right, click **Create user pool**.

![The bottom of the review screen, with the Create user pool button](https://user-images.githubusercontent.com/32608044/184856105-e08e5092-834b-4824-8587-cb31382b771b.png)

## Test the Cognito Hosted Sign-In Page

1. Click the new user pool.

   ![The User pools list, with the new user pool](https://user-images.githubusercontent.com/32608044/184859362-ace07b15-c033-4d30-ac01-bf70432855b8.png)

2. Open the **App integration** tab, and click the app client's name.

   ![The App integration tab, with the app client list](https://user-images.githubusercontent.com/32608044/184859715-ed31d4f3-5803-4658-ac86-66c6aec78ac1.png)

3. Scroll to the **Hosted UI** section, and click **View Hosted UI**.

   ![The Hosted UI section, with the View Hosted UI button](https://user-images.githubusercontent.com/32608044/184859881-67ab62ba-ea01-4906-bd93-89da8500f8f7.png)

4. If you see the default sign-in screen, the hosted page works.

   ![The default Cognito hosted sign-in screen](https://user-images.githubusercontent.com/32608044/184859974-9d3957ad-0d11-40ac-8564-7f51f3d5c247.png)

## Configure the Plugin

In the plugin's settings (**Settings > OpenID Connect Client**), replace `{hosteddomainname.url}` in the endpoint URLs below with your Cognito hosted domain.

- **Client ID**: copy the client ID from the app client's page in the Cognito user pool.
- **Login Endpoint URL**: `https://{hosteddomainname.url}/oauth2/authorize`
- **Token Validation Endpoint URL**: `https://{hosteddomainname.url}/oauth2/token`
- **End Session Endpoint URL**: `https://{hosteddomainname.url}/oauth2/logout`
- **Userinfo Endpoint URL**: `https://{hosteddomainname.url}/oauth2/userInfo`. The path is case-sensitive, [as AWS documents](https://docs.aws.amazon.com/cognito/latest/developerguide/userinfo-endpoint.html): only the `I` in `/userInfo` is capitalized. With `UserInfo` or `userinfo` you get an "**Invalid User Claims**" error ([issue #265](https://github.com/oidc-wp/openid-connect-generic/issues/265)). Leaving the field empty may also work.
- The other settings are covered in the [Settings Reference](../configure/settings.md); some are marked in the screenshot below.

To test it, save the settings, then save your permalinks (**Settings > Permalinks**). Add the login button shortcode to a page, and click the button on the front end. On the Cognito sign-in screen, register a user: they should be logged in to WordPress right after registering.

To hide the login button from logged-in users, use a page builder or block plugin with conditional visibility, such as Stackable. See [issue #159](https://github.com/oidc-wp/openid-connect-generic/issues/159#issuecomment-1214974471).

![The plugin's settings page filled in for Amazon Cognito](https://user-images.githubusercontent.com/32608044/184860443-c6318867-b869-48ee-8850-e51f4e820988.png)
