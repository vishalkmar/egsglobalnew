/** Admin API (httpOnly cookie session, CSRF header, auto refresh) + file download helpers */
import { apiFetch } from "@/lib/http";

export async function adminFetch<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await apiFetch(`/secureadmin${path}`, init);
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    window.location.replace("/admin/login");
    throw new Error("Session expired. Please sign in again.");
  }
  if (!res.ok || data?.success === false) throw new Error(data?.message || "Request failed");
  return data as T;
}

export type AdminDoc = {
  id?: string;
  index: number;
  kind?: "document" | "passport";
  originalName?: string;
  mimeType?: string;
  size?: number;
  url: string;
};

/** Only Cloudinary https links are ever opened/rendered (never javascript:, data:, http:) */
export const safeUrl = (u?: string) => (/^https:\/\/res\.cloudinary\.com\//i.test(String(u || "")) ? String(u) : undefined);

export const docKind = (d: AdminDoc) => (d.kind === "passport" || Number(d.index) >= 1000 ? "passport" : "document");

export const isImage = (d: AdminDoc) =>
  (d.mimeType || "").startsWith("image/") || /\.(png|jpe?g|webp|gif)(\?|$)/i.test(d.url);
export const isPdf = (d: AdminDoc) => (d.mimeType || "").includes("pdf") || /\.pdf(\?|$)/i.test(d.url);

const extFromUrl = (url: string) => url.split("?")[0].match(/\.([a-z0-9]{2,5})$/i)?.[1] || "";

/** File name with an extension, so downloads open correctly */
export const fileNameOf = (d: AdminDoc, fallback = "file") => {
  const base = (d.originalName || fallback).trim();
  if (/\.[a-z0-9]{2,5}$/i.test(base)) return base;
  const ext = extFromUrl(d.url) || (isPdf(d) ? "pdf" : "");
  return ext ? `${base}.${ext}` : base;
};

/** Downloads a file (blob download; falls back to Cloudinary's attachment URL) */
export async function downloadFile(rawUrl: string, name: string) {
  const url = safeUrl(rawUrl);
  if (!url) return;
  try {
    const res = await fetch(url, { mode: "cors" });
    if (!res.ok) throw new Error("fetch failed");
    const blob = await res.blob();
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 2000);
  } catch {
    const forced = /res\.cloudinary\.com/.test(url) && url.includes("/upload/")
      ? url.replace("/upload/", "/upload/fl_attachment/")
      : url;
    window.open(forced, "_blank", "noopener");
  }
}

export async function downloadAll(docs: AdminDoc[], prefix = "") {
  for (let i = 0; i < docs.length; i++) {
    const d = docs[i];
    await downloadFile(d.url, `${prefix}${fileNameOf(d, `file-${i + 1}`)}`);
    await new Promise((r) => setTimeout(r, 350)); // let the browser handle each download
  }
}
