---
title: Amazon Cognito
parent: Identity Providers
nav_order: 3
---

# Amazon Cognito

**IDP Reference Resources**

* https://docs.aws.amazon.com/cognito/latest/developerguide/open-id.html
* https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-oidc-idp.html
* https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-oidc-flow.html
* https://medium.com/@robert.broeckelmann/openid-connect-authorization-code-flow-with-aws-cognito-246997abd11a

# Overview

The settings outline in this guide are a starting point reference of a known working Amazon Cognito OpenID Connect Client configuration for the OpenID Connect Generic plugin provided by the user community. As with all Identity Providers many other configuration options within the platform could effect how these settings work.

# Configuration of User Pool on AWS Cognito

## Create A User Pool

**Annotations:**

- Click the button "Create user pool" as shown below

![AWS Cognito Create New User Pool 1 Screenshot 2022-08-16 at 09-59-29 User pools](https://user-images.githubusercontent.com/32608044/184849630-59ea6f75-5563-4060-81e1-eeb3e113da7b.png)

For this exercise, we stick with the default Cognito User Pool. 

**Annotations:**

- You may add Federated identity providers such as Google or Facebook at a later time after the creation of user pool. 
- WordPress exposes usernames in author profile pages (https:// www.domain.com/author/user_nicename). Hence I choose to allow only Email as the Login option. If your needs are different, you must choose appropriate options right here. This cannot be edited after user pool has been created. 

![AWS Cognito Create New User Pool 2 Screenshot 2022-08-16 at 10-00-20 Create user pool](https://user-images.githubusercontent.com/32608044/184850725-4c7eb4e5-7e3c-419a-ad86-1a51bf79ccf3.png)

### Configuring Security Requirements (Password Policy, MFA, and Account Recovery) for the User Pool

**Annotations:**

- Password Policy: You may leave this as the Cognito default value. 
- Multi-factor Authentication: For ease of demonstration, I have opted for "No MFA".
- Since I am not capturing phone number during registration, I have opted for default selections to enable self-service account recovery via email
- All these options are configurable even after user pool has been created

![AWS Cognito Create New User Pool 3 Screenshot 2022-08-16 at 10-01-08 Create user pool](https://user-images.githubusercontent.com/32608044/184851801-e0208824-7367-4882-8d55-8daff5c7ce0b.png)

### Configuring Sign Up Experience (Self Service, Account Confirmation, and Mandatory Attributes) for the User Pool

**Annotations:**

- Self-service sign-up: I am testing for use cases like multi author blogs, WooCommerce, and Membership sites and hence enabled self-registration here
- "Attribute verification and  account confirmation": Use the default values under this section
- Required Attributes: On WordPress I need a username and a display name. Therefore, during signups, in addition to the default "email", users will provide the mandatory attributes of "preferred_username", and ["given_name" plus "family_name"] to construct the display name. Note - You can not edit required attributes after user pool has been created.

![AWS Cognito Create New User Pool 4 Screenshot 2022-08-16 at 10-10-16 Create user pool](https://user-images.githubusercontent.com/32608044/184853078-c4eaf699-4682-4aac-9f75-0dc071384fd3.png)

### Configuring Message Delivery (Transaction email via AWS SES) for the User Pool

**Annotations:**

- You must have an active AWS SES account to configure this section. 
- Configuration tips of AWS SES are beyond the scope of this exercise. However, you will find many resources online.

![AWS Cognito Create New User Pool 5 Screenshot 2022-08-16 at 10-11-15 Create user pool](https://user-images.githubusercontent.com/32608044/184853782-e0ce6f1b-41cb-4eb2-ab4e-acb0da55248d.png)

# Create the OpenID Connect Client Application

**Annotations:**

- Provide appropriate names for user pool, hosted domain, and client name
- Choose app type as Public client
- Client Secret: Choose the option "Don't generate a client secret". Note: Although AWS expects our WordPress plugin to provide a secret, do NOT generate one here (in my limited tests, generating client secret here failed). Instead, generate a random key at [Lastpass](https://www.lastpass.com/features/password-generator) and use it in the plugin configuration.
- Allowed Callback URLs: The plugin [OpenID Connect Generic Client](https://wordpress.org/plugins/daggerhart-openid-connect-generic/) provides a redirect URL. Use it here as the Callback URL. Typically, its in the format of https:// www.domain.com/openid-connect-authorize

![AWS Cognito Create New User Pool 6 (a) Screenshot 2022-08-16 at 10-13-35 Create user pool](https://user-images.githubusercontent.com/32608044/184853968-10af61ff-7c34-4744-981c-01b085d816b7.png)

**Annotations:**

- Authentication Flows: Out of the default authentication flows, deselect (X) the Lambda trigger based authentication flow of "ALLOW_CUSTOM_AUTH" and retain the rest two as shown below. The WordPress integration works without the "ALLOW_CUSTOM_AUTH". Hence removed. 
- OpenID Connect Scopes: From the default, I removed (X) the scope of "Phone" number (since I am not using it) and added "Profile". If you use a different set of attributes, select the scope appropriately. 

![AWS Cognito Create New User Pool 6 (b) Screenshot 2022-08-16 at 10-14-37 Create user pool](https://user-images.githubusercontent.com/32608044/184854942-694a39a9-0842-44ff-9bf1-52091702b669.png)

**Annotations:**

- These are a set of permissions of what our WordPress plugin can read and write in AWS Cognito user pool. Deselect everything else except the required registration attributes. 
- Note: Since AWS Cognito forces apps to have write permissions on these, I have also granted read permissions on "email_verified" and "phone_verified" attributes for my WordPress app.

![AWS Cognito Create New User Pool 6 (c) Screenshot 2022-08-16 at 10-16-59 Create user pool](https://user-images.githubusercontent.com/32608044/184855342-34f0f847-8eb2-47ca-b824-5a09976fff69.png)

# Review and Create AWS Cognito User Pool & Client Application

**Annotations:**

- Review all contents of this screen.

![AWS Cognito Create New User Pool 7 (a) AWS Cognito Create New User Pool 7 (a) Screenshot 2022-08-16 at 10-19-21 Create user pool](https://user-images.githubusercontent.com/32608044/184856049-ce230360-7b6b-4210-a145-c19138f17dcd.png)

**Annotations:**

- When everything looks good, click "Create user pool" button.

![AWS Cognito Create New User Pool 7 (b) Screenshot 2022-08-16 at 10-20-07 Create user pool](https://user-images.githubusercontent.com/32608044/184856105-e08e5092-834b-4824-8587-cb31382b771b.png)

# Test Cognito Hosted Login Page

**Annotations:**

- To test the Cognito hosted page -> Click on the newly created user pool

![AWS Cognito Create New User Pool 8 (a) Screenshot 2022-08-16 at 10-22-47 User pools](https://user-images.githubusercontent.com/32608044/184859362-ace07b15-c033-4d30-ac01-bf70432855b8.png)

**Annotations:**

- To test the Cognito hosted page -> Navigate to the App Integration tab and click on the App name

![AWS Cognito Create New User Pool 8 (b) Screenshot 2022-08-16 at 10-24-49 NoSecret2000 - User pools](https://user-images.githubusercontent.com/32608044/184859715-ed31d4f3-5803-4658-ac86-66c6aec78ac1.png)

**Annotations:**

- To test the Cognito hosted page -> Scroll to the Hosted UI section and click on button "View Hosted UI"

![AWS Cognito Create New User Pool 8 (c) Screenshot 2022-08-16 at 10-25-30 NoSecret2000 - User pools](https://user-images.githubusercontent.com/32608044/184859881-67ab62ba-ea01-4906-bd93-89da8500f8f7.png)

**Annotations:**

- If you see the default screen below, your app's hosted page is created successfully.

![AWS Cognito Create New User Pool 8 (d) Screenshot 2022-08-16 at 10-26-03 Signin](https://user-images.githubusercontent.com/32608044/184859974-9d3957ad-0d11-40ac-8564-7f51f3d5c247.png)

# Configuration of WordPress Plugin - [OpenID Connect - Generic Client](https://wordpress.org/plugins/daggerhart-openid-connect-generic/) for AWS Cognito

**Annotations:**

- This configuration is tested on version 3.9.0
- Client ID: Copy the client ID from the app screen of AWS Cognito's user pool and paste it here
- Login Endpoint: https://{hosteddomainname.url}/oauth2/authorize
- Token Validation: https://{hosteddomainname.url}/oauth2/token 
- End Session Endpoint: https://{hosteddomainname.url}/oauth2/logout 
- **userInfo Endpoint**: https://{hosteddomainname.url}/oauth2/userInfo | Note: Do NOT copy the URL string from plugin example (in version 3.9.0) tip shown underneath this field, As [documented by AWS](https://docs.aws.amazon.com/cognito/latest/developerguide/userinfo-endpoint.html), the User Info endpoint URL is case-sensitive. As per AWS, the userInfo part of the string "/userInfo" has only the I capitalized. So, if you use UserInfo (both U and I capitalised) or userinfo (both u and i as lowercase), you would see an **error** "**Invalid User Claims**" discussed [here](https://github.com/oidc-wp/openid-connect-generic/issues/265). Aside, the integration should also work if you leave this field blank. But I am not sure whether that's a good way to proceed. 
- In all the above Endpoint URLs, replace the string {hosteddomainname.url} with the actual hosted domain URL from AWS Cognito
- Rest of the configuration is self-explanatory and some of it is marked on the image below
- Once you click save and save the permalinks, embed the button shortcode on a sample page. Then from the frontend, click that button. If you are taken to the Cognito hosted UI screen shown in Screenshot 8(d), try registering a user. If you have followed the steps herein, chances are, the new user would be automatically logged in after registration. 
- To hide the "login' button for logged-in users, you may use any  page designer plugin that supports conditional visibility. I have successfully tested conditional visibility of this button with WP Stackable Gutenberg plugin. This is also discussed [here](https://github.com/oidc-wp/openid-connect-generic/issues/159#issuecomment-1214974471).

![AWS Cognito Create New User Pool 9 Screenshot 2022-08-16 at 10-33-39 OpenID Connect - Generic Client ‹ console cloudkriti com — WordPress](https://user-images.githubusercontent.com/32608044/184860443-c6318867-b869-48ee-8850-e51f4e820988.png)
