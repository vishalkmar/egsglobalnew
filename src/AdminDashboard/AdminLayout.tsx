import BrandLogo from "@/components/BrandLogo";
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, LockKeyhole, LogOut, Menu, PackageSearch, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { ADMIN_SERVICES } from "./adminServices";
import { apiFetch } from "@/lib/http";

type NavItem = { label: string; to: string; icon: React.ElementType };

const NAV: NavItem[] = [
  { label: "Dashboard", to: "/admin/dashboard", icon: LayoutDashboard },
  ...ADMIN_SERVICES.filter((s) => s.type !== "sticker_visa").map((s) => ({ label: s.label, to: s.route, icon: s.icon })),
  { label: "Courier System", to: "/admin/courier-system", icon: PackageSearch },
  { label: "Security", to: "/admin/security", icon: LockKeyhole },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const active = NAV.find((x) => location === x.to || location.startsWith(x.to + "/"));
  const activeTitle = active?.label || (location.startsWith("/admin/sticker-visa") ? "Sticker Visa" : "Dashboard");

  // close the mobile menu after navigation
  useEffect(() => setMobileOpen(false), [location]);

  const logout = async () => {
    try {
      await apiFetch("/auth/admin/logout", { method: "POST" }); // ends the session on the server
    } catch {
      // ignore network error, still leave the panel
    }
    window.location.replace("/admin/login");
  };

  const Sidebar = ({ isMobile = false }: { isMobile?: boolean }) => {
    const narrow = collapsed && !isMobile;
    return (
      <aside
        className={["flex h-full flex-col bg-[#294d6b] text-white transition-[width]", isMobile ? "w-72" : narrow ? "w-[72px]" : "w-64"].join(" ")}
      >
        <div className="flex h-14 items-center gap-2.5 border-b border-white/10 px-4">
          <BrandLogo compact />
          {!narrow && (
            <div className="min-w-0 leading-tight">
              <div className="text-sm font-semibold">EGS Group</div>
              <div className="text-[11px] text-white/70">Admin Panel</div>
            </div>
          )}
          {isMobile && (
            <button type="button" onClick={() => setMobileOpen(false)} className="ml-auto grid h-8 w-8 place-items-center rounded-lg hover:bg-white/10" aria-label="Close menu">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
          {NAV.map((item) => {
            const Icon = item.icon;
            const isActive = active?.to === item.to;
            return (
              <Link
                key={item.to}
                href={item.to}
                title={narrow ? item.label : undefined}
                className={[
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition",
                  isActive ? "bg-white/15 font-semibold" : "text-white/85 hover:bg-white/10 hover:text-white",
                  narrow ? "justify-center px-0" : "",
                ].join(" ")}
              >
                <Icon className="h-[18px] w-[18px] flex-shrink-0" />
                {!narrow && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-2">
          <button
            type="button"
            onClick={logout}
            className={["flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/85 hover:bg-white/10 hover:text-white", narrow ? "justify-center px-0" : ""].join(" ")}
            title={narrow ? "Logout" : undefined}
          >
            <LogOut className="h-[18px] w-[18px]" />
            {!narrow && "Logout"}
          </button>
        </div>
      </aside>
    );
  };

  return (
    <div className="min-h-screen bg-slate-100/70">
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute bottom-0 left-0 top-0 shadow-2xl">
            <Sidebar isMobile />
          </div>
        </div>
      )}

      <div className="flex min-h-screen">
        <div className="sticky top-0 hidden h-screen lg:block">
          <Sidebar />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
            <div className="flex h-14 items-center justify-between gap-3 px-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="h-[18px] w-[18px] text-[#294d6b]" />
                </button>
                <button
                  type="button"
                  onClick={() => setCollapsed((v) => !v)}
                  className="hidden h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 lg:grid"
                  aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                  {collapsed ? <PanelLeftOpen className="h-[18px] w-[18px] text-[#294d6b]" /> : <PanelLeftClose className="h-[18px] w-[18px] text-[#294d6b]" />}
                </button>
                <div className="min-w-0 leading-tight">
                  <div className="text-[11px] text-slate-500">EGS Group Admin</div>
                  <div className="text-sm font-semibold text-slate-900">{activeTitle}</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden text-xs text-slate-500 md:inline">Super Admin</span>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1 p-2.5 sm:p-4 lg:p-5">
            <div className="mx-auto min-w-0 max-w-[1400px] rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
