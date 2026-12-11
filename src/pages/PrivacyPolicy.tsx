import type { ReactNode } from "react";
import { Link } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const UPDATED = "11 December 2026";
const CONTACT = "info@evrenglobalsolutions.com";

const sections: { title: string; body: ReactNode }[] = [
  {
    title: "Who we are",
    body: (
      <p>
        EGS Group (Evren Global Solutions Pvt. Ltd.), 128-A, First Floor, D-Mall, Netaji Subhash Place, New Delhi - 110034,
        India, runs this website and the EGS Group app. Both offer document attestation, legalisation, translation, visa,
        travel insurance and dummy ticket services. This policy explains what we collect, why, and the choices you have.
      </p>
    ),
  },
  {
    title: "Information we collect",
    body: (
      <ul className="list-disc pl-5 space-y-1">
        <li><b>Account details:</b> your email address, name and phone number.</li>
        <li>
          <b>Application details:</b> the information you enter in a service form. Depending on the service, this can
          include passport details, address, travel dates, destination, traveller details and the language of documents.
        </li>
        <li>
          <b>Documents you upload:</b> copies of passports, certificates and other documents that you attach to an
          application.
        </li>
        <li>
          <b>Security data:</b> login sessions, the device/browser type and the IP address. We use these to keep your
          account safe and to stop abuse.
        </li>
      </ul>
    ),
  },
  {
    title: "How we use it",
    body: (
      <ul className="list-disc pl-5 space-y-1">
        <li>To create your account and log you in with a one-time email code.</li>
        <li>To process the services you request and keep you updated on their status.</li>
        <li>To contact you about your applications and answer your queries.</li>
        <li>To protect our services, for example with rate limits and fraud prevention.</li>
      </ul>
    ),
  },
  {
    title: "What we do not do",
    body: (
      <ul className="list-disc pl-5 space-y-1">
        <li>We do not sell your personal data.</li>
        <li>We do not show advertising, and we do not use advertising or cross-app tracking.</li>
        <li>We do not ask for location, contacts, camera or microphone permissions in the app.</li>
      </ul>
    ),
  },
  {
    title: "Sharing",
    body: (
      <p>
        We share your information only when a service needs it. This includes embassies, government authorities,
        attestation offices, insurers, airlines and translators handling your request. We also use service providers that
        work for us: secure file storage for uploaded documents, email delivery for codes and updates, and hosting. We may
        disclose information if the law requires it.
      </p>
    ),
  },
  {
    title: "Cookies and storage",
    body: (
      <p>
        We use only essential, secure (httpOnly) cookies that keep you logged in. We do not use advertising cookies. The
        app may store page files on your device so it opens faster.
      </p>
    ),
  },
  {
    title: "Security",
    body: (
      <p>
        All data is sent over HTTPS (encrypted in transit). Logins use one-time codes, sessions can be ended at any time,
        and access to applications is limited to you and our authorised staff.
      </p>
    ),
  },
  {
    title: "Data retention",
    body: (
      <p>
        We keep your account until you delete it. We keep applications and their documents for as long as we need them to
        provide the service and to meet legal, tax and record-keeping obligations. After that we delete them.
      </p>
    ),
  },
  {
    title: "Deleting your account",
    body: (
      <p>
        You can delete your account at any time in the app or on the website under{" "}
        <Link href="/delete-account" className="text-[#294d6b] font-semibold underline">Delete Account</Link>. This
        permanently removes your login account, name, email, phone number and active sessions. Applications you already
        submitted are unlinked from your account and kept only as long as the law requires. To have them erased too, email{" "}
        <a href={`mailto:${CONTACT}`} className="text-[#294d6b] font-semibold underline">{CONTACT}</a> from your registered
        email address.
      </p>
    ),
  },
  {
    title: "Your rights",
    body: (
      <p>
        You can see and correct your profile in the app and ask for a copy of your data. You can also ask us to delete it,
        subject to legal retention duties. Write to{" "}
        <a href={`mailto:${CONTACT}`} className="text-[#294d6b] font-semibold underline">{CONTACT}</a>.
      </p>
    ),
  },
  {
    title: "Children",
    body: <p>Our services are meant for adults (18+). We do not knowingly collect data from children.</p>,
  },
  {
    title: "Changes",
    body: <p>If we update this policy, we will post the new version here with a new date.</p>,
  },
];

export default function PrivacyPolicy() {
  return (
    <>
      <Header />
      <main className="mt-[80px] bg-slate-50">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Privacy Policy</h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">Last updated: {UPDATED}</p>
          <div className="mt-6 space-y-4">
            {sections.map((s) => (
              <section key={s.title} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 mb-2">{s.title}</h2>
                <div className="text-sm leading-relaxed text-slate-700">{s.body}</div>
              </section>
            ))}
          </div>
          <p className="mt-6 text-sm text-slate-600">
            Questions? Email <a href={`mailto:${CONTACT}`} className="text-[#294d6b] font-semibold underline">{CONTACT}</a>{" "}
            or call +91 8199050506.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
