import { api } from "./axios";

function filenameFromDisposition(header: string | undefined, fallback: string): string {
  if (!header) return fallback;
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (utf8?.[1]) {
    try {
      return decodeURIComponent(utf8[1]);
    } catch {
      /* ignore */
    }
  }
  const plain = /filename="?([^";]+)"?/i.exec(header);
  return plain?.[1] || fallback;
}

/** Downloads a purchased asset receipt through the authenticated secure download endpoint. */
export async function downloadPurchasedAsset(productId: string, productName?: string): Promise<void> {
  const response = await api.get(`/orders/download/${productId}`, { responseType: "blob" });
  const blob = new Blob([response.data], { type: "text/plain;charset=utf-8" });
  const disposition = response.headers["content-disposition"] as string | undefined;
  const fallback = `pixelmart-${(productName || "asset").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`;
  const filename = filenameFromDisposition(disposition, fallback);

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
