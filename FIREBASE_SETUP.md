# Firebase setup

The admin page keeps its passcode-only screen, but Firebase Authentication verifies the passcode before allowing database writes. The admin account email is `mamtamadan1980@gmail.com`. Firebase Authentication and Firestore are available on the no-cost Spark plan within their free quotas.

## One-time setup

1. In Firebase Console, open **Authentication** and click **Get started** if prompted. Under **Sign-in method**, enable **Email/Password** and save.
2. In **Authentication → Users**, add `mamtamadan1980@gmail.com` as a user. Use the existing admin passcode as this account's password. Firebase requires at least 6 characters; if the old passcode is shorter, choose a new passcode with at least 6 characters. The website continues to ask only for that passcode.
3. If the website uses a custom domain, add that domain under **Authentication → Settings → Authorized domains**.
4. Publish the rules in this repository:
   - In **Firestore Database → Rules**, replace the current rules with `firestore.rules` and publish.

   Alternatively, from this project directory run `firebase deploy --project krishnapriya-d4f85 --only firestore:rules` after installing the Firebase CLI and signing in.
5. Redeploy the website.

Product and review reads remain public for the storefront. Product/review writes and private order/enquiry reads and updates are restricted to the allowlisted admin account. Public visitors can submit new orders and enquiries, but cannot read or modify existing submissions.

To avoid Firebase Storage billing, locally selected product images are embedded in Firestore and limited to 600 KB total per product. Hosted image URLs can also be used.

On the first admin sign-in, if Firestore has no products, the app copies the current locally available/default catalog into Firestore so it appears to all visitors.

The old `settings/admin` passcode hash is no longer used for login. To change the admin passcode, sign in and use **Settings → Change Passcode**; this updates the Firebase Authentication account.
