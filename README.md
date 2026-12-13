# MASHMALLOW SMP — GitHub Pages site

This folder is a **public, static-only** website package for MASHMALLOW SMP.

It contains the server introduction, joining guide, rules, voting links, wiki/tutorial pages, and visual assets. It intentionally does **not** contain the Node.js backend, admin token, bridge key, `.env` files, databases, or passwords.

## Publish on GitHub Pages

1. Create a new GitHub repository for this site (for GitHub Free, the repository must be public).
2. Upload the contents of this folder, including the `site/` folder and `.github/` folder.
3. Push to the `main` branch.
4. Open **Settings → Pages** and choose **GitHub Actions** if GitHub asks for a publishing source.
5. Wait for the `Deploy static site to GitHub Pages` workflow to finish.

The published version is intentionally static. The home page performs a public, client-side server check through mcstatus.io; the bridge, admin editing, and automatic player data remain on the backend host and are not included here.

Never upload `.env`, `bridge.key`, access tokens, passwords, or database files.

