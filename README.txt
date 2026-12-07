Vocabulary Builder Cloud Edition (Supabase)

IMPORTANT: Before deploying, open your OLD installed iPhone app and export your words from Stats > Export JSON. Save that backup somewhere safe. Updating the application does NOT automatically migrate old local words.

Upload these seven files into the root of your existing GitHub Pages repository, replacing matching names: index.html, style.css, app.js, storage.js, sw.js, manifest.webmanifest, icon.svg.

Sign in with your Supabase Authentication email/password. Your vocabulary is now saved to Supabase public.vocabulary, protected by your existing RLS policies. Open Stats > Import JSON and select the previously exported backup to merge existing words into cloud. Test by adding a word, closing and reopening the app, and checking it on another device.

The Supabase publishable key is safe in browser code ONLY when RLS and auth are correctly configured. NEVER place a service_role or secret key in this repository.

This cloud version requires internet for sign-in and reading/writing vocabulary; offline editing is not supported. Browser session credentials are stored in localStorage; avoid using shared devices. If the app is reinstalled or browser data cleared, sign in again. Original local vocabulary is not deleted by this release.

If a login or data request fails, verify Email authentication, the vocabulary table and its RLS SELECT/INSERT/UPDATE/DELETE policies, and the project URL/key. Do not share your password.
