"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  MoreHorizontal,
  Loader2,
  Eye,
  EyeOff,
  Check,
  Play,
} from "lucide-react";
import { useAuth, type OAuthProvider } from "@/components/providers/auth-provider";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

const SYNC_FEATURES = [
  "Continue Watching",
  "Watch History",
  "Favorites",
  "Custom Lists",
  "Profiles",
  "Watch Progress",
];

const SOCIALS: { id: OAuthProvider; label: string; logo: React.ReactNode; className: string }[] = [
  {
    id: "google",
    label: "Continue with Google",
    className: "bg-white text-gray-900 hover:shadow-[0_10px_30px_-8px_rgba(255,255,255,0.4)]",
    logo: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
      </svg>
    ),
  },
  {
    id: "discord",
    label: "Continue with Discord",
    className: "bg-[#5865F2] text-white hover:shadow-[0_10px_30px_-8px_rgba(88,101,242,0.6)]",
    logo: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
        <path d="M20.317 4.369a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.211.375-.444.864-.608 1.249a18.27 18.27 0 0 0-5.487 0 12.6 12.6 0 0 0-.617-1.25.077.077 0 0 0-.079-.036A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.009c.12.099.245.198.372.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.331c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.419 0 1.333-.946 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.419 0 1.333-.946 2.418-2.157 2.418z" />
      </svg>
    ),
  },
  {
    id: "apple",
    label: "Continue with Apple",
    className: "bg-black text-white border border-white/15 hover:shadow-[0_10px_30px_-8px_rgba(255,255,255,0.25)]",
    logo: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
        <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
      </svg>
    ),
  },
  {
    id: "github",
    label: "Continue with GitHub",
    className: "bg-[#0d1117] text-white border border-white/15 hover:shadow-[0_10px_30px_-8px_rgba(255,255,255,0.2)]",
    logo: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
        <path d="M12 .5C5.37.5 0 5.78 0 12.292c0 5.211 3.438 9.63 8.205 11.188.6.111.82-.254.82-.567 0-.28-.01-1.022-.015-2.005-3.338.711-4.042-1.582-4.042-1.582-.546-1.361-1.335-1.725-1.335-1.725-1.087-.731.084-.716.084-.716 1.205.082 1.838 1.215 1.838 1.215 1.07 1.803 2.809 1.282 3.495.981.108-.763.417-1.282.76-1.577-2.665-.295-5.466-1.309-5.466-5.827 0-1.287.465-2.339 1.235-3.164-.135-.295-.54-1.494.105-3.116 0 0 1.005-.315 3.3 1.209.96-.262 1.98-.392 3-.397 1.02.005 2.04.135 3 .397 2.28-1.524 3.285-1.209 3.285-1.209.645 1.622.24 2.821.12 3.116.765.825 1.23 1.877 1.23 3.164 0 4.53-2.805 5.527-5.475 5.817.42.354.81 1.077.81 2.182 0 1.578-.015 2.846-.015 3.229 0 .309.21.678.825.561C20.565 21.917 24 17.495 24 12.292 24 5.78 18.627.5 12 .5z" />
      </svg>
    ),
  },
];

