"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabaseClient";

const ADMIN_BASE = "/admin-8k4m9x2p";
const LOGIN_PATH = "/login-3v7n5r8q";

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const [showMobileHeader, setShowMobileHeader] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastScrollY = useRef(0);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < 24) {
        setShowMobileHeader(true);
      } else if (currentScrollY > lastScrollY.current + 6) {
        setShowMobileHeader(false);
        setMenuOpen(false);
      } else if (currentScrollY < lastScrollY.current - 6) {
        setShowMobileHeader(true);
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    await supabase.auth.signOut();
    router.push(LOGIN_PATH);
    router.refresh();
  };

  const navItems = [
    {
      href: ADMIN_BASE,
      label: "Dashboard",
      iconOutline: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
        </svg>
      ),
      iconSolid: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
          <path fillRule="evenodd" d="M3 6a3 3 0 013-3h2.25a3 3 0 013 3v2.25a3 3 0 01-3 3H6a3 3 0 01-3-3V6zm9.75 0a3 3 0 013-3H18a3 3 0 013 3v2.25a3 3 0 01-3 3h-2.25a3 3 0 01-3-3V6zM3 15.75a3 3 0 013-3h2.25a3 3 0 013 3V18a3 3 0 01-3 3H6a3 3 0 01-3-3v-2.25zm9.75 0a3 3 0 013-3H18a3 3 0 013 3V18a3 3 0 01-3 3h-2.25a3 3 0 01-3-3v-2.25z" clipRule="evenodd" />
        </svg>
      ),
    },
    {
      href: `${ADMIN_BASE}/artikel`,
      label: "Kelola Artikel",
      iconOutline: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6v-3z" />
        </svg>
      ),
      iconSolid: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
          <path fillRule="evenodd" d="M4.125 3C3.089 3 2.25 3.84 2.25 4.875V18a3 3 0 003 3h13.5a3 3 0 003-3V4.875C21.75 3.839 20.91 3 19.875 3H4.125zM12 9.75a.75.75 0 000 1.5h1.5a.75.75 0 000-1.5H12zm-.75-2.25a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5H12a.75.75 0 01-.75-.75zM6 12.75a.75.75 0 000 1.5h7.5a.75.75 0 000-1.5H6zm-.75 3.75a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5H6a.75.75 0 01-.75-.75zM6 6.75a.75.75 0 00-.75.75v3c0 .414.336.75.75.75h3a.75.75 0 00.75-.75v-3A.75.75 0 009 6.75H6z" clipRule="evenodd" />
          <path d="M18.75 6.75h1.875c.621 0 1.125.504 1.125 1.125V18a1.5 1.5 0 01-3 0V6.75z" />
        </svg>
      ),
    },
    {
      href: `${ADMIN_BASE}/galeri`,
      label: "Kelola Galeri",
      iconOutline: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
        </svg>
      ),
      iconSolid: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
          <path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 012.25-2.25h16.5A2.25 2.25 0 0122.5 6v12a2.25 2.25 0 01-2.25 2.25H3.75A2.25 2.25 0 011.5 18V6zM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0021 18v-1.94l-2.69-2.689a1.5 1.5 0 00-2.12 0l-.88.879.97.97a.75.75 0 11-1.06 1.06l-5.16-5.159a1.5 1.5 0 00-2.12 0L3 16.061zm10.125-7.81a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0z" clipRule="evenodd" />
        </svg>
      ),
    },
    {
      href: `${ADMIN_BASE}/donasi`,
      label: "Data Donasi",
      iconOutline: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
        </svg>
      ),
      iconSolid: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
          <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
        </svg>
      ),
    },
  ];

  const isMenuActive = (href) =>
    href === ADMIN_BASE ? pathname === ADMIN_BASE : pathname.startsWith(href);

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 flex flex-col md:flex-row">
      {/* SIDEBAR KIRI KHUSUS DESKTOP */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-blue-950 text-white border-r border-blue-900 z-40">
        <div className="p-5 border-b border-blue-900/80 flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Logo YPMQ"
            className="w-10 h-10 object-contain flex-shrink-0"
          />
          <div className="min-w-0">
            <span className="font-extrabold text-sm tracking-tight block leading-tight truncate">
              Admin YPMQ
            </span>
            <span className="text-[11px] text-yellow-400 font-medium block truncate mt-0.5">
              Mamba'ul Qur'an
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3.5 py-5 space-y-1.5 overflow-y-auto">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Menu Pengelolaan
          </p>
          {navItems.map((item) => {
            const active = isMenuActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                  active
                    ? "bg-purple-800 text-yellow-300 shadow-sm border-l-4 border-yellow-400"
                    : "text-slate-300 hover:text-white hover:bg-blue-900/70"
                }`}
              >
                <span className={active ? "text-yellow-400" : "text-slate-400"}>
                  {active ? item.iconSolid : item.iconOutline}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-blue-900/80 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl bg-blue-900 hover:bg-purple-800 text-xs font-semibold text-slate-200 hover:text-white transition"
          >
            <span>Lihat Website Publik</span>
            <span>↗</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl bg-red-600/90 hover:bg-red-600 text-xs font-bold text-white transition cursor-pointer"
          >
            <span>Keluar dari Akun</span>
          </button>
        </div>
      </aside>

      {/* TOP BAR MOBILE: LOGO + NAMA PANTI & TITIK TIGA KANAN ATAS */}
      <header
        className={`md:hidden fixed top-0 inset-x-0 z-40 h-14 bg-blue-950 text-white border-b-[3px] border-yellow-400 shadow-sm transition-transform duration-300 ${
          showMobileHeader ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="h-full px-4 flex items-center justify-between">
          <Link href={ADMIN_BASE} className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="Logo YPMQ"
              className="w-9 h-9 object-contain flex-shrink-0"
            />
            <div>
              <span className="font-bold text-sm tracking-tight block leading-none">
                Admin YPMQ
              </span>
              <span className="text-[10px] text-yellow-400 font-medium">
                Mamba'ul Qur'an
              </span>
            </div>
          </Link>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Menu lainnya"
              className="w-9 h-9 rounded-full hover:bg-white/10 active:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 12.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 18.75a.75.75 0 110-1.5.75.75 0 010 1.5z"
                />
              </svg>
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-white shadow-lg border border-slate-200 py-1 z-50 text-slate-800">
                <Link
                  href="/"
                  target="_blank"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  <span>Lihat Web Publik</span>
                  <span className="text-slate-400">↗</span>
                </Link>
                <div className="my-0.5 border-t border-slate-100" />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-3.5 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer"
                >
                  Keluar
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* AREA KONTEN UTAMA */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        <main className="flex-grow w-full max-w-5xl mx-auto px-4 sm:px-6 pt-[72px] pb-20 md:py-8">
          {children}
        </main>
      </div>

      {/* BOTTOM NAVIGATION BAR MOBILE */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white/90 backdrop-blur-md border-t border-slate-200">
        <div className="grid grid-cols-4 h-full">
          {navItems.map((item) => {
            const active = isMenuActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                className="relative flex flex-col items-center justify-center active:scale-90 transition"
              >
                <span className={active ? "text-purple-800" : "text-slate-500"}>
                  {active ? item.iconSolid : item.iconOutline}
                </span>
                {active && (
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 ring-1 ring-blue-950/20 mt-1" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}