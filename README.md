# Footnote and Footnote Studio

One Node 24 server runs the reader website, the editor at /studio.html and the API. Both interfaces call the same server. SQLite stores stories, photographs, the current magazine PDF, letters, accounts and streaks. No additional database, npm packages or payment account are required.

## Run on your Mac

1. Install Node 24. In Terminal, open the folder containing server.cjs and run `node server.cjs`. Keep Terminal open.
2. Visit http://127.0.0.1:4188/ and open the private shortcut `../.footnote-local/Open studio.html` in Finder. To show hidden folders press Command + Shift + period.
3. Save a change, refresh the reader page and check it. Stop the server with Control + C. Restart in the same directory to reopen the same database. A new checkout in the same parent directory shares that database by default. Set FOOTNOTE_DATA to a fresh private directory for isolated tests.

Keep the shortcut, key and database private. The shortcut is for this Mac only. See [Studio instructions](LOCAL.md) for writing and publishing.

## Connect one hosted instance

This is a staging setup. Hosting creates a reachable URL. Check permissions for all content before deployment. A paid web service and disk are required for this configuration. Review the price before confirming.

1. Sign in at [Render](https://dashboard.render.com/), connect GitHub and allow access to the FOOTNOTE repository. Create a new Blueprint using the review/editorial branch and render.yaml. Review the proposed service and disk. If you later merge to main, change the branch field too.
2. Generate a new Studio key in a password manager using 64 random letters and digits. Save it there. Enter it in Render as FOOTNOTE_STUDIO_KEY when prompted. Never put this value in a URL, the repository, client scripts, chat or a screenshot. Anyone holding it has full editing access. To revoke access, replace it in Render and restart the service.
3. Check the settings below. Only approve deployment when ready to pay for the service and expose the site. Automatic code deployment is disabled. Use Manual Deploy for later code updates.
4. Open the assigned HTTPS URL. Visit /studio.html on the same domain, enter the key and choose Unlock Studio. Lock Studio when finished. Reader sign-in is separate.
5. Make a test draft. Verify that another browser cannot see it. Publish a cleared test story, refresh the reader site and check it. Sign up with a test reader, save a story, restart the service and verify everything persists. Withdraw the test story.

### Manual settings if you skip the Blueprint

| Setting | Value |
| --- | --- |
| Service | Node web service, one instance |
| Branch | review/editorial |
| Build | node --check server.cjs && node --check members.cjs |
| Start | node server.cjs |
| NODE_VERSION | 24.x |
| Persistent disk | Mount at /var/data before first start |
| FOOTNOTE_DATA | /var/data |
| FOOTNOTE_STUDIO_KEY | Private random value as above |
| Health check | /health |

Render supplies PORT and RENDER_EXTERNAL_URL. The app expects the selected Host and an HTTPS proxy setting X-Forwarded-Proto to https. For a custom domain, verify DNS and TLS in Render, then set FOOTNOTE_ORIGIN to the exact HTTPS origin without a path and restart. Use that domain for readers and Studio. Other hosts will return 403. If /health passes but the site returns 403, check the origin, forwarded protocol and host. Never disable those checks to fix a configuration mismatch.

[Web services](https://render.com/docs/web-services) · [Persistent disks](https://render.com/docs/disks) · [Environment variables](https://render.com/docs/environment-variables) · [Blueprint settings](https://render.com/docs/blueprint-spec)

## What moves online

GitHub carries code and bundled sample content. Your Mac and hosted service have separate databases. For a clean launch, enter approved material in hosted Studio. The Harajuku, Elsewhere and Kyoto pages ship with the site. Existing Studio edits, passwords and PDFs do not sync automatically. Never put a database in Git. Do not copy a preview database containing private drafts or test users to a public service. The sample photo notebook is visible on first start. You can withdraw it in Studio. Changes saved to hosted Studio require a reader refresh, not a Git push.

## Before inviting readers

- Confirm copyright and contributor approvals, remove samples as appropriate, publish privacy and moderation rules and decide how readers can request deletion.
- Configure and test independent encrypted off-site SQLite backups. For a consistent backup use SQLite's backup command or stop all writers before copying the database. Test a restore in isolation. Monitor free disk space because uploads are stored inside SQLite.
- Add account recovery, individual editor roles, abuse protection and monitoring before opening registration at scale. The current editor uses one shared secret. Login throttling is process-wide. Streaks are personal trackers.
- This deployment has one database on one disk. Do not add replicas sharing separate local files. Static hosting alone cannot run Studio.