export function LoginPage({ backdrop }: { backdrop: string }) {
  const router = useRouter();
  const { user, signIn, signUp, resetPassword, signInWithOAuth } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [view, setView] = useState<"auth" | "forgot">("auth");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Redirect home once authenticated (after a brief success animation).
  useEffect(() => {
    if (!user) return;
    setSuccess(true);
    const t = setTimeout(() => router.replace("/"), 900);
    return () => clearTimeout(t);
  }, [user, router]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    const res = mode === "signin" ? await signIn(email.trim(), password) : await signUp(email.trim(), password);
    setBusy(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    if (mode === "signup") setInfo("Check your email to confirm your account, then sign in.");
  };

  const handleForgot = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    const res = await resetPassword(email.trim());
    setBusy(false);
    if (res.error) setError(res.error);
    else setInfo("Reset link sent — check your inbox.");
  };

  const oauth = async (provider: OAuthProvider) => {
    setError(null);
    await signInWithOAuth(provider);
  };

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#070707] px-4 py-10">
      {/* ---------------- Cinematic background ---------------- */}
      <div className="absolute inset-0 -z-10">
        {backdrop ? (
          // eslint-disable-next-line @next/next/no-img-element
          <motion.img
            initial={{ scale: 1.1, opacity: 0 }}
            animate={{ scale: 1.15, opacity: 1 }}
            transition={{ duration: 2, ease: "easeOut" }}
            src={backdrop}
            alt=""
            className="h-full w-full scale-125 object-cover blur-2xl"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#0c0c0c] via-[#0a0a0a] to-[#111]" />
        )}
        <div className="absolute inset-0 bg-black/75" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-black/90" />
        {/* floating light orbs */}
        <motion.div
          animate={{ x: [0, 40, 0], y: [0, -30, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-[10%] top-[15%] h-72 w-72 rounded-full bg-accent/20 blur-[100px]"
        />
        <motion.div
          animate={{ x: [0, -50, 0], y: [0, 40, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[10%] right-[12%] h-80 w-80 rounded-full bg-sky-500/10 blur-[110px]"
        />
        {/* grain */}
        <div
          className="absolute inset-0 opacity-[0.04] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
      </div>

      {/* ---------------- Minimal header ---------------- */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 pt-[max(env(safe-area-inset-top),16px)] sm:px-8">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Back"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white backdrop-blur-xl transition-transform hover:scale-105 active:scale-95"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2">
          <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-accent shadow-[0_0_24px_-4px_rgba(229,9,20,0.7)]">
            <Play className="relative ml-0.5 h-4 w-4 fill-white text-white" />
          </span>
          <span className="text-lg font-black tracking-tight text-white">
            {SITE.name}<span className="text-accent">.</span>
          </span>
        </div>

        <button
          type="button"
          aria-label="More options"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white backdrop-blur-xl transition-transform hover:scale-105 active:scale-95"
        >
          <MoreHorizontal className="h-5 w-5" />
        </button>
      </div>

      {/* ---------------- Centered glass auth card ---------------- */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[440px]"
      >
        <div className="overflow-hidden rounded-[28px] border border-white/[0.08] bg-white/[0.05] p-7 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.95)] backdrop-blur-2xl sm:p-10">
          <AnimatePresence mode="wait">
            {success ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-4 py-8 text-center"
              >
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white"
                >
                  <Check className="h-8 w-8" strokeWidth={3} />
                </motion.span>
                <p className="text-lg font-bold text-white">Welcome back!</p>
                <p className="text-sm text-white/50">Taking you to your library…</p>
              </motion.div>
            ) : view === "forgot" ? (
              <motion.div key="forgot" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Reset</p>
                <h1 className="mt-2 text-3xl font-black tracking-tight text-white">Forgot password</h1>
                <p className="mt-1.5 text-sm text-white/50">We&apos;ll email you a secure reset link.</p>
                <form onSubmit={handleForgot} className="mt-6 space-y-3">
                  <FloatingInput id="forgot-email" label="Email" type="email" value={email} onChange={setEmail} />
                  {error && <p className="text-xs text-red-400">{error}</p>}
                  {info && <p className="text-xs text-emerald-400">{info}</p>}
                  <SubmitButton busy={busy}>Send reset link</SubmitButton>
                </form>
                <button
                  type="button"
                  onClick={() => { setView("auth"); setError(null); setInfo(null); }}
                  className="mt-5 text-sm text-white/50 underline-offset-4 transition-colors hover:text-white hover:underline"
                >
                  ← Back to sign in
                </button>
              </motion.div>
            ) : (
              <motion.div key="auth" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
                  {mode === "signin" ? "Sign In" : "Create Account"}
                </p>
                <h1 className="mt-2 text-3xl font-black tracking-tight text-white">
                  {mode === "signin" ? "Welcome back" : "Join NOVA"}
                </h1>
                <p className="mt-1.5 text-sm text-white/50">Pick up exactly where you left off.</p>

                {/* sync features */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {SYNC_FEATURES.map((f) => (
                    <span key={f} className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-white/55">
                      {f}
                    </span>
                  ))}
                </div>

                {/* social buttons */}
                <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {SOCIALS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => oauth(s.id)}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-2xl py-3 text-[13px] font-bold transition-all duration-300 hover:-translate-y-0.5 active:scale-95",
                        s.className
                      )}
                    >
                      {s.logo}
                      <span className="hidden sm:inline">{s.label.replace("Continue with ", "")}</span>
                      <span className="sm:hidden">{s.label.replace("Continue with ", "")}</span>
                    </button>
                  ))}
                </div>

                {/* divider */}
                <div className="my-6 flex items-center gap-4">
                  <span className="h-px flex-1 bg-white/10" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-white/35">Or use email</span>
                  <span className="h-px flex-1 bg-white/10" />
                </div>

                {/* email form */}
                <form onSubmit={submit} className="space-y-3">
                  <FloatingInput id="email" label="Email address" type="email" value={email} onChange={setEmail} />
                  <FloatingInput
                    id="password"
                    label="Password"
                    type={showPw ? "text" : "password"}
                    value={password}
                    onChange={setPassword}
                    trailing={
                      <button
                        type="button"
                        onClick={() => setShowPw((v) => !v)}
                        aria-label={showPw ? "Hide password" : "Show password"}
                        className="text-white/40 transition-colors hover:text-white"
                      >
                        {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    }
                  />

                  {/* remember + forgot */}
                  <div className="flex items-center justify-between pt-1">
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-white/55">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={remember}
                        onClick={() => setRemember((v) => !v)}
                        className={cn(
                          "relative h-5 w-9 rounded-full transition-colors",
                          remember ? "bg-accent" : "bg-white/15"
                        )}
                      >
                        <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all", remember ? "left-[18px]" : "left-0.5")} />
                      </button>
                      Remember me
                    </label>
                    <button
                      type="button"
                      onClick={() => { setView("forgot"); setError(null); setInfo(null); }}
                      className="text-xs font-medium text-white/55 underline-offset-4 transition-colors hover:text-white hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>

                  {error && <p className="text-xs text-red-400">{error}</p>}
                  {info && <p className="text-xs text-emerald-400">{info}</p>}

                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={busy}
                      className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-accent to-[#ff3b47] py-3.5 text-sm font-bold text-white shadow-[0_12px_30px_-10px_rgba(229,9,20,0.7)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_16px_40px_-10px_rgba(229,9,20,0.85)] active:scale-[0.98] disabled:opacity-60"
                    >
                      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : mode === "signin" ? "Sign In" : "Create Account"}
                    </button>
                  </div>
                </form>

                {/* secondary actions */}
                <div className="mt-5 flex flex-col items-center gap-3 text-center">
                  <button
                    type="button"
                    onClick={() => router.push("/")}
                    className="text-sm font-medium text-white/50 transition-colors hover:text-white"
                  >
                    Continue as Guest
                  </button>
                  <p className="text-sm text-white/50">
                    {mode === "signin" ? "New to NOVA?" : "Already have an account?"}{" "}
                    <button
                      type="button"
                      onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); setInfo(null); }}
                      className="font-semibold text-white underline-offset-4 hover:underline"
                    >
                      {mode === "signin" ? "Create account" : "Sign in"}
                    </button>
                  </p>
                  <p className="text-[11px] text-white/30">
                    By continuing you agree to our{" "}
                    <Link href="/terms" className="underline-offset-2 hover:text-white/60 hover:underline">Terms</Link>{" "}
                    &amp;{" "}
                    <Link href="/privacy" className="underline-offset-2 hover:text-white/60 hover:underline">Privacy Policy</Link>.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </main>
  );
}

/* ------------------------------- Floating-label input ------------------------------- */

function FloatingInput({
  id,
  label,
  type = "text",
  value,
  onChange,
  trailing,
}: {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="group relative">
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder=" "
        className="peer h-14 w-full rounded-2xl border border-white/[0.08] bg-black/30 px-4 pt-4 text-sm text-white outline-none transition-all placeholder-shown:pt-0 focus:border-accent focus:bg-black/40 focus:shadow-[0_0_0_4px_rgba(229,9,20,0.12)]"
      />
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-4 top-2 text-[10px] font-medium uppercase tracking-wide text-white/40 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-placeholder-shown:text-white/35 peer-focus:top-2 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-wide peer-focus:text-accent"
      >
        {label}
      </label>
      {trailing && <div className="absolute right-3 top-1/2 -translate-y-1/2">{trailing}</div>}
    </div>
  );
}

function SubmitButton({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-accent to-[#ff3b47] py-3.5 text-sm font-bold text-white shadow-[0_12px_30px_-10px_rgba(229,9,20,0.7)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : children}
    </button>
  );
}
