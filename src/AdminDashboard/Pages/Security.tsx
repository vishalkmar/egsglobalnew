import { ReactNode, useCallback, useEffect, useState } from "react";
import { CheckCircle2, KeyRound, Loader2, LogOut, Mail, MonitorSmartphone, ShieldCheck, Smartphone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { adminFetch } from "../lib/adminApi";
import { fmtDateTime, inputCls } from "../components/AdminUi";

type Session = { id: string; current: boolean; userAgent?: string; createdAt: string; lastUsedAt?: string };
type SecurityState = {
  adminEmail: string;
  mfaEmail: string;
  mfaEmailVerified: boolean;
  emailOtpEnabled: boolean;
  totpEnabled: boolean;
  totpSetupPending: boolean;
  sessions: Session[];
};
type Purpose = "change_mfa_email" | "toggle_email_otp" | "totp_setup" | "totp_disable";

const onlyDigits = (v: string) => v.replace(/\D/g, "").slice(0, 6);

export default function SecurityPage() {
  const { toast } = useToast();
  const [sec, setSec] = useState<SecurityState | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // Confirm credentials before changing an optional sign-in factor.
  const [pending, setPending] = useState<Purpose | null>(null);
  const [password, setPassword] = useState("");
  const [mainCode, setMainCode] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newEmailStep, setNewEmailStep] = useState(false);
  const [newEmailCode, setNewEmailCode] = useState("");
  const [qr, setQr] = useState<{ qr: string; secret: string } | null>(null);
  const [totpCode, setTotpCode] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await adminFetch<{ security: SecurityState }>("/admin/security");
      setSec(d.security);
    } catch (e: any) {
      toast({ title: "Could not load", description: e?.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const resetFlows = () => {
    setPending(null);
    setPassword("");
    setQr(null);
    setMainCode("");
    setNewEmail("");
    setNewEmailStep(false);
    setNewEmailCode("");
    setTotpCode("");
  };

  const call = async (path: string, body: unknown, ok?: string) => {
    setBusy(true);
    try {
      const d = await adminFetch<any>(path, { method: "POST", body: JSON.stringify(body) });
      if (d.security) setSec(d.security);
      if (ok || d.message) toast({ title: ok || d.message });
      return d;
    } catch (e: any) {
      toast({ title: "Failed", description: e?.message, variant: "destructive" });
      return null;
    } finally {
      setBusy(false);
    }
  };

  /** Email codes are requested only when that factor is already enabled. */
  const askCode = async (purpose: Purpose) => {
    resetFlows();
    setQr(null);
    if (sec?.emailOtpEnabled) {
      const d = await call("/admin/security/code", { purpose });
      if (!d) return;
    }
    setPending(purpose);
  };

  if (loading && !sec) {
    return (
      <div className="grid min-h-[240px] place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#294d6b]" />
      </div>
    );
  }
  if (!sec) return <p className="text-sm text-slate-500">Security settings are unavailable.</p>;

  const identity = () => ({ password, ...(sec.emailOtpEnabled ? { code: mainCode } : {}), ...(sec.totpEnabled ? { totpCode } : {}) });
  const codeProps = { adminEmail: sec.mfaEmail, code: mainCode, setCode: setMainCode, password, setPassword, totpCode, setTotpCode, emailRequired: sec.emailOtpEnabled, totpRequired: sec.totpEnabled, busy, onCancel: resetFlows };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-base font-semibold text-slate-900 sm:text-lg">Security</h1>
        <p className="text-xs text-slate-500">
          Email OTP is off by default. Set and verify your email, then enable it when ready. Confirm your password to change security settings.
        </p>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Badge icon={Mail} label="Admin login email" value={sec.adminEmail} ok />
        <Badge icon={KeyRound} label="Email codes at sign in" value={sec.emailOtpEnabled ? `On · ${sec.mfaEmail}` : "Off"} ok={sec.emailOtpEnabled} />
        <Badge icon={Smartphone} label="Authenticator app" value={sec.totpEnabled ? "On" : "Off"} ok={sec.totpEnabled} />
      </div>

      {/* Email codes */}
      <Card icon={Mail} title="Email security codes" desc="After the password, a 6-digit code is sent to this email. It expires in 10 minutes and works once.">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-600">OTP email</span>
          <b className="break-all text-slate-900">{sec.mfaEmail || "Not set"}</b>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" disabled={busy} onClick={() => askCode("change_mfa_email")} className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            {sec.mfaEmailVerified ? "Change email" : "Set email"}
          </button>
          <button
            type="button"
            disabled={busy || !sec.mfaEmailVerified}
            onClick={() => askCode("toggle_email_otp")}
            title={!sec.mfaEmailVerified ? "Set and verify an email first" : undefined}
            className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {sec.emailOtpEnabled ? "Turn off email codes" : "Turn on email codes"}
          </button>
        </div>
        {!sec.mfaEmailVerified && (
          <p className="mt-2 text-[11px] text-slate-500">Set and verify the email you want to receive codes at. Verification saves the email; OTP stays off until you turn it on.</p>
        )}

        {pending === "change_mfa_email" && !newEmailStep && (
          <MainCodeBox
            {...codeProps}
            submitLabel="Send code to new email"
            onSubmit={async () => {
              const d = await call("/admin/security/mfa-email/start", { newEmail: newEmail.trim(), ...identity() });
              if (d) {
                setNewEmailStep(true);
                setPassword("");
                setMainCode("");
              }
            }}
          >
            <input value={newEmail} onChange={(e) => setNewEmail(e.target.value)} type="email" placeholder="New email for codes" className={inputCls} />
          </MainCodeBox>
        )}
        {pending === "change_mfa_email" && newEmailStep && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const d = await call("/admin/security/mfa-email/confirm", { code: newEmailCode });
              if (d) resetFlows();
            }}
            className="mt-3 flex flex-wrap gap-2 rounded-xl border border-[#294d6b]/20 bg-[#294d6b]/[0.03] p-3"
          >
            <p className="w-full text-xs text-slate-600">Enter the code sent to <b className="break-all">{newEmail}</b>.</p>
            <input value={newEmailCode} onChange={(e) => setNewEmailCode(onlyDigits(e.target.value))} inputMode="numeric" placeholder="Code" className={`${inputCls} max-w-[160px] tracking-widest`} />
            <button type="submit" disabled={busy || newEmailCode.length !== 6} className="h-9 rounded-lg bg-[#294d6b] px-3 text-xs font-semibold text-white disabled:opacity-50">
              Confirm
            </button>
            <button type="button" onClick={resetFlows} className="h-9 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-600">
              Cancel
            </button>
          </form>
        )}
        {pending === "toggle_email_otp" && (
          <MainCodeBox
            {...codeProps}
            submitLabel={sec.emailOtpEnabled ? "Turn off" : "Turn on"}
            onSubmit={async () => {
              const d = await call("/admin/security/email-otp", { enabled: !sec.emailOtpEnabled, ...identity() });
              if (d) resetFlows();
            }}
          />
        )}
      </Card>

      {/* Authenticator */}
      <Card icon={Smartphone} title="Authenticator app (MFA)" desc="Google Authenticator, Microsoft Authenticator, Authy or any TOTP app. Once on, sign in asks for the app code.">
        {sec.totpEnabled ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> Enabled
            </span>
            <button type="button" disabled={busy} onClick={() => askCode("totp_disable")} className="h-9 rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50">
              Turn off
            </button>
          </div>
        ) : (
          <button type="button" disabled={busy} onClick={() => askCode("totp_setup")} className="h-9 rounded-lg bg-[#294d6b] px-3 text-xs font-semibold text-white hover:bg-[#1f3b54]">
            Set up authenticator app
          </button>
        )}

        {pending === "totp_setup" && !qr && (
          <MainCodeBox
            {...codeProps}
            submitLabel="Show QR code"
            onSubmit={async () => {
              const d = await call("/admin/security/totp/setup", identity());
              if (d?.qr) {
                setQr({ qr: d.qr, secret: d.secret });
                setPassword("");
                setMainCode("");
              }
            }}
          />
        )}
        {pending === "totp_setup" && qr && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const d = await call("/admin/security/totp/confirm", { totpCode });
              if (d) {
                setQr(null);
                resetFlows();
              }
            }}
            className="mt-3 grid gap-3 rounded-xl border border-[#294d6b]/20 bg-[#294d6b]/[0.03] p-3 sm:grid-cols-[auto,1fr]"
          >
            <img src={qr.qr} alt="Authenticator QR code" className="h-44 w-44 rounded-lg border border-slate-200 bg-white p-1" />
            <div className="min-w-0 space-y-2">
              <p className="text-xs text-slate-600">1. Open your authenticator app and scan this QR code.</p>
              <p className="text-xs text-slate-600">
                Can't scan? Enter this key: <code className="break-all rounded bg-white px-1 py-0.5 text-[11px] text-slate-900">{qr.secret}</code>
              </p>
              <p className="text-xs text-slate-600">2. Enter the 6-digit code shown in the app.</p>
              <div className="flex flex-wrap gap-2">
                <input value={totpCode} onChange={(e) => setTotpCode(onlyDigits(e.target.value))} inputMode="numeric" placeholder="App code" className={`${inputCls} max-w-[160px] tracking-widest`} />
                <button type="submit" disabled={busy || totpCode.length !== 6} className="h-9 rounded-lg bg-[#294d6b] px-3 text-xs font-semibold text-white disabled:opacity-50">
                  Enable
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQr(null);
                    resetFlows();
                  }}
                  className="h-9 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}
        {pending === "totp_disable" && (
          <MainCodeBox
            {...codeProps}
            submitLabel="Turn off"
            onSubmit={async () => {
              const d = await call("/admin/security/totp/disable", identity());
              if (d) resetFlows();
            }}
          >

          </MainCodeBox>
        )}
      </Card>

      {/* Sessions */}
      <Card icon={MonitorSmartphone} title="Signed-in sessions" desc="Sessions end automatically after 12 hours. Sign out any device you do not recognise.">
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {sec.sessions.map((s) => {
            const last = fmtDateTime(s.lastUsedAt || s.createdAt);
            return (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                <div className="min-w-0">
                  <div className="break-words text-xs text-slate-800">{s.userAgent || "Unknown device"}</div>
                  <div className="text-[11px] text-slate-500">
                    Last active {last.date} · {last.time}
                  </div>
                </div>
                {s.current && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">This device</span>}
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          disabled={busy || sec.sessions.length <= 1}
          onClick={() => call("/admin/security/sessions/revoke-others", {})}
          className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign out all other sessions
        </button>
      </Card>
    </div>
  );
}

/** Shared credential confirmation; no email dependency when email OTP is off. */
function MainCodeBox({ adminEmail, code, setCode, password, setPassword, totpCode, setTotpCode, emailRequired, totpRequired, busy, onCancel, children, submitLabel, onSubmit }: {
  adminEmail: string; code: string; setCode: (v: string) => void;
  password: string; setPassword: (v: string) => void;
  totpCode: string; setTotpCode: (v: string) => void;
  emailRequired: boolean; totpRequired: boolean;
  busy: boolean; onCancel: () => void; children?: ReactNode;
  submitLabel: string; onSubmit: () => void;
}) {
  return <form onSubmit={e => { e.preventDefault(); onSubmit(); }} className="mt-3 space-y-3 rounded-xl border border-[#294d6b]/20 bg-[#294d6b]/[0.03] p-3">
    <p className="text-xs text-slate-600">Confirm your password to continue. Other signed-in sessions will be signed out after a change.</p>
    {children}
    <label className="block space-y-1 text-xs text-slate-600"><span>Current admin password</span><input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required maxLength={128} className={inputCls} /></label>
    {emailRequired && <label className="block space-y-1 text-xs text-slate-600"><span>Code sent to <b className="break-all">{adminEmail}</b></span><input value={code} onChange={e => setCode(onlyDigits(e.target.value))} inputMode="numeric" autoComplete="one-time-code" placeholder="Email code" className={`${inputCls} tracking-widest`} /></label>}
    {totpRequired && <label className="block space-y-1 text-xs text-slate-600"><span>Current authenticator code</span><input value={totpCode} onChange={e => setTotpCode(onlyDigits(e.target.value))} inputMode="numeric" autoComplete="one-time-code" className={`${inputCls} tracking-widest`} /></label>}
    <div className="flex flex-wrap gap-2">
      <button type="submit" disabled={busy || !password || (emailRequired && code.length !== 6) || (totpRequired && totpCode.length !== 6)} className="h-9 rounded-lg bg-[#294d6b] px-3 text-xs font-semibold text-white disabled:opacity-50">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : submitLabel}</button>
      <button type="button" onClick={onCancel} className="h-9 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-600">Cancel</button>
    </div>
  </form>;
}

function Card({ icon: Icon, title, desc, children }: { icon: any; title: string; desc: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 p-3 sm:p-4">
      <div className="mb-3 flex items-start gap-2.5">
        <span className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg bg-[#294d6b]/10 text-[#294d6b]">
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500">{desc}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function Badge({ icon: Icon, label, value, ok }: { icon: any; label: string; value: string; ok: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3">
      <span className={`grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg ${ok ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <div className="text-[11px] text-slate-500">{label}</div>
        <div className="break-all text-sm font-semibold text-slate-900">{value}</div>
      </div>
      {ok && <ShieldCheck className="ml-auto h-4 w-4 flex-shrink-0 text-emerald-500" />}
    </div>
  );
}
