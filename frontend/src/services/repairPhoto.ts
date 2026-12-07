export async function prepareRepairPhoto(
  file: File
): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Select a JPEG, PNG or WebP image.");
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Image must be smaller than 10 MB.");
  }

  const bitmap = await createImageBitmap(file);

  try {
    const scale = Math.min(
      1, 640 / Math.max(bitmap.width, bitmap.height)
    );

    const canvas = document.createElement("canvas");

    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("Image processing unavailable.");
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const photo = canvas.toDataURL("image/jpeg", 0.65);

    if (photo.length > 200000) {
      throw new Error("Compressed image too large.");
    }

    return photo;
  } finally {
    bitmap.close();
  }
}
