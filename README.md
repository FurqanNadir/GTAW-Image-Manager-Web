# g.frame — GTAW Image Manager

A small Discord utility: post an image in the configured channel and receive hosted links in your DMs.

## Workflow
- A server manager runs `/setup` and chooses one text channel.
- PNG, JPEG, WebP and GIF attachments are uploaded automatically.
- Users receive direct image URLs and BBCode in a private DM.
- `/disable` turns off image processing for that server.

No approval roles, review queue, context-menu action or upload threads.

## Private admin dashboard
The homepage includes an admin panel. Sign in with Discord OAuth. The API checks the Discord ID against `ADMIN_DISCORD_USER_IDS` before returning system-wide totals or allowing image deletion.

The dashboard shows total image count, tracked original file size, unique uploaders, provider link counts and searchable upload history.

## GitHub Pages
URL: `https://furqannadir.github.io/GTAW-Image-Manager-Web/`

Build variables:
- `VITE_API_URL` — API base URL (without trailing slash).
- `VITE_DISCORD_CLIENT_ID` — Discord application ID.

## Backend OAuth
Configure the Discord OAuth redirect URI as:
`https://gtaw-image-manager-backend.vercel.app/api/auth/callback`

Set backend `FRONTEND_URL` to the frontend's origin. The dashboard uses an HttpOnly cookie; cross-site cookie restrictions can prevent persistence between GitHub Pages and Vercel. For dependable admin login, host the frontend and API under the same custom site or proxy the API through that site.

## Development
```bash
npm --prefix frontend install
npm --prefix frontend run dev
npm --prefix frontend run build
```
