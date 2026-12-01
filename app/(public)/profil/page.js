export default function Profil() {
  return (
    <>
      {/* HEADER PROFIL */}
      <header className="relative bg-blue-950 text-white py-11 sm:py-16 md:py-20 px-4 md:px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-blue-900 to-purple-900 opacity-95"></div>
        <div className="absolute inset-0 bg-[url('/banner.jpg')] bg-cover bg-bottom opacity-20 z-0"></div>
        <div className="relative z-10 container mx-auto max-w-3xl">
          <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold mb-2.5 md:mb-3.5">Profil Yayasan</h1>
          <p className="text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed">
            Mengenal lebih dekat visi, misi, dan perjalanan Panti Asuhan Mamba'ul Qur'an Sidoarjo.
          </p>
        </div>
      </header>

      {/* KONTEN UTAMA */}
      <div className="container mx-auto px-4 md:px-6 py-10 sm:py-13 md:py-16 max-w-5xl">
        {/* SEJARAH */}
        <section className="mb-12 sm:mb-16 md:mb-20">
          <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
            <div className="w-1.5 md:w-2 h-6 md:h-7 bg-yellow-400 rounded"></div>
            <h2 className="text-base sm:text-xl md:text-2xl font-bold text-blue-950">Sejarah Singkat</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-center">
            <div className="text-slate-600 leading-relaxed text-justify space-y-3 md:space-y-4 text-xs sm:text-sm md:text-base">
              <p>
                <strong>Yayasan Mamba'ul Qur'an Sidoarjo</strong> didirikan pada tahun 2007 berawal dari kepedulian mendalam terhadap anak-anak yatim, piatu, dhuafa, dan terlantar di lingkungan sekitar. Melihat banyaknya anak yang membutuhkan bimbingan moral dan pendidikan yang layak, para pendiri tergerak untuk menyediakan sebuah wadah pengasuhan yang komprehensif.
              </p>
              <p>
                Seiring berjalannya waktu, panti asuhan ini terus berkembang. Dari yang awalnya hanya menampung beberapa anak, kini Yayasan Mamba'ul Qur'an telah menjadi rumah bagi puluhan anak asuh. Kami tidak hanya memberikan tempat tinggal, tetapi juga memastikan anak-anak mendapatkan pendidikan formal, bimbingan agama, serta lingkungan yang penuh dengan kasih sayang.
              </p>
              <p>
                Identitas visual panti yang menggunakan warna kuning, biru tua, dan sentuhan ungu bukanlah sekadar pilihan estetika. Warna-warna ini merupakan warisan dari pendiri pertama, yang memiliki makna filosofis tersendiri: kuning sebagai lambang keceriaan dan harapan, biru tua sebagai lambang ketenangan dan keteguhan, serta ungu yang melambangkan spiritualitas.
              </p>
            </div>
            <div
              className="rounded-xl md:rounded-2xl overflow-hidden shadow-lg h-48 sm:h-64 md:h-[380px] bg-slate-300 bg-cover bg-center"
              style={{ backgroundImage: "url('https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=800')" }}
            ></div>
          </div>
        </section>

        {/* VISI & MISI */}
        <section className="mb-12 sm:mb-16 md:mb-20">
          <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
            <div className="w-1.5 md:w-2 h-6 md:h-7 bg-yellow-400 rounded"></div>
            <h2 className="text-base sm:text-xl md:text-2xl font-bold text-blue-950">Visi & Misi</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
            {/* Visi */}
            <div className="bg-blue-950 p-5 sm:p-7 md:p-9 rounded-2xl shadow-xl text-white relative overflow-hidden flex flex-col justify-center">
              <div className="absolute top-0 right-0 w-24 h-24 md:w-32 md:h-32 bg-purple-500 opacity-20 rounded-bl-full"></div>
              <h3 className="text-sm sm:text-base md:text-xl font-bold text-yellow-400 mb-2.5 md:mb-4 relative z-10">Visi Kami</h3>
              <p className="text-slate-300 italic text-xs sm:text-sm md:text-base leading-relaxed border-l-4 border-yellow-400 pl-3.5 md:pl-4 relative z-10">
                "Menjadi lembaga pengasuhan terpercaya yang mencetak generasi Qur'ani, mandiri, berakhlak mulia, dan siap menghadapi tantangan masa depan."
              </p>
            </div>

            {/* Misi */}
            <div className="bg-white p-5 sm:p-7 md:p-9 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="text-sm sm:text-base md:text-xl font-bold text-blue-950 mb-3.5 md:mb-5">Misi Kami</h3>
              <ul className="space-y-2.5 md:space-y-3.5 text-xs sm:text-sm md:text-base">
                <li className="flex gap-3 items-start">
                  <span className="bg-yellow-100 text-yellow-600 font-bold w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-[11px] md:text-xs">1</span>
                  <p className="text-slate-600 leading-relaxed">Menyediakan tempat tinggal (asrama) yang aman, bersih, dan layak bagi anak yatim, piatu, dhuafa, dan terlantar.</p>
                </li>
                <li className="flex gap-3 items-start">
                  <span className="bg-yellow-100 text-yellow-600 font-bold w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-[11px] md:text-xs">2</span>
                  <p className="text-slate-600 leading-relaxed">Memfasilitasi pendidikan sekolah formal serta memberikan pendampingan ilmu agama dan budi pekerti.</p>
                </li>
                <li className="flex gap-3 items-start">
                  <span className="bg-yellow-100 text-yellow-600 font-bold w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-[11px] md:text-xs">3</span>
                  <p className="text-slate-600 leading-relaxed">Menanamkan nilai-nilai kemandirian, kedisiplinan, dan rasa saling menghormati antar sesama.</p>
                </li>
                <li className="flex gap-3 items-start">
                  <span className="bg-yellow-100 text-yellow-600 font-bold w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-[11px] md:text-xs">4</span>
                  <p className="text-slate-600 leading-relaxed">Membangun transparansi dan kemitraan yang baik dengan para donatur serta masyarakat luas.</p>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* LEGALITAS RESMI */}
        <section>
          <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
            <div className="w-1.5 md:w-2 h-6 md:h-7 bg-yellow-400 rounded"></div>
            <h2 className="text-base sm:text-xl md:text-2xl font-bold text-blue-950">Legalitas & Identitas Resmi</h2>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6 md:p-8 flex flex-col sm:flex-row gap-4 sm:gap-6 md:gap-8 items-start sm:items-center">
            <div className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-blue-50 text-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-slate-600 mb-3 md:mb-4 leading-relaxed text-xs sm:text-sm md:text-base">
                Yayasan Mamba'ul Qur'an Sidoarjo adalah lembaga sosial yang berbadan hukum resmi. Kami berkomitmen penuh terhadap transparansi dan akuntabilitas pengelolaan donasi sesuai dengan peraturan yang berlaku.
              </p>
              <ul className="space-y-3 text-sm text-slate-700">
                <li className="flex flex-col sm:flex-row sm:gap-2">
                  <strong className="text-blue-950 sm:w-40 shrink-0">Nama Yayasan:</strong>
                  <span>Yayasan Mamba'ul Quran</span>
                </li>
                <li className="flex flex-col sm:flex-row sm:gap-2">
                  <strong className="text-blue-950 sm:w-40 shrink-0">Akta Notaris:</strong>
                  <span>No. 50 Tanggal 30 Mei 2015 (Notaris Ny. Evie Maria Madjid, S.H.)</span>
                </li>
                <li className="flex flex-col sm:flex-row sm:gap-2">
                  <strong className="text-blue-950 sm:w-40 shrink-0">SK Kemenkumham:</strong>
                  <span>AHU-0008043.AH.01.12.Tahun 2015</span>
                </li>
                <li className="flex flex-col sm:flex-row sm:gap-2">
                  <strong className="text-blue-950 sm:w-40 shrink-0">Rekening Resmi:</strong>
                  <span>
                    Bank BRI 0086-0100-3257-309 a.n.{" "}
                    <span className="whitespace-nowrap">YAYASAN MAMBA UL QURAN</span>
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}