// HLS proxy — makes cross-origin IPTV / M3U8 streams playable in the browser.
//
// Browsers block hls.js from fetching segments from IPTV hosts that don't send
// permissive CORS headers. This route fetches the playlist/segments server-side
// (no CORS restriction server-side), rewrites every internal URL back through
// this proxy, and streams the bytes back to the client with permissive headers.
//
// Usage:  /api/stream?url=<encoded absolute m3u8 or segment url>

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ALLOWED = ["http:", "https:"];

function rewriteUriAttribute(line: string, base: URL): string {
  return line.replace(/URI="([^"]+)"/g, (full, uri: string) => {
    try {
      const absolute = new URL(uri, base).toString();
      return `URI="/api/stream?url=${encodeURIComponent(absolute)}"`;
    } catch {
      return full;
    }
  });
}

/** Rewrite an .m3u8 manifest so every URL points back through the proxy. */
function rewritePlaylist(text: string, base: URL): string {
  return text
    .split(/\r?\n/)
    .map((raw) => {
      const line = raw.trim();
      if (!line) return raw;
      if (line.startsWith("#")) {
        // Rewrite URI= attributes inside #EXT-X-KEY, #EXT-X-MAP, etc.
        return line.includes('URI="') ? rewriteUriAttribute(line, base) : raw;
      }
      try {
        const absolute = new URL(line, base).toString();
        return `/api/stream?url=${encodeURIComponent(absolute)}`;
      } catch {
        return raw;
      }
    })
    .join("\n");
}

function isPlaylist(url: string, contentType: string): boolean {
  return (
    /\.m3u8(\?|$|#)/i.test(url) ||
    contentType.includes("mpegurl") ||
    contentType.includes("m3u")
  );
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const target = searchParams.get("url");
  if (!target) return new Response("Missing url", { status: 400 });

  let targetUrl: URL;
  try {
    targetUrl = new URL(target);
  } catch {
    return new Response("Invalid url", { status: 400 });
  }
  if (!ALLOWED.includes(targetUrl.protocol)) {
    return new Response("Unsupported protocol", { status: 400 });
  }

  // Forward range / user-agent so segments and adaptive requests behave.
  const fwd: Record<string, string> = {
    "user-agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
  };
  const range = request.headers.get("range");
  if (range) fwd["range"] = range;

  let upstream: Response;
  try {
    upstream = await fetch(targetUrl.toString(), {
      headers: fwd,
      cache: "no-store",
      redirect: "follow",
    });
  } catch {
    return new Response("Upstream unreachable", { status: 502 });
  }

  if (!upstream.ok && upstream.status !== 206) {
    return new Response(`Upstream error ${upstream.status}`, { status: 502 });
  }

  const contentType = upstream.headers.get("content-type") ?? "";

  // ---- Playlist: rewrite + serve as mpegurl ----
  if (isPlaylist(targetUrl.toString(), contentType)) {
    const text = await upstream.text();
    const rewritten = rewritePlaylist(text, targetUrl);
    return new Response(rewritten, {
      status: 200,
      headers: {
        "content-type": "application/vnd.apple.mpegurl",
        "cache-control": "no-cache, no-store, must-revalidate",
        "access-control-allow-origin": "*",
      },
    });
  }

  // ---- Segment / media: pipe bytes through ----
  const buf = Buffer.from(await upstream.arrayBuffer());
  const outType = contentType || "video/mp2t";
  const headers: Record<string, string> = {
    "content-type": outType,
    "access-control-allow-origin": "*",
    "cache-control": "public, max-age=31536000, immutable",
  };
  const len = upstream.headers.get("content-length");
  if (len) headers["content-length"] = len;
  return new Response(buf, { status: upstream.status, headers });
}
