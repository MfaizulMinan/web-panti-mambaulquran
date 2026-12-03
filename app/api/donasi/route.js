import { NextResponse } from 'next/server';
import cloudinary from '@/lib/cloudinary';
import { createAdminSupabase } from '@/lib/supabaseServer';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

// Kata kunci indikator struk transfer / mutasi bank & e-wallet Indonesia
const TRANSFER_KEYWORDS = [
  'berhasil', 'sukses', 'transaksi', 'transfer', 'nominal', 'jumlah',
  'total', 'penerima', 'rekening', 'yayasan',
  'bca', 'mybca', 'bri', 'brimo', 'mandiri', 'livin', 'bni', 'wondr',
  'bsi', 'byond', 'cimb', 'octo', 'seabank', 'jago', 'blu', 'superbank',
  'jenius', 'neobank', 'allo', 'permata', 'danamon', 'panin', 'ocbc',
  'btn', 'jatim', 'jconnect', 'jakone', 'bjb',
  'qris', 'gopay', 'ovo', 'dana', 'shopeepay',
  'mamba', 'quran', '008601003257309', '0086-0100-3257-309', 'rp'
];

// Kata kunci tujuan donasi (rekening / nama yayasan)
const TARGET_KEYWORDS = [
  'yayasan mamba ul quran',
  'yayasan',
  'mamba',
  'quran',
  '008601003257309',
  '0086-0100-3257-309',
];

const MONTH_MAP = {
  jan: 0, januari: 0, january: 0,
  feb: 1, februari: 1, february: 1,
  mar: 2, maret: 2, march: 2,
  apr: 3, april: 3,
  mei: 4, may: 4,
  jun: 5, juni: 5, june: 5,
  jul: 6, juli: 6, july: 6,
  agu: 7, agustus: 7, aug: 7, august: 7,
  sep: 8, september: 8,
  okt: 9, oktober: 9, oct: 9, october: 9,
  nov: 10, november: 10,
  des: 11, desember: 11, dec: 11, december: 11,
};

function normalizeForMatch(text) {
  return text
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseDetectedDates(text) {
  const dates = [];

  // Format YYYY-MM-DD atau YYYY/MM/DD
  for (const m of text.matchAll(/\b(20\d{2})[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\d|3[01])\b/g)) {
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (!Number.isNaN(d.getTime())) dates.push(d);
  }

  // Format DD/MM/YYYY atau DD-MM-YYYY
  for (const m of text.matchAll(/\b(0?[1-9]|[12]\d|3[01])[-/](0?[1-9]|1[0-2])[-/](20\d{2})\b/g)) {
    const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
    if (!Number.isNaN(d.getTime())) dates.push(d);
  }

  // Format DD <Bulan> YYYY (contoh: 02 Des 2026 atau 2 Desember 2026)
  for (const m of text.matchAll(/\b(0?[1-9]|[12]\d|3[01])\s+([a-zA-Z]+)\s+(20\d{2})\b/g)) {
    const monthIdx = MONTH_MAP[m[2].toLowerCase()];
    if (monthIdx !== undefined) {
      const d = new Date(Number(m[3]), monthIdx, Number(m[1]));
      if (!Number.isNaN(d.getTime())) dates.push(d);
    }
  }

  return dates;
}

function hasRecentDate(text, maxAgeDays = 3) {
  const detected = parseDetectedDates(text);
  // Jika tanggal tidak terbaca oleh OCR, jangan blokir keras agar donatur asli tidak gagal
  if (detected.length === 0) return { ok: true, reason: 'no_date_detected' };

  const now = new Date();
  const maxPastMs = maxAgeDays * 24 * 60 * 60 * 1000;
  const maxFutureMs = 24 * 60 * 60 * 1000; // toleransi zona waktu / jam

  const isValid = detected.some((d) => {
    const diffMs = now.getTime() - d.getTime();
    return diffMs >= -maxFutureMs && diffMs <= maxPastMs;
  });

  return { ok: isValid, reason: isValid ? 'recent_date' : 'stale_or_invalid_date' };
}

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

    const ocrFormData = new FormData();
    ocrFormData.append(
      'file',
      new Blob([buffer], { type: file.type }),
      file.name || 'proof.jpg'
    );
    ocrFormData.append('language', 'eng');
    ocrFormData.append('isOverlayRequired', 'false');
    ocrFormData.append('OCREngine', '2');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4800);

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

      console.log('[DEBUG OCR] HTTP status:', ocrResponse.status);
      console.log('[DEBUG OCR] IsErroredOnProcessing:', ocrData?.IsErroredOnProcessing);
      console.log('[DEBUG OCR] ErrorMessage:', ocrData?.ErrorMessage);
      console.log('[DEBUG OCR] ParsedText:', JSON.stringify(ocrData?.ParsedResults?.[0]?.ParsedText || ''));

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

    // 4. Cek kecocokan kata kunci umum, tujuan donasi, dan tanggal terbaru
    const normalizedText = normalizeForMatch(extractedText);
    const matchedKeywords = TRANSFER_KEYWORDS.filter((kw) => normalizedText.includes(kw));
    const matchedTargets = TARGET_KEYWORDS.filter((kw) => normalizedText.includes(kw));
    const dateCheck = hasRecentDate(extractedText, 3);

    console.log('[DEBUG OCR] Matched keywords:', matchedKeywords, '| Count:', matchedKeywords.length);
    console.log('[DEBUG OCR] Matched targets:', matchedTargets, '| Count:', matchedTargets.length);
    console.log('[DEBUG OCR] Date check:', dateCheck);

    if (matchedKeywords.length < 2 || matchedTargets.length < 1) {
      return NextResponse.json(
        {
          error:
            'Bukti transfer tidak valid atau tujuan transfer belum sesuai dengan rekening/nama yayasan.',
        },
        { status: 400 }
      );
    }

    if (!dateCheck.ok) {
      return NextResponse.json(
        {
          error:
            'Tanggal pada bukti transfer tidak sesuai atau sudah kedaluwarsa. Harap unggah bukti transfer terbaru.',
        },
        { status: 400 }
      );
    }

    // 5. Lolos validasi -> Upload bukti transfer asli ke Cloudinary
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
        ocr_raw_text: extractedText.slice(0, 1000),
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