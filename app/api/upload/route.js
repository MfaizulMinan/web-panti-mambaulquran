import { NextResponse } from 'next/server';
import cloudinary from '@/lib/cloudinary';
import { createServerSupabase } from '@/lib/supabaseServer';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

// Folder unggah yang diizinkan — klien tidak boleh menentukan path bebas
const ALLOWED_FOLDERS = [
  'panti-mambaul-quran/articles',
  'panti-mambaul-quran/gallery',
];

// Prefix public_id yang boleh dihapus lewat endpoint ini
const ALLOWED_PUBLIC_ID_PREFIXES = [
  'panti-mambaul-quran/articles/',
  'panti-mambaul-quran/gallery/',
  'panti-mambaul-quran/donations/',
];

async function requireAdmin() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Unauthorized: Silakan login terlebih dahulu.', status: 401 };
  }
  if (user.app_metadata?.role !== 'admin') {
    return { error: 'Forbidden: Aksi ini hanya untuk pengurus.', status: 403 };
  }
  return { user };
}

// POST: Upload gambar (Khusus Admin) dengan Auto-Compress & Auto-WebP
export async function POST(request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const folder = String(formData.get('folder') || '');

    if (!ALLOWED_FOLDERS.includes(folder)) {
      return NextResponse.json(
        { error: 'Folder unggah tidak diizinkan.' },
        { status: 400 }
      );
    }

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'File gambar tidak ditemukan.' }, { status: 400 });
    }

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

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          format: 'webp',
          transformation: [
            { width: 1280, crop: 'limit' },
            { quality: 'auto:good' },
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

// DELETE: Hapus gambar dari Cloudinary (Khusus Admin)
export async function DELETE(request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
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

    const allowed = ALLOWED_PUBLIC_ID_PREFIXES.some((prefix) =>
      String(publicId).startsWith(prefix)
    );
    if (!allowed) {
      return NextResponse.json(
        { error: 'public_id tidak diizinkan untuk dihapus.' },
        { status: 400 }
      );
    }

    const isPrivateDonation = String(publicId).startsWith(
    "panti-mambaul-quran/donations/"
    );

    await cloudinary.uploader.destroy(publicId, {
      invalidate: true,
      ...(isPrivateDonation ? { type: "private" } : {}),
    });
    return NextResponse.json({ message: 'Gambar berhasil dihapus dari penyimpanan.' });
  } catch (error) {
    console.error('Delete image error:', error);
    return NextResponse.json({ error: 'Gagal menghapus gambar.' }, { status: 500 });
  }
}