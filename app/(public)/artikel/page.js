"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabaseClient";
import { getOptimizedImageUrl } from "@/lib/cloudinaryUrl";

export default function Artikel() {
  const supabase = createClient();

  const [daftarArtikel, setDaftarArtikel] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedYear, setSelectedYear] = useState("");

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const { data, error } = await supabase
          .from("articles")
          .select("id, title, category, content, image_url, event_date, created_at")
          .order("event_date", { ascending: false })
          .order("created_at", { ascending: false });

        if (!error && data) {
          setDaftarArtikel(data);
        }
      } catch (err) {
        console.error("Gagal memuat daftar artikel:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  const parseDate = (dateStr) => {
    if (!dateStr) return new Date();
    const normalized = dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`;
    return new Date(normalized);
  };

  const formatTanggal = (dateStr) => {
    return parseDate(dateStr).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const availableYears = Array.from(
    new Set(
      daftarArtikel.map((artikel) =>
        parseDate(artikel.event_date || artikel.created_at)
          .getFullYear()
          .toString()
      )
    )
  ).sort((a, b) => Number(b) - Number(a));

  const filteredArtikel = daftarArtikel.filter((artikel) => {
    const date = parseDate(artikel.event_date || artikel.created_at);
    const artikelBulan = (date.getMonth() + 1).toString();
    const artikelTahun = date.getFullYear().toString();
    const matchBulan = selectedMonth === "" || artikelBulan === selectedMonth;
    const matchTahun = selectedYear === "" || artikelTahun === selectedYear;
    return matchBulan && matchTahun;
  });

  return (
    <>
      {/* HEADER ARTIKEL */}
      <header className="relative bg-blue-950 text-white py-11 sm:py-16 md:py-20 px-4 md:px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-blue-900 to-purple-900 opacity-95"></div>
        <div className="absolute inset-0 bg-[url('/banner.jpg')] bg-cover bg-bottom opacity-20 z-0"></div>
        <div className="relative z-10 container mx-auto max-w-3xl">
          <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold mb-2.5 md:mb-3.5">Artikel & Berita</h1>
          <p className="text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed">
            Ikuti perkembangan terbaru, kegiatan, dan cerita dari Panti Asuhan Mamba'ul Qur'an.
          </p>
        </div>
      </header>

      {/* KONTEN UTAMA */}
      <div className="container mx-auto px-4 md:px-6 py-8 sm:py-10 md:py-12 max-w-6xl">
        {/* STICKY FILTER BAR */}
        <div className="sticky top-[52px] md:top-[68px] z-40 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white/95 backdrop-blur-md p-3.5 md:p-4 rounded-xl shadow-md border border-slate-200/90 mb-6 md:mb-10 gap-2.5 md:gap-4 transition-all">
          <div className="text-slate-500 font-medium text-xs sm:text-sm">
            Menampilkan <span className="font-bold text-blue-950">{filteredArtikel.length}</span> artikel
          </div>
          <div className="flex gap-2.5 sm:gap-3.5 w-full sm:w-auto">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full sm:w-44 px-3 py-1.5 md:px-4 md:py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-yellow-400 outline-none text-xs sm:text-sm bg-white"
            >
              <option value="">Semua Bulan</option>
              {[
                "Januari",
                "Februari",
                "Maret",
                "April",
                "Mei",
                "Juni",
                "Juli",
                "Agustus",
                "September",
                "Oktober",
                "November",
                "Desember",
              ].map((bulan, index) => (
                <option key={index + 1} value={index + 1}>
                  {bulan}
                </option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full sm:w-32 px-3 py-1.5 md:px-4 md:py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-yellow-400 outline-none text-xs sm:text-sm bg-white"
            >
              <option value="">Semua Tahun</option>
              {availableYears.map((tahun) => (
                <option key={tahun} value={tahun}>
                  {tahun}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* GRID ARTIKEL */}
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5 md:gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="bg-white rounded-xl md:rounded-2xl overflow-hidden shadow-sm border border-slate-200 animate-pulse">
                <div className="h-28 sm:h-40 md:h-52 bg-slate-200"></div>
                <div className="p-3.5 sm:p-4 md:p-6 space-y-2.5">
                  <div className="h-3 w-20 bg-slate-200 rounded"></div>
                  <div className="h-4 w-full bg-slate-200 rounded"></div>
                  <div className="h-3 w-4/5 bg-slate-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredArtikel.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5 md:gap-8">
            {filteredArtikel.map((artikel) => (
              <Link
                key={artikel.id}
                href={`/artikel/${artikel.id}`}
                className="bg-white rounded-xl md:rounded-2xl overflow-hidden shadow-sm border border-slate-200 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group flex flex-col cursor-pointer"
              >
                <div className="overflow-hidden h-28 sm:h-40 md:h-52 bg-slate-300">
                  <img
                    src={getOptimizedImageUrl(artikel.image_url, 480)}
                    alt={artikel.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="p-3.5 sm:p-4 md:p-6 flex flex-col flex-grow">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-3 mb-1.5 md:mb-2.5">
                    <span className="text-[9px] sm:text-[11px] font-bold text-purple-600 uppercase tracking-wider">
                      {artikel.category || "Kegiatan"}
                    </span>
                    <span className="text-[9px] sm:text-[11px] font-semibold text-slate-400">
                      {formatTanggal(artikel.event_date || artikel.created_at)}
                    </span>
                  </div>
                  <h3 className="text-xs sm:text-sm md:text-lg font-bold text-blue-950 mb-1.5 md:mb-2.5 leading-snug group-hover:text-blue-700 transition">
                    {artikel.title}
                  </h3>
                  <p className="text-slate-500 text-[11px] sm:text-xs md:text-sm mb-3 md:mb-4 line-clamp-2 md:line-clamp-3 flex-grow">
                    {artikel.content}
                  </p>
                  <span className="text-blue-700 font-bold text-[11px] sm:text-xs md:text-sm mt-auto group-hover:underline">
                    Baca Selengkapnya &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 md:py-20 bg-white rounded-2xl border border-slate-200 px-4">
            <h3 className="text-base sm:text-lg md:text-xl font-bold text-blue-950 mb-2">
              {daftarArtikel.length === 0 ? "Belum Ada Artikel" : "Artikel Tidak Ditemukan"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              {daftarArtikel.length === 0
                ? "Artikel kegiatan dan berita panti akan segera dipublikasikan di sini."
                : "Tidak ada artikel yang sesuai dengan bulan atau tahun yang dipilih."}
            </p>
            {(selectedMonth !== "" || selectedYear !== "") && (
              <button
                type="button"
                onClick={() => {
                  setSelectedMonth("");
                  setSelectedYear("");
                }}
                className="mt-4 md:mt-6 text-xs sm:text-sm text-blue-700 font-bold hover:underline cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}