export const config = { runtime: "edge" };

const UPSTREAM = "https://oloralibros.ai.studio";
const DRIVE_SYNC_URL =
  "https://script.google.com/macros/s/AKfycbyx9v1MMdwiqENmrFOsioZUsanAtRICqelf0AAZTmgk6PLn-UVgIf3wgIPP9jblpnw/exec";

export default async function handler(req) {
  const origin = req.headers.get("origin") || "*";
  const corsHeaders = {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers":
      "Content-Type, Authorization, X-User, X-Admin-Pin, X-Translator-Pass",
    "Vary": "Origin",
  };

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const incomingUrl = new URL(req.url);
  const rawPath = incomingUrl.searchParams.get("__path") || "";
  incomingUrl.searchParams.delete("__path");
  const cleanPath = rawPath ? `/${rawPath.replace(/^\/+/, "")}` : "/";
  const qs = incomingUrl.searchParams.toString();

  const targetUrl =
    cleanPath === "/drive-sync"
      ? `${DRIVE_SYNC_URL}${qs ? `?${qs}` : ""}`
      : `${UPSTREAM}${cleanPath}${qs ? `?${qs}` : ""}`;

  const headers = new Headers(req.headers);
  headers.delete("host");
  headers.delete("origin");
  headers.delete("referer");

  const body =
    req.method === "GET" || req.method === "HEAD"
      ? undefined
      : await req.arrayBuffer();

  const upstreamRes = await fetch(targetUrl, {
    method: req.method,
    headers,
    body,
    redirect: "follow",
  });

  const resHeaders = new Headers(upstreamRes.headers);
  for (const [k, v] of Object.entries(corsHeaders)) {
    resHeaders.set(k, v);
  }
  if (cleanPath.startsWith("/api/") || cleanPath === "/drive-sync") {
    resHeaders.delete("set-cookie");
  }

  return new Response(upstreamRes.body, {
    status: upstreamRes.status,
    statusText: upstreamRes.statusText,
    headers: resHeaders,
  });
}
