"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/profil", label: "Profil" },
  { href: "/artikel", label: "Artikel" },
  { href: "/galeri", label: "Galeri" },
  { href: "/donasi", label: "Donasi" },
  { href: "/kontak", label: "Kontak" },
];

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
<nav className="bg-white/95 backdrop-blur-md fixed top-0 left-0 right-0 z-50 border-b border-slate-200 shadow-sm">      <div className="container mx-auto px-4 md:px-6 py-2.5 md:py-3 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2.5 md:gap-3">
          <img
            src="/logo.png"
            alt="Logo YPMQ"
            className="w-8 h-8 sm:w-9 sm:h-9 md:w-11 md:h-11 object-contain"
          />
          <span className="text-lg font-bold text-blue-950 tracking-tight hidden md:block">
            Panti Asuhan Mamba'ul Qur'an
          </span>
          <span className="text-xs sm:text-sm font-bold text-blue-950 tracking-tight md:hidden">
            Panti Asuhan Mamba'ul Qur'an
          </span>
        </Link>

        {/* Menu Navigasi Desktop */}
        <div className="space-x-7 hidden md:flex text-sm font-semibold text-slate-600">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                isActive(item.href)
                  ? "text-blue-900 border-b-2 border-yellow-400 pb-1 transition"
                  : "hover:text-blue-900 transition"
              }
            >
              {item.label}
            </Link>
          ))}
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
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className={
                isActive(item.href)
                  ? "block px-3 py-2 rounded-lg text-xs font-bold text-blue-950 bg-blue-50 border-l-4 border-yellow-400"
                  : "block px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-blue-900 transition"
              }
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}