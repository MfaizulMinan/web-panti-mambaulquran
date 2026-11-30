"use client";

import Link from "next/link";
import { useState } from "react";

export default function Kontak() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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
            <Link href="/" className="hover:text-blue-900 transition">Beranda</Link>
            <Link href="/profil" className="hover:text-blue-900 transition">Profil</Link>
            <Link href="/artikel" className="hover:text-blue-900 transition">Artikel</Link>
            <Link href="/galeri" className="hover:text-blue-900 transition">Galeri</Link>
            <Link href="/donasi" className="hover:text-blue-900 transition">Donasi</Link>
            <Link href="/kontak" className="text-blue-900 border-b-2 border-yellow-400 pb-1 transition">Kontak</Link>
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
            <Link href="/galeri" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-blue-900 transition">Galeri</Link>
            <Link href="/donasi" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-blue-900 transition">Donasi</Link>
            <Link href="/kontak" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-xs font-bold text-blue-950 bg-blue-50 border-l-4 border-yellow-400">Kontak</Link>
          </div>
        )}
      </nav>

      {/* HEADER KONTAK */}
      <header className="relative bg-blue-950 text-white py-11 sm:py-16 md:py-20 px-4 md:px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-blue-900 to-purple-900 opacity-95"></div>
        <div className="absolute inset-0 bg-[url('/banner.jpg')] bg-cover bg-bottom opacity-20 z-0"></div>
        <div className="relative z-10 container mx-auto max-w-3xl">
          <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold mb-2.5 md:mb-3.5">Hubungi Kami</h1>
          <p className="text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed">Punya pertanyaan seputar donasi, ingin menjadi relawan, atau sekadar ingin berkunjung? Jangan ragu untuk menghubungi kami.</p>
        </div>
      </header>

      {/* KONTEN UTAMA */}
      <main className="flex-grow container mx-auto px-4 md:px-6 py-10 sm:py-13 md:py-16 max-w-6xl">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-stretch">
          
          {/* KOLOM KIRI: Info Kontak */}
          <div className="flex flex-col justify-center">
            <h3 className="text-base sm:text-xl md:text-2xl font-bold text-blue-950 mb-5 md:mb-8">Informasi Kontak</h3>
            
            <div className="space-y-6 md:space-y-9">
              {/* Lokasi */}
              <div className="flex items-start gap-3.5 md:gap-5">
                <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 md:w-6 md:h-6">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                </div>
                <div>
                  <h4 className="text-sm sm:text-base md:text-lg font-bold text-blue-950 mb-1 md:mb-1.5">Alamat Panti</h4>
                  <p className="text-slate-600 text-xs sm:text-sm md:text-base leading-relaxed">Perumahan Jalan Taman Pinang Indah B7 No.18, Jl. Taman Pinang Indah, Lemah Putro, Lemahputro, Kec. Sidoarjo, Kabupaten Sidoarjo, Jawa Timur 61213</p>
                </div>
              </div>

              {/* WhatsApp */}
              <div className="flex items-start gap-3.5 md:gap-5">
                <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-[#25D366] text-white rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className="w-5 h-5 md:w-6 md:h-6 fill-current">
                    <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>
                  </svg>
                </div>
                <div>
                  <h4 className="text-sm sm:text-base md:text-lg font-bold text-blue-950 mb-1 md:mb-1.5">WhatsApp / Telepon</h4>
                  <p className="text-slate-600 text-sm sm:text-base md:text-lg font-semibold mb-2">0851-9666-4929</p>
                  <a href="https://wa.me/6285196664929" target="_blank" rel="noopener noreferrer" className="inline-block bg-blue-950 text-white text-xs sm:text-sm px-4 py-1.5 md:px-5 md:py-2 rounded-lg font-bold hover:bg-blue-900 transition shadow-md">Chat via WhatsApp &rarr;</a>
                </div>
              </div>

              {/* Instagram */}
              <div className="flex items-start gap-3.5 md:gap-5">
                <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-500 text-white rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 md:w-6 md:h-6"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                </div>
                <div>
                  <h4 className="text-sm sm:text-base md:text-lg font-bold text-blue-950 mb-1 md:mb-1.5">Instagram</h4>
                  <p className="text-slate-600 text-xs sm:text-sm md:text-base mb-2">@pantiasuhansidoarjo</p>
                  <a href="https://www.instagram.com/pantiasuhansidoarjo" target="_blank" rel="noopener noreferrer" className="inline-block bg-blue-950 text-white text-xs sm:text-sm px-4 py-1.5 md:px-5 md:py-2 rounded-lg font-bold hover:bg-blue-900 transition shadow-md">Kunjungi Instagram &rarr;</a>
                </div>
              </div>
            </div>
          </div>

          {/* KOLOM KANAN: Peta Google */}
          <div className="w-full h-64 sm:h-80 lg:h-auto min-h-[280px] rounded-xl md:rounded-2xl overflow-hidden shadow-xl border border-slate-200 relative">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3956.136161990136!2d112.7027816!3d-7.450184500000002!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd7e1be199a91a3%3A0xaf641d2cc25a29a4!2sPANTI%20ASUHAN%20%22MAMBA'UL%20QUR'AN%22!5e0!3m2!1sen!2sid!4v1795957895750!5m2!1sen!2sid" 
              width="100%" 
              height="100%" 
              style={{ border: 0, position: 'absolute', top: 0, left: 0 }} 
              allowFullScreen="" 
              loading="lazy" 
              referrerPolicy="strict-origin-when-cross-origin"
              title="Peta Lokasi Panti Asuhan Mamba'ul Qur'an"
            ></iframe>
          </div>

        </div>

      </main>

      {/* FOOTER */}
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
    </div>
  );
}