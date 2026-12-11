import { useEffect, useState, type FormEvent } from "react";
import { Link } from "wouter";
import { AlertTriangle, CheckCircle2, Loader2, Mail, Trash2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getCurrentUser, logoutUser, postJson, type SessionUser } from "@/lib/http";

const CONTACT = "info@evrenglobalsolutions.com";

/** Account deletion page (in-app and public web link required by Google Play). */
export function DeleteAccountPanel() {
  const [user, setUser] = useState<SessionUser | null | undefined>(undefined);
  const [sentTo, setSentTo] = useState("");
  const [code, setCode] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    getCurrentUser(true).then(setUser);
  }, []);

  const sendCode = async () => {
    setBusy(true);
    setError("");
    try {
      const r = await postJson<{ sentTo: string }>("/auth/user/account/delete-code", {});
      setSentTo(r.sentTo || "your email");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await postJson("/auth/user/account/delete", { code: code.trim(), confirm: confirm.trim() });
      await logoutUser().catch(() => undefined);
      setDone(true);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800">
        <div className="flex items-center gap-2 font-semibold text-base">
          <CheckCircle2 className="h-5 w-5" /> Your account has been deleted
        </div>
        <p className="mt-2">
          You have been logged out on all devices. You can create a new account at any time with the same email.
        </p>
        <Link href="/" className="mt-4 inline-block rounded-lg bg-[#294d6b] px-4 py-2 font-semibold text-white">
          Go to home
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-semibold text-slate-900 mb-2">What happens when you delete your account</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>Your login account, name, email address and phone number are <b>permanently deleted</b>.</li>
          <li>You are logged out on every device, and the deletion cannot be undone.</li>
          <li>
            Applications you already submitted are unlinked from your account. They are kept only as long as legal and
            record-keeping rules require, then deleted. To have them erased earlier, email{" "}
            <a className="font-semibold text-[#294d6b] underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>.
          </li>
        </ul>
      </div>

      {user === undefined && (
        <div className="flex justify-center py-6">
          <Loader2 className="h-6 w-6 animate-spin text-[#294d6b]" />
        </div>
      )}

      {user === null && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 text-sm text-slate-700 space-y-3">
          <p>To delete your account, log in first. We will email you a code to confirm the deletion.</p>
          <Link
            href="/user/login?next=%2Fdelete-account"
            className="inline-block rounded-lg bg-[#294d6b] px-4 py-2 font-semibold text-white"
          >
            Log in to delete account
          </Link>
          <p className="flex items-start gap-2 text-slate-600">
            <Mail className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Can't log in? Email{" "}
              <a className="font-semibold text-[#294d6b] underline" href={`mailto:${CONTACT}?subject=Delete%20my%20EGS%20account`}>
                {CONTACT}
              </a>{" "}
              from your registered email with the subject "Delete my EGS account". We will delete it within 7 days.
            </span>
          </p>
        </div>
      )}

      {user && (
        <div className="rounded-xl border border-rose-200 bg-white p-4 sm:p-5 text-sm text-slate-700 space-y-3">
          <p>
            Logged in as <b className="break-all">{user.email}</b>
          </p>
          {!sentTo ? (
            <button
              type="button"
              onClick={sendCode}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
              Email me a confirmation code
            </button>
          ) : (
            <form onSubmit={remove} className="space-y-3">
              <p>
                We sent a 6-digit code to <b>{sentTo}</b>. It expires in 10 minutes.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-slate-600">Confirmation code</span>
                  <input
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                    className="h-10 w-full rounded-lg border border-slate-300 px-3 tracking-widest focus:outline-none focus:ring-2 focus:ring-rose-500"
                    placeholder="123456"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-slate-600">Type DELETE to confirm</span>
                  <input
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    autoCapitalize="characters"
                    className="h-10 w-full rounded-lg border border-slate-300 px-3 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    placeholder="DELETE"
                  />
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={busy || code.length !== 6 || confirm.trim() !== "DELETE"}
                  className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  Delete my account permanently
                </button>
                <button type="button" onClick={sendCode} disabled={busy} className="text-sm font-medium text-[#294d6b] underline">
                  Send a new code
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </div>
      )}
    </div>
  );
}

export default function DeleteAccount() {
  return (
    <>
      <Header />
      <main className="mt-[80px] bg-slate-50">
        <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Delete your EGS account</h1>
          <p className="mt-1 mb-5 text-sm text-slate-600">
            EGS Group (Evren Global Solutions Pvt. Ltd.). This page works for the website and the EGS Group app.
          </p>
          <DeleteAccountPanel />
        </div>
      </main>
      <Footer />
    </>
  );
}
