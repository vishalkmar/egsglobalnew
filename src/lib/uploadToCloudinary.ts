export type UploadedDoc = {
  index: number;
  url: string;
  originalName: string;
  mimeType: string;
  size: number;
};

/** Uploads one file to Cloudinary and returns its URL + metadata. */
export async function uploadToCloudinary(file: File, index: number): Promise<UploadedDoc> {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "";
  const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "";
  if (!cloudName || !preset) throw new Error("File upload is not configured. Please contact support.");

  const fd = new FormData();
  fd.append("file", file);
  fd.append("upload_preset", preset);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
    method: "POST",
    body: fd,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `Upload failed for ${file.name}`);

  return {
    index,
    url: String(data?.secure_url || data?.url || ""),
    originalName: file.name,
    mimeType: file.type,
    size: file.size,
  };
}

/** Uploads all files (order preserved, index starts at 1). */
export const uploadAll = (files: File[]) =>
  Promise.all(files.map((file, i) => uploadToCloudinary(file, i + 1)));
