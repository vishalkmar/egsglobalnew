import BrandLogo from "@/components/BrandLogo";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { KeyRound, Loader2, Lock, LogIn, Mail, ShieldCheck, Smartphone } from "lucide-react";
import { z } from "zod";
import { apiFetch } from "@/lib/http";

const emailSchema = z
  .string()
  .trim()
  .min(6, "Email is required")
  .max(120, "Email too long")
  .regex(/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/, "Invalid email format");

type Methods = { email: boolean; totp: boolean };

const inputBox =
  "mt-1 flex h-11 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 focus-within:ring-2 focus-within:ring-[#294d6b]";

/**
 * Admin sign-in: step 1 email + password, step 2 security code(s).
 * No token is ever stored in the browser; the server sets httpOnly cookies.
 */
export default function AdminLogin() {
  const [step, setStep] = useState<"password" | "mfa">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [methods, setMethods] = useState<Methods>({ email: true, totp: false });
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [emailCode, setEmailCode] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const firstCodeRef = useRef<HTMLInputElement>(null);

  const emailValid = useMemo(() => emailSchema.safeParse(email).success, [email]);

  // already signed in? go to the dashboard
  useEffect(() => {
    apiFetch("/auth/admin/me")
      .then((r) => r.ok && window.location.replace("/admin/dashboard"))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const post = async (path: string, body: unknown) => {
    const res = await apiFetch(path, { method: "POST", body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  };

  const submitPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    if (!emailValid || !password) return setError("Enter your email and password.");
    setLoading(true);
    try {
      const { ok, data } = await post("/auth/admin/login", { email: email.trim(), password });
      if (!ok) return setError(data?.message || "Invalid credentials");
      setPassword(""); // never keep the password in memory longer than needed
      if (data.mfaRequired === false) {
        window.location.replace("/admin/dashboard");
        return;
      }
      setMethods(data.methods || { email: true, totp: false });
      setSentTo(data.sentTo || null);
      setStep("mfa");
      setCooldown(30);
      setTimeout(() => firstCodeRef.current?.focus(), 50);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const submitCodes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    if ((methods.email && !/^\d{6}$/.test(emailCode)) || (methods.totp && !/^\d{6}$/.test(totpCode))) {
      return setError("Enter the 6-digit code(s).");
    }
    setLoading(true);
    try {
      const body: Record<string, string> = {};
      if (methods.email) body.emailCode = emailCode;
      if (methods.totp) body.totpCode = totpCode;
      const { ok, data } = await post("/auth/admin/login/verify", body);
      if (!ok) {
        if (/expired|start again/i.test(data?.message || "")) {
          setStep("password");
          setEmailCode("");
          setTotpCode("");
        }
        return setError(data?.message || "Invalid code");
      }
      window.location.replace("/admin/dashboard");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (cooldown > 0) return;
    setError("");
    setInfo("");
    const { ok, data } = await post("/auth/admin/login/resend", {});
    if (!ok) {
      setStep("password");
      return setError(data?.message || "Please sign in again.");
    }
    setInfo("A new code has been sent.");
    setCooldown(30);
  };

  const codeInput = (value: string, set: (v: string) => void, ref?: React.Ref<HTMLInputElement>) => (
    <input
      ref={ref}
      value={value}
      onChange={(e) => set(e.target.value.replace(/\D/g, "").slice(0, 6))}
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={6}
      placeholder="6-digit code"
      className="w-full bg-transparent text-base tracking-[0.3em] text-slate-900 outline-none placeholder:tracking-normal placeholder:text-slate-400"
    />
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#294d6b] via-[#1f3850] to-[#122130] px-4 py-8">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white p-6 shadow-2xl sm:p-8">
        <div className="text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#294d6b]/10 text-[#294d6b]">
            <BrandLogo compact />
          </div>
          <h1 className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl">EGS Admin Sign in</h1>
          <p className="mt-1 text-xs text-slate-500">
            {step === "password" ? "Email and password" : "Security verification"}
          </p>
        </div>

        {error && <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</div>}
        {info && !error && <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">{info}</div>}

        {step === "password" ? (
          <form onSubmit={submitPassword} className="mt-5 space-y-4" autoComplete="on">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Email</label>
              <div className={inputBox}>
                <Mail className="h-4 w-4 text-slate-500" />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  autoComplete="username"
                  className="w-full bg-transparent text-sm text-slate-900 outline-none"
                  placeholder="admin email"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Password</label>
              <div className={inputBox}>
                <Lock className="h-4 w-4 text-slate-500" />
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  autoComplete="current-password"
                  maxLength={128}
                  className="w-full bg-transparent text-sm text-slate-900 outline-none"
                  placeholder="password"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading || !emailValid || !password}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#294d6b] text-sm font-semibold text-white hover:bg-[#1f3b54] disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
              Continue
            </button>
          </form>
        ) : (
          <form onSubmit={submitCodes} className="mt-5 space-y-4">
            {methods.email && (
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Email code</label>
                <div className={inputBox}>
                  <KeyRound className="h-4 w-4 text-slate-500" />
                  {codeInput(emailCode, setEmailCode, firstCodeRef)}
                </div>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-500">
                  <span>Sent to {sentTo || "your security email"}</span>
                  <button type="button" onClick={resend} disabled={cooldown > 0} className="font-semibold text-[#294d6b] disabled:text-slate-400">
                    {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
                  </button>
                </div>
              </div>
            )}
            {methods.totp && (
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Authenticator app code</label>
                <div className={inputBox}>
                  <Smartphone className="h-4 w-4 text-slate-500" />
                  {codeInput(totpCode, setTotpCode, methods.email ? undefined : firstCodeRef)}
                </div>
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#294d6b] text-sm font-semibold text-white hover:bg-[#1f3b54] disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              Verify and sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setStep("password");
                setEmailCode("");
                setTotpCode("");
                setError("");
              }}
              className="w-full text-center text-xs font-semibold text-slate-500 hover:text-[#294d6b]"
            >
              Use a different account
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
