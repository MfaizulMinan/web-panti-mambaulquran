import { NextResponse } from 'next/server';
import cloudinary from '@/lib/cloudinary';
import { createServerSupabase } from '@/lib/supabaseServer';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // Dinaikkan ke 10MB karena akan dikompres otomatis oleh Cloudinary

// POST: Upload gambar (Khusus Admin) dengan Auto-Compress & Auto-WebP
export async function POST(request) {
  try {
    // 1. Cek sesi login admin
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Silakan login terlebih dahulu.' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const folder = formData.get('folder') || 'panti-mambaul-quran';

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'File gambar tidak ditemukan.' }, { status: 400 });
    }

    // 2. Validasi tipe file & ukuran
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'Format file tidak didukung. Hanya menerima JPG, PNG, atau WEBP.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'Ukuran gambar terlalu besar (maksimal 10MB).' },
        { status: 400 }
      );
    }

    // 3. Konversi file ke Buffer dan upload ke Cloudinary (Auto-WebP + Auto-Compress)
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: folder,
          resource_type: 'image',
          format: 'webp', // Otomatis konversi ke WebP saat disimpan
          transformation: [
            { width: 1280, crop: 'limit' }, // Perkecil jika lebar > 1280px, biarkan jika sudah kecil
            { quality: 'auto:good' },       // Kompresi otomatis cerdas tanpa merusak visual
          ],
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(buffer);
    });

    return NextResponse.json({
      url: uploadResult.secure_url,
      public_id: uploadResult.public_id,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Gagal mengunggah gambar ke server.' }, { status: 500 });
  }
}

// DELETE: Hapus gambar dari Cloudinary saat artikel/foto dihapus (Khusus Admin)
export async function DELETE(request) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    let publicId = body?.public_id;

    // Fallback: jika frontend mengirim url penuh Cloudinary
    if (!publicId && body?.url) {
      const cleanUrl = String(body.url).split('?')[0];
      const marker = '/upload/';
      const idx = cleanUrl.indexOf(marker);
      if (idx !== -1) {
        let rest = cleanUrl.slice(idx + marker.length);
        const ver = rest.match(/(?:^|\/)v\d+\/(.+)$/);
        if (ver) rest = ver[1];
        publicId = rest.replace(/\.[^/.]+$/, '');
      }
    }

    if (!publicId) {
      return NextResponse.json({ error: 'public_id wajib diisi.' }, { status: 400 });
    }

    await cloudinary.uploader.destroy(publicId, { invalidate: true });
    return NextResponse.json({ message: 'Gambar berhasil dihapus dari penyimpanan.' });
  } catch (error) {
    console.error('Delete image error:', error);
    return NextResponse.json({ error: 'Gagal menghapus gambar.' }, { status: 500 });
  }
}