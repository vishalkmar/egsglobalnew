import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, FileText, Loader2 } from "lucide-react";
import { userDashboardAPI } from "@/lib/api";
import { APPLICATIONS_CHANGED_EVENT } from "@/components/form-fields/FormBits";
import { serviceByKey } from "../userServices";
import { shortRef, statusStyle } from "../statusStyles";

type Recent = {
  id: string;
  serviceType: string;
  label?: string;
  status?: string;
  createdAt: string;
};

const card = "rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm";

function RecentApplications() {
  const [, setLocation] = useLocation();
  const [items, setItems] = useState<Recent[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    userDashboardAPI
      .getDashboard()
      .then((res: any) => setItems((res.data?.recents || []).slice(0, 3)))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
    window.addEventListener(APPLICATIONS_CHANGED_EVENT, load);
    return () => window.removeEventListener(APPLICATIONS_CHANGED_EVENT, load);
  }, [load]);

  return (
    <section className={card}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <h2 className="flex min-w-0 items-center gap-2 whitespace-nowrap text-xs font-semibold text-slate-900">
          <FileText className="h-4 w-4 text-emerald-600" />
          Recent Applications
        </h2>
        <Link
          href="/user/applications"
          className="inline-flex flex-shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-semibold text-[#294d6b] hover:underline"
        >
          View All <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="flex h-16 items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-[#294d6b]" />
        </div>
      ) : items.length === 0 ? (
        <p className="rounded-lg bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
          No applications yet.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((it) => {
            const svc = serviceByKey(it.serviceType);
            const Icon = svc?.icon || FileText;
            const st = statusStyle(it.status);
            return (
              <li key={`${it.serviceType}-${it.id}`}>
                <button
                  type="button"
                  onClick={() => setLocation(`/user/track/${it.serviceType}/${it.id}`)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-1 py-1.5 text-left transition hover:bg-slate-50"
                >
                  <span className={`grid h-7 w-7 flex-shrink-0 place-items-center rounded-lg ${svc?.tone || "bg-slate-100 text-slate-600"}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-xs font-semibold text-slate-900">
                      {svc?.label || it.label || it.serviceType}
                    </span>
                    <span className="block break-words text-[11px] text-slate-500">
                      {shortRef(it.id)} ·{" "}
                      {new Date(it.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </span>
                  </span>
                  <span className={`flex-shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${st.cls}`}>
                    {it.status || "Pending"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function PortalSidePanel() {
  return <RecentApplications />;
}
