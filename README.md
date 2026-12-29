# g.frame — GTAW Image Manager

Public product and install page for a Discord image-hosting utility.

## Workflow

1. Add the bot to a Discord server.
2. A member with **Manage Server** runs `/setup` and selects one text channel.
3. Members post image attachments in that channel.
4. PNG, JPEG, WebP and GIF files are sent to Cloudinary and ImgBB.
5. The uploader receives hosted URLs and BBCode by DM.

No approvals, role selection, thread creation or public link replies.

## Admin dashboard

The public homepage contains a private admin section. Sign-in uses Discord OAuth; only IDs listed in the backend `ADMIN_DISCORD_USER_IDS` can access global metrics and image deletion. Provider delete tokens remain server-side.

## Deploy

This repository is built with Vite and deployed to GitHub Pages.

Project URL: `https://furqannadir.github.io/GTAW-Image-Manager-Web/`

Build configuration:
- `VITE_DISCORD_CLIENT_ID` — Discord application ID.
- `VITE_API_URL` — deployed backend base URL (no trailing slash).

Backend OAuth must redirect to:
`https://YOUR-BACKEND.vercel.app/api/auth/callback`

Backend `FRONTEND_URL` must be:
`https://furqannadir.github.io/GTAW-Image-Manager-Web/`

The API must allow credentialed CORS from the exact GitHub Pages origin. Because the dashboard uses an HttpOnly session cookie across the API and GitHub Pages domains, configure the browser cookie as Secure + SameSite=None and ensure the API responds with Access-Control-Allow-Credentials.

## Development

```bash
npm --prefix frontend install
npm --prefix frontend run dev
npm --prefix frontend run build
```

The Discord Gateway bot is hosted as a persistent service separately from the Vercel API.
