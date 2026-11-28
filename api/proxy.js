export const config = { runtime: "edge" };

const UPSTREAM = "https://ais-pre-3kkxdnv525vwpljq7ds3xp-716494905771.us-west2.run.app";

export default async function handler(req) {
  const origin = req.headers.get("origin") || "*";
  const corsHeaders = {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-User, X-Admin-Pin, X-Translator-Pass",
    "Vary": "Origin",
  };

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const incomingUrl = new URL(req.url);
  const targetUrl = `${UPSTREAM}${incomingUrl.pathname}${incomingUrl.search}`;

  const headers = new Headers(req.headers);
  headers.delete("host");
  headers.delete("origin");
  headers.delete("referer");

  const upstreamRes = await fetch(targetUrl, {
    method: req.method,
    headers,
    body: req.method === "GET" || req.method === "HEAD" ? undefined : req.body,
    redirect: "follow",
  });

  const resHeaders = new Headers(upstreamRes.headers);
  for (const [k, v] of Object.entries(corsHeaders)) resHeaders.set(k, v);
  if (incomingUrl.pathname.startsWith("/api/")) {
    resHeaders.delete("set-cookie");
  }

  return new Response(upstreamRes.body, {
    status: upstreamRes.status,
    statusText: upstreamRes.statusText,
    headers: resHeaders,
  });
}
