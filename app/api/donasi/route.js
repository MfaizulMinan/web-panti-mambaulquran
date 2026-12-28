import crypto from 'crypto';
import { NextResponse } from 'next/server';
import cloudinary from '@/lib/cloudinary';
import { createAdminSupabase } from '@/lib/supabaseServer';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 4.5 * 1024 * 1024; // Selaras dengan batas maksimal payload Vercel (4.5MB)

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

  for (const m of text.matchAll(/\b(20\d{2})[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\d|3[01])\b/g)) {
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (!Number.isNaN(d.getTime())) dates.push(d);
  }

  for (const m of text.matchAll(/\b(0?[1-9]|[12]\d|3[01])[-/](0?[1-9]|1[0-2])[-/](20\d{2})\b/g)) {
    const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
    if (!Number.isNaN(d.getTime())) dates.push(d);
  }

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
  if (detected.length === 0) return { ok: true, reason: 'no_date_detected' };

  const now = new Date();
  const maxPastMs = maxAgeDays * 24 * 60 * 60 * 1000;
  const maxFutureMs = 24 * 60 * 60 * 1000;

  const isValid = detected.some((d) => {
    const diffMs = now.getTime() - d.getTime();
    return diffMs >= -maxFutureMs && diffMs <= maxPastMs;
  });

  return { ok: isValid, reason: isValid ? 'recent_date' : 'stale_or_invalid_date' };
}

// Ekstrak semua kemungkinan angka nominal rupiah dari teks hasil OCR
function extractDetectedAmounts(text) {
  const amounts = new Set();

  // Bersihkan angka rekening yayasan agar tidak ikut terbaca sebagai nominal
  const cleanedText = text.replace(/0086[-\s]?0100[-\s]?3257[-\s]?309/g, ' ');

  // 1. Format berawalan Rp / IDR (contoh: Rp 50.000, Rp50.000,00, IDR 100,000)
  const currencyRegex = /(?:rp|idr)\.?\s*([0-9]{1,3}(?:[.,][0-9]{3})+|[0-9]{4,9})(?:[.,]00\b)?/gi;
  for (const m of cleanedText.matchAll(currencyRegex)) {
    const digits = m[1].replace(/[.,]/g, '');
    const val = Number(digits);
    if (val >= 1000 && val <= 1000000000) amounts.add(val);
  }

  // 2. Format angka ribuan bertitik/koma tanpa awalan Rp (contoh: 50.000 atau 1.250.000)
  const formattedNumberRegex = /\b([1-9][0-9]{0,2}(?:[.,][0-9]{3})+)(?:[.,]00\b)?\b/g;
  for (const m of cleanedText.matchAll(formattedNumberRegex)) {
    const digits = m[1].replace(/[.,]/g, '');
    const val = Number(digits);
    if (val >= 1000 && val <= 1000000000) amounts.add(val);
  }

  return Array.from(amounts);
}

