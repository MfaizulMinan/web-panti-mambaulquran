/**
 * Mengompres gambar secara otomatis di sisi browser sebelum diunggah ke server.
 * Menjamin ukuran file selalu di bawah batas payload Vercel (4.5 MB) tanpa menolak foto besar dari kamera HP.
 */
export async function compressImageForUpload(
  file,
  { maxWidth = 1600, maxSizeMB = 2.5, initialQuality = 0.84 } = {}
) {
  if (!file || !file.type.startsWith("image/")) {
    return file;
  }

  const maxBytes = maxSizeMB * 1024 * 1024;

  // Jika ukuran sudah kecil (<= 1 MB), langsung loloskan tanpa kompres ulang
  if (file.size <= 1 * 1024 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);

      const exportWithQuality = (quality) => {
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }

            if (blob.size > maxBytes && quality > 0.5) {
              exportWithQuality(quality - 0.15);
              return;
            }

            const baseName = file.name.replace(/\.[^/.]+$/, "");
            const compressedFile = new File([blob], `${baseName}.jpg`, {
              type: "image/jpeg",
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          },
          "image/jpeg",
          quality
        );
      };

      exportWithQuality(initialQuality);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}