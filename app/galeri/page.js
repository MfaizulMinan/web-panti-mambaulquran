"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";

export default function Galeri() {
  // Data dummy dikelompokkan per album kegiatan
  const daftarAlbum = [
    {
      id: 1,
      judul: "Kegiatan Outbound & Belajar Bersama",
      tanggal: "12 Nov 2024",
      fotos: [
        { id: 101, judul: "Sesi Permainan Kelompok", gambar: "https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=800" },
        { id: 102, judul: "Belajar Membaca & Menulis", gambar: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?q=80&w=800" },
        { id: 103, judul: "Keceriaan Anak-Anak Panti", gambar: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=800" },
      ],
    },
    {
      id: 2,
      judul: "Penyaluran Bantuan & Pemeriksaan Kesehatan",
      tanggal: "05 Nov 2024",
      fotos: [
        { id: 201, judul: "Penyerahan Paket Sembako", gambar: "https://images.unsplash.com/photo-1574603093099-80a468e25564?q=80&w=800" },
        { id: 202, judul: "Cek Kesehatan Rutin", gambar: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?q=80&w=800" },
        { id: 203, judul: "Suasana Kegiatan di Asrama", gambar: "https://images.unsplash.com/photo-1544928147-79a2dbc1f389?q=80&w=800" },
      ],
    },
  ];

  // State menyimpan posisi album & foto yang sedang dibuka di lightbox
  const [lightboxState, setLightboxState] = useState(null); // { albumIndex, photoIndex }
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  const handlePrev = useCallback((e) => {
    if (e) e.stopPropagation();
    setIsImageLoaded(false);
    setLightboxState((prev) => {
      if (!prev) return null;
      const totalPhotos = daftarAlbum[prev.albumIndex].fotos.length;
      return {
        ...prev,
        photoIndex: prev.photoIndex === 0 ? totalPhotos - 1 : prev.photoIndex - 1,
      };
    });
  }, [daftarAlbum]);

  const handleNext = useCallback((e) => {
    if (e) e.stopPropagation();
    setIsImageLoaded(false);
    setLightboxState((prev) => {
      if (!prev) return null;
      const totalPhotos = daftarAlbum[prev.albumIndex].fotos.length;
      return {
        ...prev,
        photoIndex: prev.photoIndex === totalPhotos - 1 ? 0 : prev.photoIndex + 1,
      };
    });
  }, [daftarAlbum]);

  // Kunci scroll body & dukungan navigasi keyboard (Esc, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (!lightboxState) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setLightboxState(null);
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxState, handlePrev, handleNext]);

  // Handler gestur swipe di layar sentuh mobile
  const handleTouchStart = (e) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;

    if (diff > 50) {
      handleNext();
    } else if (diff < -50) {
      handlePrev();
    }
    setTouchStartX(null);
  };

  const openLightbox = (albumIndex, photoIndex) => {
    setIsImageLoaded(false);
    setLightboxState({ albumIndex, photoIndex });
  };

  const selectThumbnail = (e, photoIndex) => {
    e.stopPropagation();
    if (lightboxState?.photoIndex === photoIndex) return;
    setIsImageLoaded(false);
    setLightboxState((prev) => ({ ...prev, photoIndex }));
  };

  const activeAlbum = lightboxState ? daftarAlbum[lightboxState.albumIndex] : null;
  const activePhoto = activeAlbum ? activeAlbum.fotos[lightboxState.photoIndex] : null;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col relative overflow-x-hidden">
      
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
            <Link href="/" className="hover:text-blue-900 transition">Beranda</Link>
            <Link href="/profil" className="hover:text-blue-900 transition">Profil</Link>
            <Link href="/artikel" className="hover:text-blue-900 transition">Artikel</Link>
            <Link href="/galeri" className="text-blue-900 border-b-2 border-yellow-400 pb-1 transition">Galeri</Link>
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
            <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-blue-900 transition">Beranda</Link>
            <Link href="/profil" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-blue-900 transition">Profil</Link>
            <Link href="/artikel" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-blue-900 transition">Artikel</Link>
            <Link href="/galeri" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-xs font-bold text-blue-950 bg-blue-50 border-l-4 border-yellow-400">Galeri</Link>
            <Link href="/donasi" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-blue-900 transition">Donasi</Link>
            <Link href="/kontak" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-blue-900 transition">Kontak</Link>
          </div>
        )}
      </nav>

      {/* HEADER GRADASI UNGU */}
      <header className="relative bg-blue-950 text-white py-11 sm:py-16 md:py-20 px-4 md:px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-blue-900 to-purple-900 opacity-95"></div>
        <div className="absolute inset-0 bg-[url('/banner.jpg')] bg-cover bg-bottom opacity-20 z-0"></div>
        <div className="relative z-10 container mx-auto max-w-3xl">
          <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold mb-2.5 md:mb-3.5">Galeri Kegiatan</h1>
          <p className="text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed">Momen-momen kebersamaan dan keceriaan anak-anak Panti Asuhan Mamba'ul Qur'an.</p>
        </div>
      </header>

      {/* KONTEN UTAMA - PENGELOMPOKAN PER ALBUM */}
      <main className="flex-grow container mx-auto px-4 md:px-6 py-10 sm:py-13 md:py-16 max-w-6xl space-y-10 md:space-y-14">
        {daftarAlbum.map((album, albumIndex) => (
          <section key={album.id}>
            {/* Header Judul Album + Garis Aksen */}
            <div className="border-b border-slate-200 pb-2.5 md:pb-3 mb-4 md:mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-1">
              <div className="relative">
                <h2 className="text-base sm:text-xl md:text-2xl font-bold text-blue-950">{album.judul}</h2>
                <span className="block w-16 md:w-24 h-1 bg-yellow-400 rounded-full mt-1.5"></span>
              </div>
              <span className="text-[11px] sm:text-xs md:text-sm font-medium text-slate-400">
                {album.tanggal} • {album.fotos.length} Foto
              </span>
            </div>

            {/* Grid Foto Album (2 Kolom Mobile, 3 Kolom Desktop) */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
              {album.fotos.map((foto, photoIndex) => (
                <div
                  key={foto.id}
                  onClick={() => openLightbox(albumIndex, photoIndex)}
                  className="relative group rounded-xl md:rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 aspect-[4/3] bg-slate-200"
                >
                  <div
                    className="w-full h-full bg-cover bg-center group-hover:scale-110 transition duration-700"
                    style={{ backgroundImage: `url('${foto.gambar}')` }}
                  ></div>
                  <div className="absolute inset-0 bg-gradient-to-t from-blue-950/85 via-blue-950/10 to-transparent opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3 sm:p-4 md:p-5">
                    <p className="text-white font-bold text-xs sm:text-sm md:text-base md:translate-y-3 md:group-hover:translate-y-0 transition-transform duration-300 leading-snug">
                      {foto.judul}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </main>

      {/* FOOTER LENGKAP */}
      <footer className="bg-blue-950 pt-9 md:pt-14 pb-6 md:pb-8 text-slate-300 text-[11px] sm:text-xs md:text-sm border-t-[6px] border-yellow-400 mt-auto">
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
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className="w-4 h-4 fill-current"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/></svg>
                </a>
              </div>
            </div>
            <div className="col-span-2 md:col-span-1 md:order-3">
              <h4 className="text-yellow-400 font-bold mb-2 md:mb-3 uppercase tracking-wider text-[11px] md:text-xs">Hubungi Kami</h4>
              <ul className="space-y-2 md:space-y-2.5">
                <li className="flex gap-2 items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-slate-300 flex-shrink-0 mt-0.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  <span className="break-words text-[10px] sm:text-[11px] md:text-xs leading-relaxed">Perumahan Jalan Taman Pinang Indah B7 No.18, Jl. Taman Pinang Indah, Lemah Putro, Lemahputro, Kec. Sidoarjo, Kabupaten Sidoarjo, Jawa Timur 61213</span>
                </li>
                <li className="flex gap-2 items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className="w-4 h-4 text-slate-300 fill-current flex-shrink-0 mt-0.5"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/></svg>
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

      {/* LIGHTBOX TERISOLASI PER ALBUM (UI + UX UPGRADED) */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 md:p-8 select-none"
          onClick={() => setLightboxState(null)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* TOP BAR: Info Album & Tombol Close Seragam */}
          <div className="w-full max-w-5xl mx-auto flex items-center justify-between gap-4 z-[110]" onClick={(e) => e.stopPropagation()}>
            <div className="min-w-0">
              <p className="text-yellow-400 font-bold text-xs sm:text-sm truncate">{activeAlbum.judul}</p>
              <p className="text-slate-400 text-[11px] sm:text-xs">
                Foto {lightboxState.photoIndex + 1} dari {activeAlbum.fotos.length}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxState(null)}
              aria-label="Tutup Galeri"
              className="p-2 sm:p-2.5 rounded-full bg-white/10 hover:bg-yellow-400 text-white hover:text-blue-950 border border-white/15 transition flex-shrink-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5 sm:w-6 sm:h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* TENGAH: Area Foto Utama + Panah Desktop di Luar Area Foto */}
          <div className="relative flex-grow w-full max-w-6xl mx-auto flex items-center justify-center my-3 sm:my-4 min-h-0">
            {/* Tombol Prev Desktop (terpisah dari foto dengan gap aman) */}
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Foto Sebelumnya"
              className="hidden md:flex items-center justify-center mr-5 p-3 rounded-full bg-white/10 hover:bg-yellow-400 text-white hover:text-blue-950 border border-white/15 transition flex-shrink-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>

            {/* Container Gambar dengan Loading Spinner & Fade Transition */}
            <div className="relative flex items-center justify-center w-full h-full max-h-[62vh] sm:max-h-[65vh]" onClick={(e) => e.stopPropagation()}>
              {!isImageLoaded && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
              <img
                key={activePhoto.id}
                src={activePhoto.gambar}
                alt={activePhoto.judul}
                onLoad={() => setIsImageLoaded(true)}
                className={`max-h-[62vh] sm:max-h-[65vh] max-w-full w-auto object-contain rounded-xl shadow-2xl transition-opacity duration-300 ${
                  isImageLoaded ? "opacity-100" : "opacity-0"
                }`}
              />
            </div>

            {/* Tombol Next Desktop (terpisah dari foto dengan gap aman) */}
            <button
              type="button"
              onClick={handleNext}
              aria-label="Foto Berikutnya"
              className="hidden md:flex items-center justify-center ml-5 p-3 rounded-full bg-white/10 hover:bg-yellow-400 text-white hover:text-blue-950 border border-white/15 transition flex-shrink-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>

          {/* BOTTOM BAR: Keterangan Foto, Navigasi Mobile & Thumbnail Strip */}
          <div className="w-full max-w-3xl mx-auto flex flex-col items-center gap-3 z-[110]" onClick={(e) => e.stopPropagation()}>
            {/* Baris Kontrol Mobile (Panah Kiri + Kotak Judul Ringkas + Panah Kanan) */}
            <div className="w-full flex items-center justify-between md:justify-center gap-3">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Foto Sebelumnya"
                className="md:hidden p-2.5 rounded-full bg-white/10 active:bg-yellow-400 text-white active:text-blue-950 border border-white/15 transition flex-shrink-0"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
              </button>

              <div className="bg-white/10 border border-white/15 rounded-2xl px-4 py-2 sm:px-5 sm:py-2.5 text-center max-w-md">
                <p className="text-white font-bold text-xs sm:text-sm md:text-base leading-snug">{activePhoto.judul}</p>
                <p className="text-slate-400 text-[10px] sm:text-xs mt-0.5 md:hidden">Geser foto atau tekan panah</p>
              </div>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Foto Berikutnya"
                className="md:hidden p-2.5 rounded-full bg-white/10 active:bg-yellow-400 text-white active:text-blue-950 border border-white/15 transition flex-shrink-0"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            </div>

            {/* Thumbnail Strip Album */}
            <div className="flex items-center justify-center gap-2 overflow-x-auto max-w-full py-1 px-2">
              {activeAlbum.fotos.map((item, idx) => {
                const isActive = idx === lightboxState.photoIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={(e) => selectThumbnail(e, idx)}
                    aria-label={`Lihat ${item.judul}`}
                    className={`relative w-12 h-9 sm:w-14 sm:h-10 rounded-lg overflow-hidden flex-shrink-0 transition-all duration-200 ${
                      isActive
                        ? "ring-2 ring-yellow-400 scale-105 opacity-100"
                        : "opacity-45 hover:opacity-80"
                    }`}
                  >
                    <img src={item.gambar} alt={item.judul} className="w-full h-full object-cover" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}