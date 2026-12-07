/**
 * Menyisipkan parameter optimasi ukuran, format (WebP/AVIF), dan kompresi otomatis
 * ke URL Cloudinary tanpa mengubah foto asli di server.
 */
export function getOptimizedImageUrl(url, width = 600) {
  if (!url || typeof url !== 'string') return url;

  // Hanya proses jika URL berasal dari Cloudinary dan belum memiliki transformasi
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }

  // f_auto: otomatis WebP/AVIF sesuai browser
  // q_auto:eco: kompresi ringan untuk daftar/galeri agar super cepat dimuat
  // c_limit,w_${width}: batasi lebar maksimal sesuai ukuran kartu tampilan
  const transformation = `f_auto,q_auto:eco,c_limit,w_${width}`;

  return url.replace('/upload/', `/upload/${transformation}/`);
}