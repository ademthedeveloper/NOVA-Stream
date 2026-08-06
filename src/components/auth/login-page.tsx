"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Mail,
  Lock,
  Loader2,
  Eye,
  EyeOff,
  History,
  ListPlus,
  UsersRound,
  Play,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { SITE } from "@/lib/site";

const FEATURES = [
  {
    icon: History,
    title: "Watch History",
    desc: "Continue exactly where you stopped.",
  },
  {
    icon: ListPlus,
    title: "Custom Lists",
    desc: "Save movies and shows for later.",
  },
  {
    icon: UsersRound,
    title: "Private Profiles",
    desc: "Separate recommendations per profile.",
  },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

export function LoginPage({ backdrop }: { backdrop: string }) {
  const router = useRouter();
  const { user, signIn, signUp, resetPassword, signInWithOAuth, configured } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [view, setView] = useState<"auth" | "forgot">("auth");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  // Redirect home once authenticated.
  useEffect(() => {
    if (user) router.replace("/");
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
    if (mode === "signup") setInfo("Check your email to confirm, then sign in.");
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

  const oauth = async (provider: "google" | "discord") => {
    setError(null);
    await signInWithOAuth(provider); // redirects to provider
  };

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-background">
      {/* ---------------- Cinematic background ---------------- */}
      <div className="absolute inset-0 -z-10">
        {backdrop ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={backdrop} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#0c0c0c] via-[#0a0a0a] to-[#111]" />
        )}
        {/* layered overlays */}
        <div className="absolute inset-0 bg-black/65" />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/30" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(229,9,20,0.16),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_85%_15%,rgba(34,197,94,0.08),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_90%,rgba(245,158,11,0.07),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.7)_100%)]" />
        {/* subtle grain */}
        <div
          className="absolute inset-0 opacity-[0.04] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto flex min-h-screen max-w-[1500px] flex-col gap-10 px-4 pb-10 pt-28 sm:px-6 lg:flex-row lg:items-center lg:gap-8 lg:px-12 lg:pt-20"
      >
        {/* ---------------- Left: Marketing hero (55%) ---------------- */}
        <motion.section variants={item} className="flex-1 lg:basis-[55%]">
          {/* brand */}
          <div className="mb-8 flex items-center gap-2.5">
            <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-accent shadow-[0_0_24px_-4px_rgba(229,9,20,0.7)]">
              <Play className="relative ml-0.5 h-4 w-4 fill-white text-white" />
            </span>
            <span className="text-xl font-black tracking-tight text-white">
              {SITE.name}<span className="text-accent">.</span>
            </span>
          </div>

          <h1 className="max-w-xl text-balance text-4xl font-black leading-[1.04] tracking-tight text-white drop-shadow-2xl sm:text-5xl lg:text-6xl">
            Continue watching exactly where you left off.
          </h1>

          <p className="mt-5 max-w-md text-pretty text-sm leading-relaxed text-white/70 sm:text-base">
            Your watch history, favorites, profiles, and continue-watching list
            travel with you — seamlessly synced across every device you sign in on.
          </p>

          {/* feature cards */}
          <motion.div
            variants={container}
            className="mt-9 grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3"
          >
            {FEATURES.map((f) => (
              <motion.div
                key={f.title}
                variants={item}
                className="group rounded-2xl border border-white/[0.08] bg-white/[0.05] p-4 backdrop-blur-xl transition-all duration-500 hover:-translate-y-1.5 hover:border-white/20 hover:bg-white/[0.08] hover:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)]"
              >
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent transition-colors group-hover:bg-accent group-hover:text-white">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="text-sm font-bold text-white">{f.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-white/50">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        {/* ---------------- Right: Auth card (45%) ---------------- */}
        <motion.section variants={item} className="flex justify-center lg:basis-[45%]">
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md rounded-[32px] border border-white/[0.08] bg-white/[0.05] p-7 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] backdrop-blur-2xl sm:p-10"
          >
            {view === "forgot" ? (
              <ForgotView
                email={email}
                onEmail={setEmail}
                busy={busy}
                error={error}
                info={info}
                onSubmit={handleForgot}
                onBack={() => { setView("auth"); setError(null); setInfo(null); }}
              />
            ) : (
              <>
                {/* header */}
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
                  {mode === "signin" ? "Sign In" : "Create Account"}
                </p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-white">
                  {mode === "signin" ? "Welcome back" : "Join NOVA"}
                </h2>
                <p className="mt-1.5 text-sm text-white/50">Continue where you left off.</p>

                {!configured && (
                  <p className="mt-4 rounded-lg border border-amber-400/20 bg-amber-400/10 px-3 py-2 text-xs text-amber-300/90">
                    Accounts aren&apos;t configured yet — add your free Supabase keys in{" "}
                    <code className="text-amber-200">src/lib/supabase/config.ts</code>.
                  </p>
                )}

                {/* social */}
                <div className="mt-7 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => oauth("google")}
                    className="flex items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-bold text-gray-900 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-8px_rgba(255,255,255,0.4)] active:scale-95"
                  >
                    <GoogleIcon /> Google
                  </button>
                  <button
                    type="button"
                    onClick={() => oauth("discord")}
                    className="group flex items-center justify-center gap-2 rounded-full bg-gradient-to-br from-[#5865F2] to-[#4752C4] py-3 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-8px_rgba(88,101,242,0.6)] active:scale-95"
                  >
                    <DiscordIcon /> Discord
                  </button>
                </div>

                {/* divider */}
                <div className="my-6 flex items-center gap-4">
                  <span className="h-px flex-1 bg-white/10" />
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-white/35">
                    Or continue with email
                  </span>
                  <span className="h-px flex-1 bg-white/10" />
                </div>

                {/* form */}
                <form onSubmit={submit} className="space-y-3">
                  <InputField
                    icon={<Mail className="h-4 w-4" />}
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={setEmail}
                    required
                  />
                  <InputField
                    icon={<Lock className="h-4 w-4" />}
                    type={showPw ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={setPassword}
                    required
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

                  {error && <p className="text-xs text-red-400">{error}</p>}
                  {info && <p className="text-xs text-emerald-400">{info}</p>}

                  <button
                    type="submit"
                    disabled={busy}
                    className="group mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-sm font-bold text-black transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_14px_34px_-8px_rgba(255,255,255,0.45)] active:scale-[0.98] disabled:opacity-60"
                  >
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        {mode === "signin" ? "Sign In" : "Create Account"}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </form>

                {/* footer */}
                <div className="mt-5 flex flex-col gap-2 text-center text-sm">
                  <button
                    type="button"
                    onClick={() => { setView("forgot"); setError(null); setInfo(null); }}
                    className="text-white/50 underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    Forgot password?
                  </button>
                  <p className="text-white/50">
                    {mode === "signin" ? "New to NOVA?" : "Already have an account?"}{" "}
                    <button
                      type="button"
                      onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); setInfo(null); }}
                      className="font-semibold text-white underline-offset-4 hover:underline"
                    >
                      {mode === "signin" ? "Create account" : "Sign in"}
                    </button>
                  </p>
                  <p className="mt-1 text-xs text-white/30">
                    By continuing you agree to our{" "}
                    <Link href="/terms" className="underline-offset-2 hover:text-white/60 hover:underline">Terms</Link>{" "}
                    &amp;{" "}
                    <Link href="/privacy" className="underline-offset-2 hover:text-white/60 hover:underline">Privacy</Link>.
                  </p>
                </div>
              </>
            )}
          </motion.div>
        </motion.section>
      </motion.div>
    </main>
  );
}

/* ------------------------------- Sub-components ------------------------------- */

function InputField({
  icon,
  trailing,
  type = "text",
  placeholder,
  value,
  onChange,
  required,
}: {
  icon: React.ReactNode;
  trailing?: React.ReactNode;
  type?: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <div className="group flex items-center gap-3 rounded-full border border-white/[0.08] bg-black/30 px-5 py-3 transition-all duration-300 focus-within:border-accent focus-within:bg-black/40 focus-within:shadow-[0_0_0_4px_rgba(229,9,20,0.12)]">
      <span className="text-white/40 transition-colors group-focus-within:text-accent">{icon}</span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="w-full bg-transparent text-sm text-white placeholder:text-white/35 focus:outline-none"
      />
      {trailing}
    </div>
  );
}

function ForgotView({
  email,
  onEmail,
  busy,
  error,
  info,
  onSubmit,
  onBack,
}: {
  email: string;
  onEmail: (v: string) => void;
  busy: boolean;
  error: string | null;
  info: string | null;
  onSubmit: (e: FormEvent) => void;
  onBack: () => void;
}) {
  return (
    <>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Reset</p>
      <h2 className="mt-2 text-3xl font-black tracking-tight text-white">Forgot password</h2>
      <p className="mt-1.5 text-sm text-white/50">We&apos;ll email you a secure reset link.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        <InputField
          icon={<Mail className="h-4 w-4" />}
          type="email"
          placeholder="Email"
          value={email}
          onChange={onEmail}
          required
        />
        {error && <p className="text-xs text-red-400">{error}</p>}
        {info && <p className="text-xs text-emerald-400">{info}</p>}
        <button
          type="submit"
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-sm font-bold text-black transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send reset link"}
        </button>
      </form>

      <button
        type="button"
        onClick={onBack}
        className="mt-5 text-sm text-white/50 underline-offset-4 transition-colors hover:text-white hover:underline"
      >
        ← Back to sign in
      </button>
    </>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}

function DiscordIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
      <path d="M20.317 4.369a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.211.375-.444.864-.608 1.249a18.27 18.27 0 0 0-5.487 0 12.6 12.6 0 0 0-.617-1.25.077.077 0 0 0-.079-.036A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.009c.12.099.245.198.372.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.331c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}