// Ekstrak ID Transaksi / Nomor Referensi unik dari struk bank/e-wallet (GoPay, QRIS, dll.)
function extractReferenceId(text) {
  const patterns = [
    /(?:id\s*transaksi|transaction\s*id|no\.?\s*referensi|nomor\s*referensi|no\.?\s*ref|ref\.?\s*no|rrn|retrieval\s*ref(?:erence)?\s*no|kode\s*transaksi|order\s*id)\s*[:#-]?\s*([A-Z0-9-]{8,40})/i,
    /\b(GP[A-Z0-9]{8,30})\b/i, // Kode transaksi GoPay
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const ref = match[1].trim().toUpperCase();
      // Hindari salah tangkap nomor rekening yayasan
      if (!ref.includes('008601003257309') && !ref.includes('0086-0100-3257-309')) {
        return ref;
      }
    }
  }

  return null;
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const donorNameRaw = formData.get('donor_name');
    const amountRaw = formData.get('amount');
    const file = formData.get('proof');

    // 1. Validasi Input Dasar (Redaksi konsisten dengan frontend)
    const donorName = donorNameRaw && donorNameRaw.trim() !== '' ? donorNameRaw.trim() : 'Hamba Allah';
    const amount = Number(String(amountRaw || '').replace(/[^0-9]/g, ''));

    if (!amount || amount < 1000) {
      return NextResponse.json(
        { error: 'Masukkan nominal transfer yang valid (minimal Rp 1.000).' },
        { status: 400 }
      );
    }

    if (!file || typeof file === 'string') {
      return NextResponse.json(
        { error: 'Silakan unggah foto/screenshot bukti transfer terlebih dahulu.' },
        { status: 400 }
      );
    }

    // 2. Validasi File (NFR-07)
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'Format gambar tidak didukung. Gunakan file JPG, PNG, atau WEBP.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'Ukuran file bukti transfer melebihi batas maksimal server (4.5MB).' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 2b. Cek Duplikat File via Hash SHA-256 sebelum panggil OCR & Cloudinary (hemat kuota!)
    const proofHash = crypto.createHash('sha256').update(buffer).digest('hex');
    const supabaseAdmin = createAdminSupabase();

    const { data: existingHash } = await supabaseAdmin
      .from('donations')
      .select('id')
      .eq('proof_hash', proofHash)
      .maybeSingle();

    if (existingHash) {
      return NextResponse.json(
        { error: 'Bukti transfer ini sudah pernah digunakan sebelumnya.' },
        { status: 409 }
      );
    }

    // 3. Proses Validasi OCR via OCR.space API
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
      if (ocrData?.ParsedResults?.[0]?.ParsedText) {
        extractedText = ocrData.ParsedResults[0].ParsedText;
      }
    } catch (ocrErr) {
      clearTimeout(timeoutId);
      console.error('OCR timeout/error:', ocrErr);
      return NextResponse.json(
        { error: 'Gambar gagal diverifikasi karena melebihi batas waktu atau format tidak sesuai. Pastikan Anda mengunggah bukti transfer yang sah dan coba lagi.' },
        { status: 408 }
      );
    }

    // 4. Cek kecocokan kata kunci, tujuan donasi, tanggal, nomor referensi, & nominal
    const normalizedText = normalizeForMatch(extractedText);
    const matchedKeywords = TRANSFER_KEYWORDS.filter((kw) => normalizedText.includes(kw));
    const matchedTargets = TARGET_KEYWORDS.filter((kw) => normalizedText.includes(kw));
    const dateCheck = hasRecentDate(extractedText, 3);
    const detectedAmounts = extractDetectedAmounts(extractedText);
    const referenceId = extractReferenceId(extractedText);

    console.log('[DEBUG OCR] Detected amounts:', detectedAmounts, '| User input:', amount);
    console.log('[DEBUG OCR] Reference ID:', referenceId);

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

    // Validasi kecocokan nominal yang diinput dengan nominal di bukti transfer
    if (detectedAmounts.length === 0) {
      return NextResponse.json(
        {
          error:
            'Nominal transfer tidak terbaca jelas pada gambar. Pastikan nominal pada bukti transfer terlihat jelas.',
        },
        { status: 400 }
      );
    }

    if (!detectedAmounts.includes(amount)) {
      return NextResponse.json(
        {
          error:
            'Nominal yang dimasukkan tidak sesuai dengan nominal pada bukti transfer.',
        },
        { status: 400 }
      );
    }

    // Cek duplikat Nomor Referensi / ID Transaksi (anti screenshot ulang / crop ulang)
    if (referenceId) {
      const { data: existingRef } = await supabaseAdmin
        .from('donations')
        .select('id')
        .eq('reference_id', referenceId)
        .maybeSingle();

      if (existingRef) {
        return NextResponse.json(
          { error: 'Transaksi dengan nomor referensi ini sudah pernah tercatat.' },
          { status: 409 }
        );
      }
    }

    // 5. Lolos validasi -> Upload bukti transfer asli ke Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'panti-mambaul-quran/donations',
          resource_type: 'image',
          type: 'private',
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(buffer);
    });

    // 6. Simpan ke tabel donations menggunakan Service Role Key
    const { error: dbError } = await supabaseAdmin.from('donations').insert([
      {
        donor_name: donorName,
        amount: amount,
        proof_url: uploadResult.secure_url,
        proof_public_id: uploadResult.public_id,
        proof_hash: proofHash,
        reference_id: referenceId,
        ocr_raw_text: extractedText.slice(0, 1000),
      },
    ]);

    if (dbError) {
      console.error('Supabase insert donation error:', dbError);
      // Tangani jika terbentur constraint UNIQUE di level database (race condition)
      if (dbError.code === '23505') {
        return NextResponse.json(
          { error: 'Bukti transfer atau transaksi ini sudah pernah tercatat.' },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: 'Gagal menyimpan data donasi ke database.' }, { status: 500 });
    }

    return NextResponse.json({
      message: 'Alhamdulillah, jazakumullahu khairan katsiran. Bukti transfer telah terverifikasi dan donasi Anda berhasil dicatat. Semoga Allah membalas kebaikan Anda dengan keberkahan yang berlipat.',
    });
  } catch (error) {
    console.error('Donation API error:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan pada server.' }, { status: 500 });
  }
}