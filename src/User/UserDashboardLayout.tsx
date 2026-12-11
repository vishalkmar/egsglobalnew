import BrandLogo from "@/components/BrandLogo";
import React from "react";
import { Link, useLocation } from "wouter";
import useUserPrefill from "@/hooks/useUserPrefill";
import { logoutUser } from "@/lib/http";
import { ChevronDown, ExternalLink, FolderOpen, LogOut, UserRound } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { serviceByPath } from "./userServices";
import ServiceCards from "./components/ServiceCards";

/** Application lists use the full content width. */
const WIDE_PAGES = ["/user/applications"];

export default function UserLayout({ children }: { children?: React.ReactNode }) {
  const { user } = useUserPrefill();
  const firstName = (user?.name || "").trim().split(/\s+/)[0] || "there";
  const [location, setLocation] = useLocation();

  const activeService = serviceByPath(location);
  const pageTitle =
    activeService?.label ||
    (location.startsWith("/user/track")
      ? "Track Application"
      : location.startsWith("/user/profile")
        ? "Profile"
        : location.startsWith("/user/applications")
          ? "My Applications"
          : "Dashboard");
  const isServiceHome = Boolean(activeService) || location === "/user/dashboard";
  const isWide = WIDE_PAGES.some((p) => location.startsWith(p));

  const logout = async () => {
    await logoutUser(); // ends the session on the server and clears cookies
    // replace history so the Back button does not return to the portal
    window.location.replace("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#294d6b]/[0.07] via-slate-50 to-slate-50">
      {/* ---------- Header ---------- */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/user/dashboard" className="flex min-w-0 items-center gap-3">
            <BrandLogo compact />
            <div className="min-w-0 leading-tight">
              <div className="text-[11px] text-slate-500">EGS Group User Portal</div>
              <div className="break-words text-sm font-semibold text-slate-900">{pageTitle}</div>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="hidden h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:border-[#294d6b]/30 hover:text-[#294d6b] sm:inline-flex"
            >
              Visit Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-9 items-center gap-2 rounded-lg pl-1 pr-1.5 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-[#294d6b]/30"
                  aria-label="User menu"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-[#294d6b] text-xs font-semibold text-white">
                    {(user?.name || "U").charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden text-xs font-semibold text-slate-800 sm:inline">
                    Hi, {firstName}
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-500" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60 rounded-xl">
                <DropdownMenuLabel className="font-normal">
                  <div className="text-sm font-semibold text-slate-900">{user?.name || "User"}</div>
                  <div className="break-all text-xs text-slate-500">{user?.email || ""}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer gap-2" onSelect={() => setLocation("/user/applications")}>
                  <FolderOpen className="h-4 w-4 text-[#294d6b]" />
                  My Applications
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer gap-2" onSelect={() => setLocation("/user/profile")}>
                  <UserRound className="h-4 w-4 text-[#294d6b]" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer gap-2 sm:hidden" onSelect={() => setLocation("/")}>
                  <ExternalLink className="h-4 w-4 text-[#294d6b]" />
                  Visit Site
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer gap-2 text-rose-600 focus:bg-rose-50 focus:text-rose-700"
                  onSelect={logout}
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className={`mx-auto space-y-3 px-3 py-3 sm:space-y-4 sm:px-6 sm:py-5 ${isServiceHome ? "max-w-4xl" : "max-w-7xl"}`}>
        {isServiceHome ? (
          <>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h1 className="text-base font-semibold tracking-tight text-slate-900 sm:text-xl">How can we help you, {firstName}?</h1>
                <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">Choose a service to start your application.</p>
              </div>
              <Link href="/user/applications" className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] sm:inline-flex font-semibold text-[#294d6b] shadow-sm transition hover:bg-slate-50">
                <FolderOpen className="h-4 w-4" /> My Applications
              </Link>
            </div>
            <section aria-label="Start an application"><ServiceCards /></section>
            {children}
          </>
        ) : (
          <section className={`rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-4 ${isWide ? "" : "mx-auto max-w-4xl"}`}>{children}</section>
        )}
      </main>
    </div>
  );
}
