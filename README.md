# Footnote Studio and Neon

The website and [Studio](https://www.footnoteofficial.studio/studio.html) use the same Vercel project. The build copies only reader and Studio assets to public/. Requests under /api/ use the same PostgreSQL handler on Render or Vercel. Only the server talks to Neon PostgreSQL. Local SQLite data stays on its own machine.

## Render backend with Vercel website

1. Create a dedicated Neon Postgres database. Keep the pooled connection string private.
2. Use render.yaml on main to provision the free Node web service. Set DATABASE_URL in Render. The Blueprint generates FOOTNOTE_STUDIO_KEY. Save it in a password manager. The origin is set to the official www site.
3. Confirm /health and /api/site on the assigned Render HTTPS URL. The health endpoint only confirms the process is up. The site endpoint checks the database.
4. For the Render service, set the destination of the /api/:path* rewrite in vercel.json to the assigned HTTPS URL followed by /api/:path*. Redeploy main and verify /api/site, reader sign-in and Studio on the official domain. Keep the database and key on Render only. A free instance can take time to wake up.

## Alternative all-Vercel API setup

1. In the Footnote project on Vercel, connect a dedicated Neon database through Storage. Enable it for Production only. The API uses the pooled DATABASE_URL or POSTGRES_URL. Keep preview deployments separate from production data.
2. Add FOOTNOTE_STUDIO_KEY as a sensitive production environment variable. Generate a unique 64-character random alphanumeric key in your password manager and keep it there. Never put credentials in a URL, client code, chat or Git. This key can only initialize the first owner. Rotating it does not reset existing staff passwords.
3. Deploy main on Node 24. The first database request automatically creates the fn_ tables and seeds the sample notebook and Japan projects. The database role needs schema creation permission. Existing edits survive redeployments. A missing database connection returns 503. Studio also requires the editor key.
4. Verify /api/site responds with the published stories, /api/editor rejects unsigned requests and /studio.html unlocks with the key. Use a private window to check publication and reader sign-in. If you change environment variables, redeploy.

## Editors and readers

At /studio.html open First time setting up Footnote and use the private setup key once to create the owner account. Keep the password safe. There is no email recovery yet. Never give employees the owner key.

As owner, open Team, choose a username and create an invitation. Give that employee the username and code privately. They select Use an invitation and choose a password of at least 12 characters. The code expires in 24 hours or on first use. Only invite trusted editors. They can edit and publish site content and moderate reader submissions. They cannot manage the team. Remove access to cancel an invitation or end all sessions for that editor. To replace an editor's lost credentials, remove the account and issue a fresh invitation. Sessions expire after eight hours. Sign out when finished.
 Reader accounts cannot publish. See [publishing instructions](LOCAL.md) for photo pins, credits and moderation. Studio saves changes to the connected database. Refresh the public site to see published edits. A GitHub push is only needed to change code or bundled artwork.

PDFs up to 16 MiB upload in parts. One current PDF is supported. Replacements stay private until published. Photos up to 3 MiB and the current issue use database storage. Monitor storage, configure backups and test restores before scaling. Reader streaks are personal trackers. Add individual staff accounts, account recovery, privacy and retention policies before wider promotion.

## Development

Run node server.cjs with Node 24 for a local SQLite preview. See LOCAL.md. No local content is copied to Neon automatically. Install dependencies with pnpm install and run pnpm test to test the production handler against temporary PostgreSQL in PGlite. Run node build.cjs to prepare static assets.
