const DEFAULT_READY_URL = "https://gtaw-image-manager-bot.onrender.com/ready";
const MAX_ATTEMPTS = 4;
const RETRY_DELAY_MS = 20_000;
const REQUEST_TIMEOUT_MS = 15_000;

export default {
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(runKeepalive(env));
  },

  // Allows a manual smoke test from the Worker URL after deployment.
  async fetch(request, env) {
    if (request.method !== "GET") {
      return new Response("Method not allowed", { status: 405 });
    }

    const result = await runKeepalive(env);
    return Response.json(result, { status: result.ok ? 200 : 503 });
  },
};

async function runKeepalive(env) {
  const target = env.RENDER_READY_URL || DEFAULT_READY_URL;
  let lastResult = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(target, {
        method: "GET",
        headers: {
          "accept": "application/json",
          "cache-control": "no-cache",
          "user-agent": "gframe-cloudflare-keepalive/1.0",
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        cf: { cacheTtl: 0, cacheEverything: false },
      });

      const body = await response.json().catch(() => null);
      const ready =
        response.ok &&
        body?.ok === true &&
        body?.gateway === "connected" &&
        body?.heartbeat === "fresh";

      lastResult = {
        ok: ready,
        attempt,
        httpStatus: response.status,
        gateway: body?.gateway ?? null,
        heartbeat: body?.heartbeat ?? null,
        checkedAt: new Date().toISOString(),
      };

      console.log(JSON.stringify({
        event: ready ? "render_ready" : "render_not_ready",
        ...lastResult,
      }));

      if (ready) return lastResult;
    } catch (error) {
      lastResult = {
        ok: false,
        attempt,
        error: error instanceof Error ? error.message : String(error),
        checkedAt: new Date().toISOString(),
      };

      console.log(JSON.stringify({
        event: "render_request_failed",
        ...lastResult,
      }));
    }

    if (attempt < MAX_ATTEMPTS) {
      await sleep(RETRY_DELAY_MS);
    }
  }

  console.log(JSON.stringify({
    event: "keepalive_exhausted",
    target,
    ...lastResult,
  }));

  return {
    ok: false,
    attempts: MAX_ATTEMPTS,
    target,
    lastResult,
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
