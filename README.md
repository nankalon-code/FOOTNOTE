# Footnote and Footnote Studio

One Node 24 server runs the reader website, the editor at /studio.html and the API. Both interfaces call the same server. Hosted PostgreSQL or local SQLite stores stories, photographs, the current magazine PDF, letters, accounts and streaks. Local SQLite works with Node 24 alone. Use npm ci for PostgreSQL and the full test suite.

## Run locally

1. Install Node 24. In Terminal, open the folder containing server.cjs and run `node server.cjs`. Keep Terminal open.
2. Visit http://127.0.0.1:4188/ and open the private shortcut `../.footnote-local/Open studio.html` in your file manager. To show hidden folders press Command + Shift + period.
3. Save a change, refresh the reader page and check it. Stop the server with Control + C. Restart in the same directory to reopen the same database. A new checkout in the same parent directory shares that database by default. Set FOOTNOTE_DATA to a fresh private directory for isolated tests.

Keep the shortcut, key and database private. The shortcut is for this computer only. See [Studio instructions](LOCAL.md) for writing and publishing.

## Test the backend

Run `node --test backend.test.cjs` on Node 24. The test uses a temporary SQLite database and checks sign-up, login, private messages and editor uploads across a restart.

Open Contact in the footer or visit /#contact. Send a test message, then unlock Studio and select Private messages to load the latest 100. Contact messages are stored separately from reader letters and cannot be published from Studio. Older messages remain in SQLite. There are no automatic email notifications. Reply manually using the address shown. The contact endpoint accepts up to 20 messages per minute across this server.

## Free hosting with Render and Neon

1. Create a dedicated empty project on [Neon Free](https://console.neon.tech/). Copy its pooled PostgreSQL connection string from Connect. Keep it private. Choose a region near the Render service.
2. Open [Render Blueprints](https://dashboard.render.com/blueprints), connect nankalon-code/FOOTNOTE and select the branch containing this render.yaml. The service follows the Blueprint branch. Check that the only resource is one Free web service, with no disk or paid add-ons. Use a free workspace with no payment method to avoid overages.
3. Enter the connection string as DATABASE_URL in Render. Apply the Blueprint. The app creates tables automatically. Render generates FOOTNOTE_STUDIO_KEY. Save it privately from Environment. Never paste secrets in chat, URLs or Git. Rotate the key in Render to revoke access.
4. Open the assigned HTTPS URL and test /health, /#account and /#contact. Open /studio.html and unlock with the Studio key. Verify private messages and draft uploads. Use Manual Deploy for future code updates.
5. Monitor [Render Free limits](https://render.com/docs/free) and [Neon Free quotas](https://neon.com/pricing). Cold starts can take time. Photos and PDFs count toward database storage. Keep original files and backups. Free quotas can interrupt service.

For manual setup use Node 24, npm ci --omit=dev, node server.cjs, /health and the two private environment variables above. Use a fresh random 64-character alphanumeric Studio key. Hosted startup requires a database URL. Local previews use SQLite by default. For PostgreSQL tests run npm ci and set FOOTNOTE_TEST_PG=1 before node --test backend.test.cjs. This runs a temporary PGlite database and ignores DATABASE_URL.

Render supplies PORT and RENDER_EXTERNAL_URL. The app expects the selected Host and an HTTPS proxy setting X-Forwarded-Proto to https. For a custom domain, verify DNS and TLS in Render, then set FOOTNOTE_ORIGIN to the exact HTTPS origin without a path and restart. Use that domain for readers and Studio. Other hosts will return 403. If /health passes but the site returns 403, check the origin, forwarded protocol and host. Never disable those checks to fix a configuration mismatch.

[Web services](https://render.com/docs/web-services) · [Persistent disks](https://render.com/docs/disks) · [Environment variables](https://render.com/docs/environment-variables) · [Blueprint settings](https://render.com/docs/blueprint-spec)

## What moves online

GitHub carries code and bundled sample content. Your local preview and hosted service have separate databases. For a clean launch, enter approved material in hosted Studio. The Harajuku, Elsewhere and Kyoto pages ship with the site. Existing Studio edits, passwords and PDFs do not sync automatically. Never put a database in Git. Do not copy a preview database containing private drafts or test users to a public service. The sample photo notebook is visible on first start. You can withdraw it in Studio. Changes saved to hosted Studio require a reader refresh, not a Git push.

## Before inviting readers

- Confirm copyright and contributor approvals, remove samples as appropriate, publish privacy and moderation rules and decide how readers can request deletion.
- Configure and test independent encrypted backups. Use pg_dump for hosted PostgreSQL. Monitor storage as uploads are saved in the database.
- Add account recovery, individual editor roles, abuse protection and monitoring before opening registration at scale. The current editor uses one shared secret. Login throttling is process-wide. Streaks are personal trackers.
- Static hosting alone cannot run Studio.
