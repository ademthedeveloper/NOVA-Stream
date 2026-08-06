// ============================================================================
//  Supabase configuration (FREE accounts + cross-device watchlist sync)
// ============================================================================
//
//  👉 PASTE YOUR SUPABASE KEYS HERE (between the quotes).
//  This is a normal code file — it will NOT get deleted like .env does.
//
//  These are the PUBLIC "anon" keys. They are safe to put in the browser
//  (security comes from Row Level Security, NOT from keeping them secret).
//  NEVER put the "service_role" key here — that one is private.
//
//  HOW TO GET THEM (free, no card):
//   1. Go to https://supabase.com → create a free project.
//   2. Run the SQL in  src/lib/supabase/schema.sql  (SQL Editor → paste → Run).
//   3. Open  Settings (⚙️ bottom-left) → API.
//        • "Project URL"      → paste as SUPABASE_URL
//        • "anon public" key  → paste as SUPABASE_ANON_KEY
//
//  You can also override these with the env vars
//  NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY (e.g. on Vercel).
// ============================================================================

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || ""; // e.g. "https://abcdxyz.supabase.co"

export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}
