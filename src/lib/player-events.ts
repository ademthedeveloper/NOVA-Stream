// Player event bridge.
// Normalizes postMessage events from every cooperative provider (Peachify,
// VidAPI, VidPhantom-style) into one shape, and posts control commands back.

import { PROVIDERS } from "./providers";

/** Origins we accept player events from (postMessage providers only). */
export const PLAYER_ORIGINS = new Set(
  PROVIDERS.filter((p) => p.supportsProgressEvents).map((p) => p.origin)
);

export interface NormalizedEvent {
  /** playback status keyword */
  status?: string;
  /** current position in seconds */
  time?: number;
  /** total duration in seconds */
  duration?: number;
  /** the player signalled it is ready/playing */
  ready?: boolean;
  /** the media finished */
  ended?: boolean;
}

/**
 * Parse a raw message payload from any supported provider into a normalized
 * event. Tolerates the VidAPI shape (`data.data.player_*`), the VidPhantom /
 * generic shape (`data.data.{event,currentTime,duration}`) and Peachify's
 * flat shape.
 */
export function parsePlayerEvent(raw: unknown): NormalizedEvent | null {
  if (!raw || typeof raw !== "object") return null;
  const d = raw as Record<string, unknown>;

  const inner = (d.data ?? d.payload ?? d) as Record<string, unknown>;

  const statusRaw =
    (inner.player_status as string) ??
    (inner.event as string) ??
    (d.event as string) ??
    (d.player_status as string) ??
    (d.type as string);
  const status = String(statusRaw ?? "").toLowerCase();

  const time = Number(
    (inner.player_progress as number) ??
      (inner.currentTime as number) ??
      (inner.time as number) ??
      (inner.position as number) ??
      (d.player_progress as number) ??
      (d.currentTime as number) ??
      -1
  );
  const duration = Number(
    (inner.player_duration as number) ??
      (inner.duration as number) ??
      (d.player_duration as number) ??
      (d.duration as number) ??
      -1
  );

  const readyKeywords = ["playing", "play", "ready", "canplay", "loaded"];
  const endedKeywords = ["ended", "completed", "complete", "finished"];

  return {
    status,
    time: time >= 0 ? time : undefined,
    duration: duration > 0 ? duration : undefined,
    ready: readyKeywords.includes(status),
    ended: endedKeywords.includes(status),
  };
}

/**
 * Post a control command to the embedded player iframe. Sent to the provider
 * origin (and "*" as a fallback) so cooperative providers can honour it.
 */
export function sendCommand(
  iframe: HTMLIFrameElement | null,
  origin: string,
  command: string,
  extra: Record<string, unknown> = {}
): void {
  if (!iframe?.contentWindow) return;
  const message = { type: command, event: command, ...extra };
  try {
    iframe.contentWindow.postMessage(message, origin);
    iframe.contentWindow.postMessage(message, "*");
  } catch {
    /* cross-origin postMessage may throw — ignore */
  }
}

/** Format seconds as M:SS or H:MM:SS. */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const s = Math.floor(seconds % 60);
  const m = Math.floor((seconds / 60) % 60);
  const h = Math.floor(seconds / 3600);
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}
