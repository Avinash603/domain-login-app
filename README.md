# Domain-restricted login

One React Native codebase (Expo) for Android, iOS and web. Google sign-in through Supabase, limited to `@hbplus.fit`.

## Setup
1. From the folder that holds these files:
   ```bash
   npx create-expo-app@latest app-base --template blank-typescript
   cp app-base/package.json app-base/tsconfig.json . && rm -rf app-base
   npm pkg set main=expo-router/entry
   npm install
   npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar react-dom react-native-web @expo/metro-runtime @supabase/supabase-js expo-secure-store expo-web-browser react-native-url-polyfill
   printf 'node_modules/\n.expo/\ndist/\n.env\n' > .gitignore
   ```
2. Create a Supabase project and run `supabase/schema.sql` in its SQL editor.
3. In Google Cloud, create an OAuth client of type **Web application**. Add the callback URL shown in Supabase under Authentication > Providers > Google as an authorised redirect URI. Paste the client ID and secret into Supabase. Turn off the Email provider.
4. In Supabase under Authentication > URL Configuration, set the Site URL and add these redirect URLs: `http://localhost:8081`, your Netlify URL, `domainlogin://auth`, and for Expo Go the `exp://.../--/auth` address of your machine (`exp://**` works while developing; remove it afterwards).
5. `cp .env.example .env`, fill in the values, then `npx expo start` (`w` web, `a` Android, `i` iOS).

## Deploy to Netlify
Import the repo, add the three `EXPO_PUBLIC_` variables in Netlify, and deploy. `netlify.toml` has the build settings.

## Authentication flow
"Login with Google" starts OAuth 2.0 with PKCE. Web redirects and returns to the app. Mobile opens a secure browser session, then exchanges the returned code for a session.

## How domain restriction works
- **App:** the part after `@` must equal the allowed domain exactly. Otherwise the session is discarded and the error is shown.
- **Database:** only allowed emails get a profile, and row level security checks the domain in the signed token. This holds even if someone modifies the app.

A rejected account still appears in Supabase's auth user list, but it can read no data.

## Roles and routes
Everyone starts as `user`. Admins (set by SQL) see all members. Clients cannot write to `profiles`. `Stack.Protected` blocks direct URL access to `/dashboard`.

## Tokens
Mobile stores the session in SecureStore (Keychain / Keystore). Web uses the Supabase default, localStorage. Tokens refresh automatically. Only the public anon key is in the app.

## Structure
`app/` screens and route guards, `src/` auth, storage, domain rule and UI, `supabase/` schema.
