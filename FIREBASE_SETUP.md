# Firebase setup

The website is connected to Firebase project `krishna-priya-bbd6c`. The admin page keeps its passcode-only screen; Firebase Authentication verifies that passcode in the background before allowing database writes. The admin account email is `mamtamadan1980@gmail.com`. Firebase Authentication and Firestore are available on the no-cost Spark plan within their free quotas.

## One-time setup

1. In Firebase Console, select project `krishna-priya-bbd6c` (verify the Project ID under **Project settings → General**).
2. In **Authentication**, click **Get started** if prompted. Under **Sign-in method**, enable **Email/Password** and save.
3. Under **Authentication → Users**, add `mamtamadan1980@gmail.com` as a user. Set its password to the admin passcode (minimum 6 characters). The website asks only for the passcode; the email is used behind the scenes.
4. Under **Authentication → Settings → Authorized domains**, add `krishnapriyafashion.in` and `www.krishnapriyafashion.in` if the `www` domain is used.
5. Create a Firestore database if this project does not already have one. Choose the closest region carefully; the database location cannot be changed later.
6. Publish the rules in this repository:
   - In **Firestore Database → Rules**, replace the current rules with `firestore.rules` and publish.

   Or from this project directory run `firebase deploy --project krishna-priya-bbd6c --only firestore:rules` after installing the Firebase CLI and signing in.
7. Redeploy the website contents from `dist`.

If login reports `auth/configuration-not-found`, verify the Project ID is `krishna-priya-bbd6c`, then confirm Email/Password is enabled in Authentication. The Identity Toolkit API must be enabled for this same Google Cloud project.

Product and review reads remain public for the storefront. Product/review writes and private order/enquiry reads and updates are restricted to the allowlisted admin account. Public visitors can submit new orders and enquiries, but cannot read or modify existing submissions.

To avoid Firebase Storage billing, locally selected product images are embedded in Firestore and limited to 600 KB total per product. Hosted image URLs can also be used.

Data in the previous Firebase project is not copied automatically. On the first successful admin sign-in, if the new Firestore database has no products, the app seeds the default catalog. Products/reviews then sync across visitors.

The old `settings/admin` passcode hash is no longer used for login. To change the admin passcode, sign in and use **Settings → Change Passcode**; this updates the Firebase Authentication account.
