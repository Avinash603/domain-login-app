# Domain-restricted login

One React Native codebase (Expo) that runs on Android, iOS and the web. Users sign in with Google through Supabase, and only emails from one domain (`@hbplus.fit`) are allowed in.

**Live demo:** https://domain-login-app.netlify.app

## Tech stack
- React Native with React Native for Web (Expo, Expo Router)
- Google OAuth 2.0 (PKCE flow) through Supabase Auth
- Supabase Postgres for user profiles and roles
- Netlify for hosting

## Features
- Google sign-in button, loading state and error handling
- Domain validation with the exact error message from the brief
- Protected dashboard, with no direct URL access without login
- Logout
- Bonus: Admin/User roles, user data stored in the database, protected routes

## Setup

Requirements: Node.js (LTS), a Supabase project and a Google Cloud project.

1. Install the dependencies:
   ```bash
   npm install
   npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar react-dom react-native-web @expo/metro-runtime @supabase/supabase-js expo-secure-store expo-web-browser react-native-url-polyfill
   ```
2. **Database:** in the Supabase SQL Editor, run all of `supabase/schema.sql`.
3. **Google:** in Google Cloud, open Google Auth Platform and create an OAuth client of type **Web application**. Add the callback URL shown in Supabase (Authentication > Providers > Google) as an authorised redirect URI. Paste the client ID and secret into Supabase and enable Google. Turn off the Email provider so Google is the only way to sign in.
4. **Redirect URLs:** in Supabase under Authentication > URL Configuration, set the Site URL and add these redirect URLs:
   - `http://localhost:8081`
   - your deployed site URL
   - `domainlogin://auth` (mobile builds)
   - `exp://**` (only while testing in Expo Go; remove it afterwards)
5. **Environment:** copy `.env.example` to `.env` and fill in:
   ```
   EXPO_PUBLIC_SUPABASE_URL=
   EXPO_PUBLIC_SUPABASE_ANON_KEY=
   EXPO_PUBLIC_ALLOWED_DOMAIN=hbplus.fit
   ```
6. **Run:**
   ```bash
   npx expo start
   ```
   Press `w` for web, `a` for Android or `i` for iOS.

### Changing the allowed domain
Update `EXPO_PUBLIC_ALLOWED_DOMAIN` in `.env` and in the `allowed_email` function in `supabase/schema.sql`, then run that function again in the SQL Editor.

### Making a user an admin
Everyone starts as `user`. After the person has signed in once, run in the SQL Editor:
```sql
update public.profiles set role = 'admin' where email = 'someone@hbplus.fit';
```

## Deploy to Netlify
Import the GitHub repo and add the three `EXPO_PUBLIC_` variables in the Netlify settings. `netlify.toml` sets the build command (`npx expo export -p web`), the publish folder (`dist`) and the redirect rule for page refreshes. After deploying, add the site URL to Supabase's Site URL and Redirect URLs.

## Authentication flow
1. The user taps **Login with Google**. The app starts OAuth 2.0 with PKCE through Supabase.
2. On web, the browser goes to Google and comes back to the app. On mobile, a secure browser session opens and the returned code is exchanged for a session.
3. The app checks the email domain.
   - Allowed domain: the user is sent to the dashboard.
   - Any other domain: the session is discarded and the page shows "Access restricted. Please login using your official domain email."

## How domain restriction works
The domain is checked in two places, so changing the app's code cannot bypass it.
- **App:** the part after `@` must equal the allowed domain exactly. This rejects lookalikes such as `name@hbplus.fit.example.com` or `name@nothbplus.fit`.
- **Database:** a trigger creates a profile only for allowed emails, and row level security checks the domain in the signed token before returning any data. A rejected account may still appear in Supabase's auth user list, but it can read nothing.

## Roles and protected routes
- Users have the role `user` or `admin`. Admins see all members on the dashboard, and users see only their own role.
- Clients can only read `profiles`. They cannot insert, update or delete, so nobody can promote themselves.
- `Stack.Protected` in `app/_layout.tsx` blocks `/dashboard` unless the user is signed in, and signed-in users who open the login page are redirected to the dashboard.

## Tokens and state
- The session lives in a React context (`src/auth.tsx`) that reacts to Supabase auth events.
- Mobile stores the session in SecureStore (Keychain or Keystore), split into chunks to fit its size limit. Web uses Supabase's default storage (localStorage).
- Tokens refresh automatically. Only the public anon key is in the app, and no secrets are committed to the repo.

## Project structure
```
app/
  _layout.tsx      route guards
  index.tsx        login page
  auth.tsx         landing page after Google login
  dashboard.tsx    protected dashboard
src/
  auth.tsx         auth state, sign in and sign out
  domain.ts        allowed-domain rule and error message
  supabase.ts      Supabase client
  storage.ts       secure token storage for mobile
  ui.tsx           shared button, loader and colors
supabase/
  schema.sql       tables, trigger and security policies
```