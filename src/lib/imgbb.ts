const IMGBB_KEY = (process.env.NEXT_PUBLIC_IMGBB_API_KEY || "").trim();

export function isImgbbConfigured(): boolean {
  return Boolean(IMGBB_KEY) && !/^your[_-]/i.test(IMGBB_KEY) && !/placeholder|_here$/i.test(IMGBB_KEY);
}

/** Uploads a local image file to imgbb and returns its hosted URL. */
export async function uploadImageToImgbb(file: File): Promise<string> {
  if (!isImgbbConfigured()) {
    throw new Error("Image uploads are not configured. Paste a hosted image URL instead.");
  }
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose an image file (PNG, JPG, WebP or GIF).");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image is too large. Please choose a file under 5 MB.");
  }

  const form = new FormData();
  form.append("image", file);
  form.append("name", `pixelmart-${Date.now()}`);

  let response: Response;
  try {
    response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(IMGBB_KEY)}`, {
      method: "POST",
      body: form,
    });
  } catch {
    throw new Error("Could not reach imgbb. Check your connection or paste an image URL instead.");
  }

  const payload = (await response.json().catch(() => null)) as
    | { success?: boolean; data?: { url?: string; display_url?: string }; error?: { message?: string } }
    | null;

  const url = payload?.data?.display_url || payload?.data?.url;
  if (!response.ok || !payload?.success || !url) {
    throw new Error(payload?.error?.message || "Image upload failed. Please try again or paste a URL.");
  }
  return url;
}
