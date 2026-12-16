interface ReadOptions {
  /** Longest edge in px; larger images are scaled down so they fit in localStorage. */
  maxDimension: number;
  /** Keep transparency (PNG) instead of compressing to JPEG. */
  keepAlpha?: boolean;
}

/** Reads a local file into a (resized) data URL. Nothing is uploaded anywhere. */
export function readImageFile(file: File, { maxDimension, keepAlpha }: ReadOptions): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Please choose an image file."));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("The file could not be read."));
    reader.onload = () => {
      const source = String(reader.result);
      if (file.type === "image/svg+xml" || file.type === "image/gif") return resolve(source);
      const img = new Image();
      img.onerror = () => reject(new Error("That image could not be decoded."));
      img.onload = () => {
        const ratio = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * ratio);
        canvas.height = Math.round(img.height * ratio);
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(source);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(keepAlpha ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = source;
    };
    reader.readAsDataURL(file);
  });
}
