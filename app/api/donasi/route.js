import { NextResponse } from 'next/server';
import cloudinary from '@/lib/cloudinary';
import { createAdminSupabase } from '@/lib/supabaseServer';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

// Kata kunci indikator struk transfer / mutasi bank Indonesia
const TRANSFER_KEYWORDS = [
  'berhasil', 'sukses', 'transaksi', 'transfer', 'nominal', 'jumlah',
  'total', 'penerima', 'rekening', 'bri', 'brimo', 'bca', 'mandiri',
  'livin', 'bni', 'bsi', 'qris', 'gopay', 'ovo', 'dana', 'shopeepay',
  'mamba', 'quran', '008601003257309', '0086-0100-3257-309', 'rp'
];

export async function POST(request) {
  try {
    const formData = await request.formData();
    const donorNameRaw = formData.get('donor_name');
    const amountRaw = formData.get('amount');
    const file = formData.get('proof');

    // 1. Validasi Input Dasar
    const donorName = donorNameRaw && donorNameRaw.trim() !== '' ? donorNameRaw.trim() : 'Hamba Allah';
    const amount = Number(String(amountRaw || '').replace(/[^0-9]/g, ''));

    if (!amount || amount < 1000) {
      return NextResponse.json({ error: 'Nominal donasi minimal Rp 1.000.' }, { status: 400 });
    }

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'Foto bukti transfer wajib diunggah.' }, { status: 400 });
    }

    // 2. Validasi File (NFR-07)
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'Format file tidak valid. Harap unggah gambar JPG atau PNG.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'Ukuran gambar maksimal 5MB.' },
        { status: 400 }
      );
    }

    // 3. Proses Validasi OCR via OCR.space API (NFR-03: batas waktu < 5 detik)
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Image = `data:${file.type};base64,${buffer.toString('base64')}`;

    const ocrFormData = new FormData();
    ocrFormData.append('base64Image', base64Image);
    ocrFormData.append('language', 'eng');
    ocrFormData.append('isOverlayRequired', 'false');
    ocrFormData.append('OCREngine', '2'); // Engine 2 lebih akurat membaca angka/struk digital

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4800); // Batas aman 4.8 detik sesuai NFR-03

    let extractedText = '';
    try {
      const ocrResponse = await fetch('https://api.ocr.space/parse/image', {
        method: 'POST',
        headers: {
          apikey: process.env.OCR_SPACE_API_KEY,
        },
        body: ocrFormData,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const ocrData = await ocrResponse.json();
      if (ocrData?.ParsedResults?.[0]?.ParsedText) {
        extractedText = ocrData.ParsedResults[0].ParsedText;
      }
    } catch (ocrErr) {
      clearTimeout(timeoutId);
      console.error('OCR timeout/error:', ocrErr);
      return NextResponse.json(
        { error: 'Gagal memverifikasi bukti transfer tepat waktu. Pastikan gambar jelas dan coba lagi.' },
        { status: 408 }
      );
    }

    // 4. Cek kecocokan kata kunci bukti transfer (UC-04 Alternatif)
    const normalizedText = extractedText.toLowerCase();
    const matchedKeywords = TRANSFER_KEYWORDS.filter((kw) => normalizedText.includes(kw));

    // Wajib mengandung minimal 2 kata kunci transaksi agar gambar acak (selfie/meme) tertolak
    if (matchedKeywords.length < 2) {
      return NextResponse.json(
        {
          error:
            'Bukti transfer tidak valid. Pastikan foto yang diunggah adalah tangkapan layar atau struk bukti transfer yang jelas.',
        },
        { status: 400 }
      );
    }

    // 5. Lolos OCR -> Upload bukti transfer ke Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'panti-mambaul-quran/donations',
          resource_type: 'image',
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(buffer);
    });

    // 6. Simpan ke tabel donations menggunakan Service Role Key (FR-04)
    const supabaseAdmin = createAdminSupabase();
    const { error: dbError } = await supabaseAdmin.from('donations').insert([
      {
        donor_name: donorName,
        amount: amount,
        proof_url: uploadResult.secure_url,
        proof_public_id: uploadResult.public_id,
        ocr_raw_text: extractedText.slice(0, 1000), // Simpan maksimal 1000 karakter untuk audit admin
      },
    ]);

    if (dbError) {
      console.error('Supabase insert donation error:', dbError);
      return NextResponse.json({ error: 'Gagal menyimpan data donasi ke database.' }, { status: 500 });
    }

    return NextResponse.json({
      message: 'Terima kasih! Bukti transfer terverifikasi dan donasi berhasil dicatat.',
    });
  } catch (error) {
    console.error('Donation API error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan pada server.' }, { status: 500 });
  }
}