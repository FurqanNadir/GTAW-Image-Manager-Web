# g.frame Render keepalive (Cloudflare Worker)

This Worker calls the Render bot's `/ready` endpoint every five minutes. It only records success when the endpoint returns HTTP 200 and confirms:

- `ok: true`
- `gateway: "connected"`
- `heartbeat: "fresh"`

If Render is waking up or Discord is not ready, it retries up to four times with a 20-second delay.

## Deploy

1. Sign in to the Cloudflare dashboard.
2. Open **Workers & Pages** → **Create** → **Worker**.
3. Create a Worker named `gframe-render-keepalive`.
4. Deploy the Worker, then open **Edit code** and replace the starter code with `worker.js` from this directory.
5. Open **Settings** → **Triggers** → **Cron Triggers** and add:
   `*/5 * * * *`
6. Under **Settings** → **Variables and Secrets**, add a text variable:
   - Name: `RENDER_READY_URL`
   - Value: `https://gtaw-image-manager-bot.onrender.com/ready`
7. Save and deploy.

The schedule is also declared in `wrangler.toml` for deployments using Wrangler.

## Verify

- Open the Worker URL with a browser GET. It runs the same readiness check and returns JSON.
- Open the Worker **Logs** tab and confirm `event: "render_ready"`.
- Check Render logs for requests to `/ready` every five minutes.

A successful Worker invocation is not a guarantee of Render uptime. Render can still restart or suspend instances, and Cloudflare cron delivery is scheduled rather than a contractual uptime guarantee.
