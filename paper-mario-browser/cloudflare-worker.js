const OWNER = "biggienoobie";
const REPO = "biggienoobieproject";
const FILE_PATH = "paper-mario-browser/data/devmode-pending.json";
const ALLOWED_ORIGINS = new Set(["https://biggienoobie.github.io"]);

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.has(origin) ? origin : "null",
    "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-DevMode-Key",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}
function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...cors(origin) }
  });
}
function encodeBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}
function decodeBase64(value) {
  const binary = atob(value.replace(/\s/g, ""));
  const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
async function github(path, token, options = {}) {
  const response = await fetch("https://api.github.com/repos/" + OWNER + "/" + REPO + "/contents/" + path, {
    ...options,
    headers: {
      "Accept": "application/vnd.github+json",
      "Authorization": "Bearer " + token,
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      "User-Agent": "Chroniques-DevMode-Sync",
      ...(options.headers || {})
    }
  });
  return response;
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      if (!ALLOWED_ORIGINS.has(origin)) return new Response("Forbidden", { status: 403 });
      return new Response(null, { status: 204, headers: cors(origin) });
    }
    if (!ALLOWED_ORIGINS.has(origin)) return json({ error: "Origin not allowed" }, 403, origin);
    if (!env.GITHUB_TOKEN || !env.DEVMODE_KEY) return json({ error: "Worker secrets are not configured" }, 503, origin);
    if (request.headers.get("X-DevMode-Key") !== env.DEVMODE_KEY) return json({ error: "Unauthorized" }, 401, origin);
    const url = new URL(request.url);
    if (url.pathname !== "/pending") return json({ error: "Not found" }, 404, origin);

    if (request.method === "GET") {
      const remote = await github(FILE_PATH, env.GITHUB_TOKEN);
      if (remote.status === 404) return json({ format: "chroniques-devmode-pending-v1", pending: {} }, 200, origin);
      if (!remote.ok) return json({ error: "GitHub read failed", status: remote.status }, 502, origin);
      const file = await remote.json();
      try {
        return json(JSON.parse(decodeBase64(file.content)), 200, origin);
      } catch {
        return json({ error: "Pending file is not valid JSON" }, 500, origin);
      }
    }

    if (request.method === "PUT") {
      let payload;
      try { payload = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400, origin); }
      if (!payload || payload.format !== "chroniques-devmode-pending-v1" || typeof payload.pending !== "object") {
        return json({ error: "Unsupported pending format" }, 400, origin);
      }
      const existing = await github(FILE_PATH, env.GITHUB_TOKEN);
      let sha;
      if (existing.ok) sha = (await existing.json()).sha;
      else if (existing.status !== 404) return json({ error: "GitHub read before write failed", status: existing.status }, 502, origin);
      const body = {
        message: "DevMode: synchronize pending database records",
        content: encodeBase64(JSON.stringify(payload, null, 2)),
        ...(sha ? { sha } : {})
      };
      const saved = await github(FILE_PATH, env.GITHUB_TOKEN, { method: "PUT", body: JSON.stringify(body) });
      if (!saved.ok) return json({ error: "GitHub write failed", status: saved.status, detail: await saved.text() }, 502, origin);
      const result = await saved.json();
      return json({ ok: true, commit: result.commit?.sha || null }, 200, origin);
    }
    return json({ error: "Method not allowed" }, 405, origin);
  }
};
