const IMGBB_KEY = process.env.NEXT_PUBLIC_IMGBB_KEY ?? "";

export interface UploadedImage {
  url: string;
  deleteUrl?: string;
}

/** Upload a File to ImgBB; returns the hosted URL (validated server-side too). */
export async function uploadToImgbb(file: File): Promise<UploadedImage> {
  if (!IMGBB_KEY) throw new Error("Image uploads are not configured (missing NEXT_PUBLIC_IMGBB_KEY)");
  const form = new FormData();
  form.set("image", file);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, { method: "POST", body: form });
  if (!res.ok) throw new Error("Image upload failed. Please try again.");
  const body = (await res.json()) as { data?: { url?: string; delete_url?: string } };
  const url = body.data?.url;
  if (!url) throw new Error("Image upload failed. Please try again.");
  return { url, deleteUrl: body.data?.delete_url };
}
