// ============================================================================
//  Supabase configuration (FREE accounts + cross-device watchlist sync)
// ============================================================================
//
//  Your project's PUBLIC "anon" keys are set below as defaults. These are safe
//  to use in the browser — your data is protected by Row Level Security (the
//  SQL in src/lib/supabase/schema.sql), NOT by keeping these secret.
//  (Never put the "service_role" key anywhere in the app — that one is private.)
//
//  To switch projects later, either edit the values below or set the env vars
//  NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY (e.g. on Vercel).
// ============================================================================

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://oieqtjxloqgmkmsfggsv.supabase.co";

export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9pZXF0anhsb3FnbWttc2ZnZ3N2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYwMzU5MDAsImV4cCI6MjEwMTYxMTkwMH0.n2-earSEC5cypratiR1YF25p3VJdxmd9-vg59C13VK0";

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}
