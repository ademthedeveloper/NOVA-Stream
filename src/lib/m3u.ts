// M3U / M3U8 playlist parser for live IPTV channels.
// Extracts tvg-id (debug only), tvg-name (title), tvg-logo, group-title and
// the stream URL from the line following each #EXTINF directive.

export interface LiveChannel {
  id: string;
  title: string;
  logo: string;
  group: string;
  url: string;
}

export function parseM3U(text: string): LiveChannel[] {
  const lines = text.split(/\r?\n/);
  const channels: LiveChannel[] = [];
  let current: Partial<LiveChannel> | null = null;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    if (line.startsWith("#EXTINF")) {
      const attrs: Record<string, string> = {};
      const re = /([a-zA-Z0-9_-]+)="([^"]*)"/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(line)) !== null) {
        attrs[m[1].toLowerCase()] = m[2];
      }
      const comma = line.lastIndexOf(",");
      const fallback = comma !== -1 ? line.slice(comma + 1).trim() : "";
      current = {
        id: attrs["tvg-id"] ?? "",
        title: attrs["tvg-name"] ?? fallback ?? "Untitled",
        logo: attrs["tvg-logo"] ?? "",
        group: attrs["group-title"] ?? "Uncategorized",
      };
    } else if (line.startsWith("#")) {
      // #EXTM3U / #EXTGRP / etc. — ignore, keep scanning for the URL.
      continue;
    } else if (current) {
      current.url = line;
      if (current.url) channels.push(current as LiveChannel);
      current = null;
    }
  }
  return channels;
}
