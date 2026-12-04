export interface CompressedImageResult {
  dataUrl: string;
  sizeBytes: number;
  width: number;
  height: number;
}

/**
 * Mengompresi foto di browser hingga lebar maksimal 600px dalam format JPEG (~40-80 KB)
 * agar ringan disimpan langsung di SQLite tanpa membutuhkan Cloud Storage terpisah.
 */
export async function compressPickupPhoto(
  file: File
): Promise<CompressedImageResult> {
  const imageUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Gagal membaca file gambar."));
      el.src = imageUrl;
    });

    const maxWidth = 600;
    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Browser tidak mendukung pemrosesan gambar.");
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    let quality = 0.75;
    let dataUrl = canvas.toDataURL("image/jpeg", quality);

    // Turunkan kualitas bertahap jika hasil masih > 80 KB agar tetap di rentang target ~40-80 KB
    while (estimateBase64Bytes(dataUrl) > 80 * 1024 && quality > 0.35) {
      quality -= 0.1;
      dataUrl = canvas.toDataURL("image/jpeg", quality);
    }

    return {
      dataUrl,
      sizeBytes: estimateBase64Bytes(dataUrl),
      width: targetWidth,
      height: targetHeight,
    };
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(",");
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  return Math.round((base64.length * 3) / 4);
}
