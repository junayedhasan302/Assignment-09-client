const MAX_TARGET_BYTES = 4.5 * 1024 * 1024;
const MAX_DIMENSION = 1920;

/**
 * Compresses large non-GIF images in the browser so uploads stay under the 5MB server limit.
 */
export async function prepareImageForUpload(file) {
  if (!file || file.size <= MAX_TARGET_BYTES || file.type === "image/gif") {
    return file;
  }

  const imageUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not read selected image."));
      el.src = imageUrl;
    });

    const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, width, height);

    for (const quality of [0.85, 0.72, 0.6]) {
      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality)
      );
      if (blob && blob.size <= MAX_TARGET_BYTES) {
        const baseName = file.name.replace(/\.[^/.]+$/, "") || "upload";
        return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
      }
    }

    return file;
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}
