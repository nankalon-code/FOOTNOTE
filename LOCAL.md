# Footnote local preview

Run `node server.cjs` using Node 24 in this folder. Visit http://127.0.0.1:4188/.
Open the private shortcut in `../.footnote-local/Open studio.html`. Keep that directory private. It stores the database, reader accounts and editor credentials. Stop the server and back up the directory before migrating it. The source archive does not contain database edits.

## Publishing

- Homepage & issue edits the introduction and founders’ note immediately on save. Attach a PDF up to 16 MB, then tick Publish and save to offer a download. Replacing the PDF hides it until you publish again. One issue PDF is supported at a time. Keep copies of earlier issues elsewhere.
- Stories & collaborations manages the photo notebook, long reads, collaborators and credits. Choose Add new to start a draft. Use blank lines between paragraphs. Start a paragraph with ## and a space for headings, > for pull quotes or ~ for a margin note. Add a photograph up to 3 MB and include a description and credit. Tap the image to place up to three numbered links to the first three headings. Pins near the right edge move the headline below the photo. Save with Publish ticked to show a story in Projects. The newest created published story appears on Home. Untick Publish and save to withdraw. Dates are labels, without scheduling.
- Japan credits changes project titles, credits and introductions. The Kyoto artwork and text summaries are bundled. Other local project files are excluded from Git. Local collaboration artwork requires clearance before release.
- Reader inbox lets you review and withdraw letters. Product drafts stay private. No checkout is active.

Refresh the reader page after editing. The sample notebook and initial project content ship in the source. With no local server, the static preview has no submission, sign-in or publishing features.

## Reader accounts

Choose Sign in and then Create an account. Use a unique password. There is no email or password recovery in this preview. A completion stamp is recorded when a signed-in reader marks a piece read or finishes a puzzle. Days use the time zone at registration. A missed calendar day resets the current streak. Completions are personal records based on browser events, unsuitable for competitive rewards.

The default server accepts only local connections. For hosted mode see README.md. Never publish the entire source directory as a static site. Public launch needs hosted storage, backups, HTTPS, account recovery, moderation and a privacy review. Test separately using PORT and FOOTNOTE_DATA set to an unused port and a fresh private directory.
