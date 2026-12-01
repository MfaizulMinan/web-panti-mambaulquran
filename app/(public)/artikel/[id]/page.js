"use client";

import Link from "next/link";
import { Suspense, use, useState, useEffect } from "react";
import { createClient } from "@/lib/supabaseClient";

function ArtikelContent({ params }) {
  const { id } = use(params);
  const supabase = createClient();

  const [artikel, setArtikel] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetailArtikel = async () => {
      if (!id) return;
      try {
        const { data, error } = await supabase
          .from("articles")
          .select("id, title, category, content, image_url, event_date, created_at")
          .eq("id", id)
          .single();

        if (!error && data) {
          setArtikel(data);
        } else {
          setArtikel(null);
        }
      } catch (err) {
        console.error("Gagal memuat detail artikel:", err);
        setArtikel(null);
      } finally {
        setLoading(false);
      }
    };

    fetchDetailArtikel();
  }, [id]);

  const formatTanggalLengkap = (dateStr) => {
    if (!dateStr) return "";
    const normalized = dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`;
    return new Date(normalized).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl md:rounded-3xl p-6 sm:p-8 md:p-12 border border-slate-200 animate-pulse space-y-4">
        <div className="h-48 sm:h-72 md:h-[420px] bg-slate-200 rounded-xl"></div>
        <div className="h-4 bg-slate-200 rounded w-32"></div>
        <div className="h-7 bg-slate-200 rounded w-3/4"></div>
        <div className="space-y-2.5 pt-2">
          <div className="h-4 bg-slate-200 rounded w-full"></div>
          <div className="h-4 bg-slate-200 rounded w-full"></div>
          <div className="h-4 bg-slate-200 rounded w-5/6"></div>
        </div>
      </div>
    );
  }

  if (!artikel) {
    return (
      <div className="bg-white rounded-2xl md:rounded-3xl p-8 md:p-12 border border-slate-200 text-center">
        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-blue-950 mb-2">
          Artikel Tidak Ditemukan
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mb-5">
          Artikel yang Anda cari mungkin telah dihapus atau tautan sudah tidak valid.
        </p>
        <Link
          href="/artikel"
          className="inline-block bg-blue-950 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-lg hover:bg-blue-900 transition"
        >
          Lihat Semua Artikel
        </Link>
      </div>
    );
  }

  const paragraphs = (artikel.content || "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="bg-white rounded-2xl md:rounded-3xl overflow-hidden shadow-sm border border-slate-200">
      {/* Gambar Utama */}
      <div
        className="w-full h-48 sm:h-72 md:h-[420px] bg-slate-300 bg-cover bg-center"
        style={{ backgroundImage: `url('${artikel.image_url}')` }}
      ></div>

      <div className="p-5 sm:p-8 md:p-12">
        {/* Meta Data */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 mb-2.5 md:mb-4">
          <span className="text-[11px] sm:text-xs md:text-sm font-bold text-purple-600 uppercase tracking-wider">
            {artikel.category || "Kegiatan"}
          </span>
          <span className="text-[11px] sm:text-xs md:text-sm font-semibold text-slate-400">
            {formatTanggalLengkap(artikel.event_date || artikel.created_at)}
          </span>
        </div>

        {/* Judul */}
        <h1 className="text-lg sm:text-2xl md:text-4xl font-extrabold text-blue-950 mb-4 md:mb-6 leading-snug md:leading-tight">
          {artikel.title}
        </h1>

        {/* Isi Teks */}
        <div className="text-slate-600 text-xs sm:text-sm md:text-base leading-relaxed space-y-3.5 md:space-y-4">
          {paragraphs.length > 0 ? (
            paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
          ) : (
            <p>{artikel.content}</p>
          )}
        </div>
      </div>
    </article>
  );
}

export default function DetailArtikel({ params }) {
  return (
    <div className="container mx-auto px-4 md:px-6 py-7 sm:py-10 md:py-12 max-w-4xl">
      <Link
        href="/artikel"
        className="text-blue-700 font-semibold text-xs sm:text-sm hover:underline mb-5 md:mb-8 inline-block"
      >
        &larr; Kembali ke Daftar Artikel
      </Link>

      <Suspense
        fallback={
          <div className="bg-white rounded-2xl md:rounded-3xl p-8 md:p-12 border border-slate-200 animate-pulse space-y-4">
            <div className="h-48 sm:h-72 bg-slate-200 rounded-xl"></div>
            <div className="h-6 bg-slate-200 rounded w-3/4"></div>
            <div className="h-4 bg-slate-200 rounded w-full"></div>
            <div className="h-4 bg-slate-200 rounded w-5/6"></div>
          </div>
        }
      >
        <ArtikelContent params={params} />
      </Suspense>
    </div>
  );
}