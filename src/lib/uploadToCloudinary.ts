import { apiFetch } from "@/lib/http";

export type UploadedDoc = {
  index: number;
  url: string;
  originalName: string;
  mimeType: string;
  size: number;
};

const MAX_BYTES = 5 * 1024 * 1024;

/**
 * Uploads one file through our backend (POST /api/uploads), which stores it on Cloudinary.
 * No Cloudinary settings live in the browser. Needs a logged-in user.
 */
export async function uploadToCloudinary(file: File, index: number): Promise<UploadedDoc> {
  if (file.size > MAX_BYTES) throw new Error(`${file.name} is larger than 5 MB.`);

  const res = await apiFetch("/uploads", {
    method: "POST",
    body: file,
    headers: { "Content-Type": "application/octet-stream", "X-File-Name": encodeURIComponent(file.name) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.file?.url) {
    const err: any = new Error(data?.message || `Upload failed for ${file.name}`);
    err.status = res.status;
    throw err;
  }

  return {
    index,
    url: String(data.file.url),
    originalName: String(data.file.originalName || file.name),
    mimeType: String(data.file.mimeType || file.type),
    size: Number(data.file.size || file.size),
  };
}

/** Uploads all files (order preserved, index starts at 1). */
export const uploadAll = (files: File[]) =>
  Promise.all(files.map((file, i) => uploadToCloudinary(file, i + 1)));
