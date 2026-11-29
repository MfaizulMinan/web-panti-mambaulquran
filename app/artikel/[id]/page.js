import Link from "next/link";

export default function DetailArtikel({ params }) {
  // Nanti data ini akan diambil dari Supabase berdasarkan params.id
  // Untuk sekarang kita hardcode dulu tampilannya
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      
      {/* NAVBAR (Sederhana) */}
      <nav className="bg-white/90 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200">
        <div className="container mx-auto px-6 py-3 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-3">
            <img src="/logo.png" alt="Logo YPMQ" className="w-10 h-10 object-contain" />
            <span className="text-lg font-bold text-blue-950">Panti Mamba'ul Qur'an</span>
          </Link>
        </div>
      </nav>

      {/* KONTEN ARTIKEL */}
      <main className="flex-grow container mx-auto px-6 py-12 max-w-4xl">
        <Link href="/artikel" className="text-blue-700 font-semibold hover:underline mb-8 inline-block">
          &larr; Kembali ke Daftar Artikel
        </Link>

        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200">
          {/* Gambar Utama */}
          <div className="w-full h-[300px] md:h-[450px] bg-slate-300 bg-cover bg-center" 
               style={{backgroundImage: "url('https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1200')"}}>
          </div>

          <div className="p-8 md:p-12">
            {/* Meta Data */}
            <div className="flex items-center gap-4 mb-4">
              <span className="text-sm font-bold text-purple-600 uppercase tracking-wider">Kegiatan</span>
              <span className="text-sm font-semibold text-slate-400">12 November 2024</span>
            </div>

            {/* Judul */}
            <h1 className="text-3xl md:text-4xl font-extrabold text-blue-950 mb-6 leading-tight">
              Keceriaan Outbound Anak-Anak Panti di Akhir Pekan
            </h1>

            {/* Isi Teks */}
            <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed space-y-4">
              <p>
                Akhir pekan kemarin menjadi momen yang sangat ditunggu-tunggu oleh anak-anak Panti Asuhan Mamba'ul Qur'an. Berkat dukungan dari para donatur, kami berhasil mengadakan kegiatan outbound sederhana di area panti.
              </p>
              <p>
                Kegiatan ini tidak hanya bertujuan untuk bersenang-senang, tetapi juga untuk melatih kerja sama tim, keberanian, dan kemandirian anak-anak. Berbagai permainan seru seperti estafet air dan tarik tambang berhasil membuat suasana penuh tawa dan keceriaan.
              </p>
              <p>
                Kami mengucapkan terima kasih yang sebesar-besarnya kepada semua pihak yang telah membantu terlaksananya acara ini. Semoga kebahagiaan hari ini menjadi energi baru bagi anak-anak untuk terus semangat belajar.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER SINGKAT */}
      <footer className="bg-blue-950 py-8 text-slate-300 text-sm border-t-[6px] border-yellow-400 text-center">
        <p>© {new Date().getFullYear()} Panti Asuhan Mamba'ul Qur'an Sidoarjo.</p>
      </footer>
    </div>
  );
}