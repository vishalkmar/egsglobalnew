import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowUpRight, ChevronDown, Menu, UserRound } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import BrandLogo from "./BrandLogo";
import { getCurrentUser, logoutUser, type SessionUser } from "@/lib/http";

const services = [
  { name: "MEA Attestation", path: "/MEA-Attention" },
  { name: "PCC Legalisation & Appostille", path: "/PCC-Legalisation" },
  { name: "Translation Services", path: "/Translation-services" },
  { name: "HRD Attestation", path: "/HRD-Attestation" },
  { name: "Sticker Visa", path: "/visa/sticker-visa" },
  { name: "E-Visa", path: "/visa/e-visa" },
  { name: "Assistance in Appointment & Submission", path: "/Assistance-in-Sumission" },
  { name: "Insurance & Dummy Ticket", path: "/insurance-dummy-ticket" },
  { name: "Meet & Greet Assistance in Delhi", path: "/meet-greet" },
  { name: "Accommodation Assistance in Delhi", path: "/accommodation-assistant" },
];

export default function Header() {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  // logged-in state comes from the server session (httpOnly cookie), never from storage
  const [user, setUser] = useState<SessionUser | null>(null);
  useEffect(() => {
    setMobileOpen(false);
    setServicesOpen(false);
    let alive = true;
    getCurrentUser().then((u) => alive && setUser(u));
    return () => {
      alive = false;
    };
  }, [location]);
  const logout = async () => {
    await logoutUser(); // revokes the session on the server
    window.location.replace("/");
  };
  const navLink = (label: string, href: string) => <Link href={href} className="site-nav-link" aria-current={location === href ? "page" : undefined}>{label}</Link>;
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href="/" aria-label="EGS Group home" className="site-brand"><BrandLogo /></Link>
        <nav aria-label="Main navigation" className="site-desktop-nav">
          {navLink("Home", "/")}{navLink("About", "/about")}
          <DropdownMenu>
            <DropdownMenuTrigger className="site-nav-link site-services-trigger">Services <ChevronDown size={14} /></DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="site-services-menu">
              {services.map(service => <DropdownMenuItem key={service.path} asChild><Link href={service.path}>{service.name}<ArrowUpRight size={13} /></Link></DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
          {navLink("Contact", "/contact")}
        </nav>
        <div className="site-header__actions">
          {/* logged out: "Book Online" is the login. Logged in: account menu with the dashboard, where services are booked */}
          {user ? <DropdownMenu>
            <DropdownMenuTrigger className="site-account" aria-label="My account">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#294d6b] text-xs font-bold text-white">{(user.name || user.email || "U").trim().charAt(0).toUpperCase()}</span>
              <span className="max-w-[9rem] truncate">{(user.name || "My Account").split(" ")[0]}</span><ChevronDown size={13} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild><Link href="/user/dashboard">Dashboard</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link href="/user/applications">My Applications</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link href="/user/profile">Profile</Link></DropdownMenuItem>
              <DropdownMenuItem onSelect={logout}>Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu> : <Link href="/user/login" className="site-button site-header__cta">Book Online <ArrowUpRight size={15} /></Link>}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild><button className="site-menu-button" aria-label="Open navigation"><Menu size={22} /></button></SheetTrigger>
            <SheetContent className="site-mobile-menu" aria-describedby={undefined}>
              <SheetTitle className="sr-only">EGS Group navigation</SheetTitle>
              <Link href="/" onClick={() => setMobileOpen(false)}><BrandLogo /></Link>
              <nav aria-label="Mobile navigation">
                {navLink("Home", "/")}{navLink("About", "/about")}
                <button className="site-nav-link" aria-expanded={servicesOpen} onClick={() => setServicesOpen(v => !v)}>Services <ChevronDown size={16} /></button>
                {servicesOpen && <div className="site-mobile-services">{services.map(service => <Link key={service.path} href={service.path} onClick={() => setMobileOpen(false)}>{service.name}<ArrowUpRight size={13} /></Link>)}</div>}
                {navLink("Contact", "/contact")}
                {user ? <>
                  <Link href="/user/dashboard" className="site-button" onClick={() => setMobileOpen(false)}><UserRound size={16} /> Dashboard</Link>
                  <button className="site-nav-link" onClick={logout}>Logout</button>
                </> : <Link href="/user/login" className="site-button" onClick={() => setMobileOpen(false)}>Book Online <ArrowUpRight size={16} /></Link>}
              </nav>
              <a href="tel:+918199050506" className="site-mobile-phone">+91 8199050506</a>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
