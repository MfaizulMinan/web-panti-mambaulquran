"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

export default function Home() {
  const testimonials = [
    { text: "Sejak tinggal di Panti Asuhan Mamba'ul Qur'an, saya bisa sekolah lagi dan punya banyak teman. Pengurus di sini sangat baik seperti orang tua saya sendiri.", name: "Rizky", role: "Anak Asuh", initial: "R" },
    { text: "Di sini saya diajari mengaji dan disekolahkan. Pengurus tidak pernah membeda-bedakan kami. Saya sangat bersyukur bisa tumbuh di lingkungan yang baik.", name: "Fahmi", role: "Anak Asuh", initial: "F" },
    { text: "Alhamdulillah, bantuan dan pendidikan yang diberikan sangat berarti untuk masa depan saya. Saya bercita-cita menjadi guru agar bisa membantu anak-anak lain nanti.", name: "Nabila", role: "Anak Asuh", initial: "N" },
    { text: "Saya ingin jadi orang sukses nanti supaya bisa membahagiakan pengurus panti yang sudah merawat saya dari kecil dengan penuh kesabaran.", name: "Aisyah", role: "Anak Asuh", initial: "A" },
  ];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col overflow-x-hidden">
      
      {/* NAVBAR + HAMBURGER */}
      <nav className="bg-white/90 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200">
        <div className="container mx-auto px-4 md:px-6 py-2.5 md:py-3 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2.5 md:gap-3">
            <img src="/logo.png" alt="Logo YPMQ" className="w-8 h-8 sm:w-9 sm:h-9 md:w-11 md:h-11 object-contain" />
            <span className="text-lg font-bold text-blue-950 tracking-tight hidden md:block">Panti Asuhan Mamba'ul Qur'an</span>
            <span className="text-xs sm:text-sm font-bold text-blue-950 tracking-tight md:hidden">Panti Asuhan Mamba'ul Qur'an</span>
          </Link>

          {/* Menu Desktop */}
          <div className="space-x-7 hidden md:flex text-sm font-semibold text-slate-600">
            <Link href="/" className="text-blue-900 border-b-2 border-yellow-400 pb-1 transition">Beranda</Link>
            <Link href="/profil" className="hover:text-blue-900 transition">Profil</Link>
            <Link href="/artikel" className="hover:text-blue-900 transition">Artikel</Link>
            <Link href="/galeri" className="hover:text-blue-900 transition">Galeri</Link>
            <Link href="/donasi" className="hover:text-blue-900 transition">Donasi</Link>
            <Link href="/kontak" className="hover:text-blue-900 transition">Kontak</Link>
          </div>

          {/* Tombol Hamburger Mobile */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle Menu"
            aria-expanded={isMobileMenuOpen}
            className="md:hidden p-1.5 rounded-lg text-blue-950 hover:bg-slate-100 transition"
          >
            {isMobileMenuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            )}
          </button>
        </div>

        {/* Dropdown Menu Mobile */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-200 px-4 py-2 space-y-1 shadow-lg">
            <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-xs font-bold text-blue-950 bg-blue-50 border-l-4 border-yellow-400">Beranda</Link>
            <Link href="/profil" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-blue-900 transition">Profil</Link>
            <Link href="/artikel" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-blue-900 transition">Artikel</Link>
            <Link href="/galeri" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-blue-900 transition">Galeri</Link>
            <Link href="/donasi" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-blue-900 transition">Donasi</Link>
            <Link href="/kontak" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-blue-900 transition">Kontak</Link>
          </div>
        )}
      </nav>

      {/* HERO HEADER */}
      <header className="relative bg-blue-950 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-blue-900 to-purple-900 opacity-95"></div>
        <div className="absolute inset-0 bg-[url('/banner.jpg')] bg-cover bg-center mix-blend-overlay opacity-40"></div>
        
        <div className="relative z-10 container mx-auto px-4 md:px-6 py-12 sm:py-18 md:py-28 flex flex-col items-center text-center">
          <span className="text-yellow-400 font-bold tracking-widest uppercase text-[9px] sm:text-[11px] md:text-xs mb-2.5 md:mb-4 bg-blue-900/50 px-3 md:px-4 py-1 rounded-full border border-yellow-400/30">Panti Asuhan Sidoarjo</span>
          <h2 className="text-xl sm:text-3xl md:text-5xl font-extrabold mb-2.5 sm:mb-4 md:mb-5 leading-tight max-w-3xl">Yayasan Panti Asuhan Mamba'ul Qur'an</h2>
          <p className="text-xs sm:text-sm md:text-lg text-slate-300 mb-5 sm:mb-7 md:mb-9 max-w-2xl leading-relaxed">Membangun harapan dan merawat masa depan anak-anak yatim & dhuafa melalui pendidikan, kasih sayang, dan bekal agama yang layak.</p>
          <Link href="/donasi" className="bg-yellow-400 text-blue-950 font-bold text-xs sm:text-sm md:text-base py-2 px-5 sm:py-3 sm:px-7 md:py-3.5 md:px-9 rounded-lg hover:bg-yellow-300 transition-all duration-300 shadow-[0_0_20px_rgba(250,204,21,0.4)] hover:shadow-[0_0_30px_rgba(250,204,21,0.6)] transform hover:-translate-y-1">Salurkan Donasi</Link>
        </div>
      </header>

      {/* STATISTIK - Ukuran Angka Proporsional */}
      <section className="bg-white border-b border-slate-200 py-5 sm:py-7 md:py-9">
        <div className="container mx-auto px-3 md:px-6 grid grid-cols-3 items-center divide-x divide-slate-200">
          <div className="text-center px-1">
            <h4 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-blue-950">50<span className="text-yellow-500">+</span></h4>
            <p className="text-slate-500 font-medium mt-0.5 text-[10px] sm:text-xs md:text-sm">Anak Asuh</p>
          </div>
          <div className="text-center px-1">
            <h4 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-blue-950">10<span className="text-yellow-500">+</span></h4>
            <p className="text-slate-500 font-medium mt-0.5 text-[10px] sm:text-xs md:text-sm">Tahun Mengabdi</p>
          </div>
          <div className="text-center px-1">
            <h4 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-blue-950">300<span className="text-yellow-500">+</span></h4>
            <p className="text-slate-500 font-medium mt-0.5 text-[10px] sm:text-xs md:text-sm">Donatur & Relawan</p>
          </div>
        </div>
      </section>

      {/* SEKILAS TENTANG KAMI */}
      <section className="py-10 sm:py-14 md:py-20 px-4 md:px-6">
        <div className="container mx-auto max-w-3xl text-center">
          <h3 className="text-base sm:text-xl md:text-2xl font-bold text-blue-950 mb-2.5 md:mb-3.5">Sekilas Tentang Kami</h3>
          <div className="w-10 md:w-14 h-1 bg-yellow-400 mx-auto rounded mb-4 md:mb-5"></div>
          <p className="text-slate-600 leading-relaxed text-xs sm:text-sm md:text-base mb-5 md:mb-7">Yayasan Mamba'ul Qur'an Sidoarjo didirikan sejak tahun 2014 dengan niat mulia untuk menjadi rumah bagi anak-anak yatim dan dhuafa. Kami berkomitmen memberikan pengasuhan, pendidikan formal, serta bimbingan agama untuk mencetak generasi Qur'ani yang mandiri.</p>
          <Link href="/profil" className="inline-block border-2 border-blue-950 text-blue-950 font-bold text-[11px] sm:text-xs md:text-sm py-1.5 px-4 sm:py-2 sm:px-5 md:px-6 rounded-lg hover:bg-blue-950 hover:text-white transition duration-300">Baca Profil Lengkap</Link>
        </div>
      </section>

      {/* MOMEN KEBERSAMAAN */}
      <section className="py-10 sm:py-14 md:py-20 px-4 md:px-6 bg-white border-y border-slate-200">
        <div className="container mx-auto max-w-6xl">
          <div className="flex justify-between items-end mb-5 md:mb-8 gap-2">
            <div>
              <h3 className="text-base sm:text-xl md:text-2xl font-bold text-blue-950 mb-0.5 md:mb-1.5">Momen Kebersamaan</h3>
              <p className="text-slate-500 text-[11px] sm:text-xs md:text-sm">Potret kecil keceriaan anak-anak kami.</p>
            </div>
            <Link href="/galeri" className="text-blue-900 font-semibold hover:text-yellow-500 hover:underline transition text-[11px] sm:text-xs md:text-sm whitespace-nowrap">Lihat Semua &rarr;</Link>
          </div>
          <div className="grid grid-cols-4 gap-2 sm:gap-3 md:gap-4 items-start">
            <div className="h-24 sm:h-36 md:h-48 bg-slate-300 rounded-lg md:rounded-xl bg-cover bg-center" style={{backgroundImage: "url('https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=800')"}}></div>
            <div className="h-32 sm:h-48 md:h-64 bg-slate-300 rounded-lg md:rounded-xl bg-cover bg-center" style={{backgroundImage: "url('https://images.unsplash.com/photo-1574603093099-80a468e25564?q=80&w=800')"}}></div>
            <div className="h-24 sm:h-36 md:h-48 bg-slate-300 rounded-lg md:rounded-xl bg-cover bg-center" style={{backgroundImage: "url('https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?q=80&w=800')"}}></div>
            <div className="h-32 sm:h-48 md:h-64 bg-slate-300 rounded-lg md:rounded-xl bg-cover bg-center" style={{backgroundImage: "url('https://images.unsplash.com/photo-1544928147-79a2dbc1f389?q=80&w=800')"}}></div>
          </div>
        </div>
      </section>

      {/* KABAR TERBARU */}
      <section className="bg-slate-50 py-10 sm:py-14 md:py-20 px-4 md:px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="flex justify-between items-end mb-5 md:mb-8 gap-2">
            <div>
              <h3 className="text-base sm:text-xl md:text-2xl font-bold text-blue-950 mb-0.5 md:mb-1.5">Kabar Terbaru</h3>
              <p className="text-slate-500 text-[11px] sm:text-xs md:text-sm">Ikuti perkembangan dan kegiatan terbaru dari panti asuhan kami.</p>
            </div>
            <Link href="/artikel" className="text-blue-900 font-semibold hover:text-yellow-500 hover:underline transition text-[11px] sm:text-xs md:text-sm whitespace-nowrap">Lihat Semua &rarr;</Link>
          </div>
          <div className="grid grid-flow-col auto-cols-[70%] sm:auto-cols-[45%] md:grid-flow-row md:grid-cols-3 gap-3.5 md:gap-7 overflow-x-auto pb-2 md:pb-0 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="snap-start bg-white rounded-xl overflow-hidden shadow-sm border border-slate-200 hover:shadow-md transition group cursor-pointer">
              <div className="h-32 sm:h-40 md:h-44 bg-slate-300 bg-cover bg-center group-hover:scale-105 transition duration-500" style={{backgroundImage: "url('https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=800')"}}></div>
              <div className="p-3.5 sm:p-4 md:p-5"><span className="text-[9px] md:text-[11px] font-bold text-yellow-600 uppercase tracking-wider mb-1 md:mb-1.5 block">Kegiatan</span><h4 className="text-xs sm:text-sm md:text-base font-bold text-blue-950 mb-1.5 leading-snug">Keceriaan Outbound Anak-Anak Panti di Akhir Pekan</h4><span className="text-[11px] md:text-xs font-semibold text-slate-400">12 Nov 2024</span></div>
            </div>
            <div className="snap-start bg-white rounded-xl overflow-hidden shadow-sm border border-slate-200 hover:shadow-md transition group cursor-pointer">
              <div className="h-32 sm:h-40 md:h-44 bg-slate-300 bg-cover bg-center group-hover:scale-105 transition duration-500" style={{backgroundImage: "url('https://images.unsplash.com/photo-1574603093099-80a468e25564?q=80&w=800')"}}></div>
              <div className="p-3.5 sm:p-4 md:p-5"><span className="text-[9px] md:text-[11px] font-bold text-yellow-600 uppercase tracking-wider mb-1 md:mb-1.5 block">Donasi</span><h4 className="text-xs sm:text-sm md:text-base font-bold text-blue-950 mb-1.5 leading-snug">Penyaluran Bantuan Sembako dari Donatur</h4><span className="text-[11px] md:text-xs font-semibold text-slate-400">05 Nov 2024</span></div>
            </div>
            <div className="snap-start bg-white rounded-xl overflow-hidden shadow-sm border border-slate-200 hover:shadow-md transition group cursor-pointer">
              <div className="h-32 sm:h-40 md:h-44 bg-slate-300 bg-cover bg-center group-hover:scale-105 transition duration-500" style={{backgroundImage: "url('https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?q=80&w=800')"}}></div>
              <div className="p-3.5 sm:p-4 md:p-5"><span className="text-[9px] md:text-[11px] font-bold text-yellow-600 uppercase tracking-wider mb-1 md:mb-1.5 block">Pendidikan</span><h4 className="text-xs sm:text-sm md:text-base font-bold text-blue-950 mb-1.5 leading-snug">Pembagian Buku Tulis untuk Semangat Belajar</h4><span className="text-[11px] md:text-xs font-semibold text-slate-400">28 Okt 2024</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* CERITA MEREKA */}
      <section className="bg-gradient-to-br from-blue-950 via-blue-900 to-purple-950 py-12 sm:py-16 md:py-22 px-3 md:px-6 relative overflow-hidden">
        <div className="container mx-auto max-w-4xl relative z-10">
          <div className="text-center mb-8 md:mb-10">
            <h3 className="text-lg sm:text-2xl md:text-3xl font-extrabold text-white mb-2.5 md:mb-3.5">Cerita Mereka</h3>
            <div className="w-10 md:w-14 h-1 bg-yellow-400 mx-auto rounded"></div>
          </div>
          <div className="relative flex items-center justify-center">
            <button onClick={() => setCurrentSlide(currentSlide === 0 ? testimonials.length - 1 : currentSlide - 1)} aria-label="Testimoni Sebelumnya" className="absolute left-0 md:left-2 z-20 bg-white/10 hover:bg-yellow-400 hover:text-blue-950 text-white p-1.5 md:p-2.5 rounded-full backdrop-blur-md transition-all border border-white/20">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 md:w-5 md:h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
            </button>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-5 sm:p-7 md:p-10 rounded-2xl md:rounded-3xl shadow-2xl max-w-2xl w-full mx-7 sm:mx-11 md:mx-14 text-center relative">
              <div className="absolute -top-4 md:-top-5 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-blue-950 w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-full text-lg md:text-2xl font-serif font-bold shadow-lg">"</div>
              <div className="transition-opacity duration-500 ease-in-out">
                <blockquote className="text-xs sm:text-sm md:text-lg text-white font-light italic leading-relaxed mb-4 md:mb-6 mt-2 md:mt-3">"{testimonials[currentSlide].text}"</blockquote>
                <div className="flex items-center justify-center gap-2.5 md:gap-3.5">
                  <div className="w-9 h-9 md:w-12 md:h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xs md:text-base shadow-inner border-2 border-white/30">{testimonials[currentSlide].initial}</div>
                  <div className="text-left">
                    <p className="font-bold text-yellow-400 text-xs sm:text-sm md:text-base">{testimonials[currentSlide].name}</p>
                    <p className="text-[10px] md:text-xs text-slate-300">{testimonials[currentSlide].role}</p>
                  </div>
                </div>
              </div>
            </div>
            <button onClick={() => setCurrentSlide(currentSlide === testimonials.length - 1 ? 0 : currentSlide + 1)} aria-label="Testimoni Berikutnya" className="absolute right-0 md:right-2 z-20 bg-white/10 hover:bg-yellow-400 hover:text-blue-950 text-white p-1.5 md:p-2.5 rounded-full backdrop-blur-md transition-all border border-white/20">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 md:w-5 md:h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
            </button>
          </div>
          <div className="flex justify-center gap-1.5 md:gap-2 mt-5 md:mt-7">
            {testimonials.map((_, index) => (<button key={index} onClick={() => setCurrentSlide(index)} aria-label={`Slide ${index + 1}`} className={`h-1.5 rounded-full transition-all duration-300 ${currentSlide === index ? "bg-yellow-400 w-5 md:w-7" : "bg-white/30 w-1.5 hover:bg-white/60"}`} />))}
          </div>
        </div>
      </section>

      {/* PROGRAM KAMI */}
      <section className="py-10 sm:py-14 md:py-20 px-4 md:px-6 bg-white border-b border-slate-200">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-6 md:mb-12">
            <h3 className="text-base sm:text-xl md:text-2xl font-bold text-blue-950 mb-2.5 md:mb-3.5">Program Kami</h3>
            <div className="w-10 md:w-14 h-1 bg-yellow-400 mx-auto rounded mb-3 md:mb-5"></div>
            <p className="text-slate-500 max-w-xl mx-auto text-[11px] sm:text-xs md:text-sm">Tiga pilar utama yang kami jalankan untuk memastikan tumbuh kembang anak yang optimal.</p>
          </div>
          <div className="grid grid-flow-col auto-cols-[72%] sm:auto-cols-[45%] md:grid-flow-row md:grid-cols-3 gap-3.5 md:gap-7 overflow-x-auto pb-2 md:pb-0 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="snap-start bg-slate-50 p-4 sm:p-5 md:p-7 rounded-2xl border border-slate-100 cursor-default">
              <div className="w-9 h-9 md:w-12 md:h-12 bg-yellow-100 text-yellow-600 rounded-xl flex items-center justify-center mb-3 md:mb-5 text-base md:text-xl font-bold">📚</div>
              <h4 className="text-sm sm:text-base md:text-lg font-bold text-blue-950 mb-1.5 md:mb-2.5">Pendidikan & Tahfidz</h4>
              <p className="text-slate-600 text-[11px] sm:text-xs md:text-sm leading-relaxed">Pendidikan formal serta bimbingan hafalan Al-Qur'an untuk membekali anak dengan ilmu dunia dan akhirat.</p>
            </div>
            <div className="snap-start bg-slate-50 p-4 sm:p-5 md:p-7 rounded-2xl border border-slate-100 cursor-default">
              <div className="w-9 h-9 md:w-12 md:h-12 bg-yellow-100 text-yellow-600 rounded-xl flex items-center justify-center mb-3 md:mb-5 text-base md:text-xl font-bold">🏠</div>
              <h4 className="text-sm sm:text-base md:text-lg font-bold text-blue-950 mb-1.5 md:mb-2.5">Asrama & Kasih Sayang</h4>
              <p className="text-slate-600 text-[11px] sm:text-xs md:text-sm leading-relaxed">Menyediakan tempat tinggal yang layak dan aman, dengan pengasuhan penuh kasih layaknya keluarga sendiri.</p>
            </div>
            <div className="snap-start bg-slate-50 p-4 sm:p-5 md:p-7 rounded-2xl border border-slate-100 cursor-default">
              <div className="w-9 h-9 md:w-12 md:h-12 bg-yellow-100 text-yellow-600 rounded-xl flex items-center justify-center mb-3 md:mb-5 text-base md:text-xl font-bold">🩺</div>
              <h4 className="text-sm sm:text-base md:text-lg font-bold text-blue-950 mb-1.5 md:mb-2.5">Kesehatan & Gizi</h4>
              <p className="text-slate-600 text-[11px] sm:text-xs md:text-sm leading-relaxed">Pemantauan kesehatan rutin dan penyediaan makanan bergizi untuk mendukung pertumbuhan fisik anak.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-blue-950 pt-9 md:pt-14 pb-6 md:pb-8 text-slate-300 text-[11px] sm:text-xs md:text-sm border-t-[6px] border-yellow-400">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 mb-8 md:mb-10">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2.5 mb-2.5 md:mb-3.5">
                <img src="/logo.png" alt="Logo YPMQ" className="w-9 h-9 md:w-11 md:h-11 object-contain bg-white rounded-full p-1" />
                <span className="text-sm md:text-base font-bold text-white tracking-tight">Yayasan<br/>Mamba'ul Qur'an</span>
              </div>
              <p className="leading-relaxed text-slate-400">Lembaga sosial yang berdedikasi untuk mendidik dan mengasuh anak yatim & dhuafa di Sidoarjo.</p>
            </div>
            
            <div>
              <h4 className="text-yellow-400 font-bold mb-2 md:mb-3 uppercase tracking-wider text-[11px] md:text-xs">Informasi Donasi</h4>
              <ul className="space-y-1 md:space-y-2 text-slate-300">
                <li><strong className="text-white">Bank BRI</strong></li>
                <li className="font-mono text-white text-xs sm:text-sm md:text-base tracking-wider break-all">0086-0100-3257-309</li>
                <li className="text-[10px] md:text-xs">a.n. YAYASAN MAMBA UL QURAN</li>
              </ul>
            </div>

            <div>
              <h4 className="text-yellow-400 font-bold mb-2 md:mb-3 uppercase tracking-wider text-[11px] md:text-xs">Ikuti Kami</h4>
              <div className="flex gap-2.5 md:gap-3.5">
                <a href="https://www.instagram.com/pantiasuhansidoarjo" target="_blank" rel="noopener noreferrer" className="w-8 h-8 md:w-9 md:h-9 bg-blue-900 rounded-full flex items-center justify-center hover:bg-yellow-400 hover:text-blue-950 transition text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                </a>
                <a href="https://wa.me/6285196664929" target="_blank" rel="noopener noreferrer" className="w-8 h-8 md:w-9 md:h-9 bg-blue-900 rounded-full flex items-center justify-center hover:bg-yellow-400 hover:text-blue-950 transition text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className="w-4 h-4 fill-current">
                    <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>
                  </svg>
                </a>
              </div>
            </div>

            <div className="col-span-2 md:col-span-1 md:order-3">
              <h4 className="text-yellow-400 font-bold mb-2 md:mb-3 uppercase tracking-wider text-[11px] md:text-xs">Hubungi Kami</h4>
              <ul className="space-y-2 md:space-y-2.5">
                <li className="flex gap-2 items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-slate-300 flex-shrink-0 mt-0.5">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                  <span className="break-words text-[10px] sm:text-[11px] md:text-xs leading-relaxed">Perumahan Jalan Taman Pinang Indah B7 No.18, Jl. Taman Pinang Indah, Lemah Putro, Lemahputro, Kec. Sidoarjo, Kabupaten Sidoarjo, Jawa Timur 61213</span>
                </li>
                <li className="flex gap-2 items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className="w-4 h-4 text-slate-300 fill-current flex-shrink-0 mt-0.5">
                    <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>
                  </svg>
                  <span className="text-[10px] sm:text-[11px] md:text-xs">0851-9666-4929</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-blue-900 pt-5 md:pt-6 text-center text-slate-500 text-[10px] md:text-xs">
            <p>© {new Date().getFullYear()} Panti Asuhan Mamba'ul Qur'an Sidoarjo. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}