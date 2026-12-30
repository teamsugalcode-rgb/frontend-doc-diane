export const MAX_IMAGE_BYTES = 50 * 1024 * 1024;

/** Returns the image unchanged when it fits the limit; otherwise a smaller copy that does. */
export async function shrinkImage(file: File, maxBytes = MAX_IMAGE_BYTES): Promise<Blob> {
  if (file.size <= maxBytes) return file;

  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    // File size follows the pixel count, so start from the ratio. Browsers can't draw canvases much over 8000 px.
    let scale = Math.min(0.95 * Math.sqrt(maxBytes / file.size), 8000 / Math.max(img.naturalWidth, img.naturalHeight));
    for (let i = 0; i < 10; i++, scale *= 0.7) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, file.type, 0.92));
      if (blob && blob.size <= maxBytes) return blob;
    }
  } finally {
    URL.revokeObjectURL(url);
  }
  throw new Error('This image is too large to resize. Choose a smaller one.');
}
