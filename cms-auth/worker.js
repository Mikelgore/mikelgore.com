// Decap CMS GitHub OAuth proxy for mikelgore.com.
// Secrets (Worker settings, never in code): GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET
// Variable: ALLOWED_DOMAINS, comma separated hostnames allowed to receive a token.
const ALLOWED_DEFAULT = "mikelgore.com,www.mikelgore.com,feature-decap-admin-mikelgore-com.mikel-goretech.workers.dev";

function allowedHosts(env) {
  return (env.ALLOWED_DOMAINS || ALLOWED_DEFAULT).split(",").map(s => s.trim()).filter(Boolean);
}
function hostAllowed(env, host) {
  return allowedHosts(env).some(p => p.startsWith("*.") ? host.endsWith(p.slice(1)) && host !== p.slice(2) : host === p);
}
function randomState() {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  return [...b].map(x => x.toString(16).padStart(2, "0")).join("");
}
function callbackPage(env, status, content) {
  const message = "authorization:github:" + status + ":" + JSON.stringify(content);
  const allowed = JSON.stringify(allowedHosts(env));
  const html = `<!doctype html><html><body><script>
(function () {
  var allowed = ${allowed};
  var message = ${JSON.stringify(message)};
  function receive(e) {
    var host;
    try { host = new URL(e.origin).hostname; } catch (_) { return; }
    var ok = allowed.some(function (p) {
      return p.indexOf("*.") === 0 ? host.endsWith(p.slice(1)) && host !== p.slice(2) : host === p;
    });
    if (!ok || e.source !== window.opener) return;
    window.opener.postMessage(message, e.origin);
    window.removeEventListener("message", receive, false);
    window.close();
  }
  window.addEventListener("message", receive, false);
  if (window.opener) window.opener.postMessage("authorizing:github", "*");
})();
</script><p>Completing sign-in. You can close this window.</p></body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/") return new Response("mikelgore.com CMS auth", { headers: { "Cache-Control": "no-store" } });
    if (url.pathname === "/auth") {
      const provider = url.searchParams.get("provider");
      if (provider && provider !== "github") return callbackPage(env, "error", { error: "unsupported provider" });
      const siteId = url.searchParams.get("site_id") || "";
      if (siteId && !hostAllowed(env, siteId)) return callbackPage(env, "error", { error: "site not allowed" });
      if (!env.GITHUB_CLIENT_ID) return callbackPage(env, "error", { error: "auth not configured" });
      const state = randomState();
      const authorize = new URL("https://github.com/login/oauth/authorize");
      authorize.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
      authorize.searchParams.set("redirect_uri", url.origin + "/callback");
      authorize.searchParams.set("state", state);
      return new Response(null, {
        status: 302,
        headers: {
          Location: authorize.toString(),
          "Set-Cookie": `oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`,
          "Cache-Control": "no-store",
        },
      });
    }
    if (url.pathname === "/callback") {
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state") || "";
      const cookie = request.headers.get("Cookie") || "";
      const match = cookie.match(/(?:^|;\s*)oauth_state=([a-f0-9]+)/);
      if (!code || !match || match[1] !== state) return callbackPage(env, "error", { error: "invalid oauth state" });
      if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) return callbackPage(env, "error", { error: "auth not configured" });
      const res = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: url.origin + "/callback" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.access_token) return callbackPage(env, "error", { error: data.error_description || data.error || "token exchange failed" });
      return callbackPage(env, "success", { token: data.access_token, provider: "github" });
    }
    return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  },
};
