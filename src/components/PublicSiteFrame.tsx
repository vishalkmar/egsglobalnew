import { ReactNode } from "react";
import { useLocation } from "wouter";
import "@/styles/public-site.css";

export default function PublicSiteFrame({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const portal = location.startsWith("/user") || location.startsWith("/admin");
  return <div className={portal ? undefined : "marketing-site"} data-public-page={portal ? undefined : location}>{children}</div>;
}
