"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabaseClient";

export default function AdminDashboardPage() {
  const supabase = createClient();

  const [stats, setStats] = useState({
    articlesCount: 0,
    albumsCount: 0,
    donationsCount: 0,
    totalDonationAmount: 0,
  });
  const [recentDonations, setRecentDonations] = useState([]);
  const [recentArticles, setRecentArticles] = useState([]);
  const [recentAlbums, setRecentAlbums] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [
          articlesCountRes,
          albumsCountRes,
          donationsAllRes,
          recentDonRes,
          recentArtRes,
          recentAlbRes,
        ] = await Promise.all([
          supabase.from("articles").select("id", { count: "exact", head: true }),
          supabase.from("albums").select("id", { count: "exact", head: true }),
          supabase.from("donations").select("amount"),
          supabase
            .from("donations")
            .select("id, donor_name, amount, proof_url, created_at")
            .order("created_at", { ascending: false })
            .limit(5),
          supabase
            .from("articles")
            .select("id, title, category, created_at")
            .order("created_at", { ascending: false })
            .limit(3),
          supabase
            .from("albums")
            .select(`
              id,
              title,
              event_date,
              created_at,
              album_photos (
                id,
                image_url,
                created_at
              )
            `)
            .order("created_at", { ascending: false })
            .limit(3),
        ]);

        const donationsList = donationsAllRes.data || [];
        const totalAmount = donationsList.reduce(
          (acc, item) => acc + Number(item.amount || 0),
          0
        );

        const formattedAlbums = (recentAlbRes.data || []).map((alb) => {
          const sortedPhotos = [...(alb.album_photos || [])].sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at)
          );
          return {
            id: alb.id,
            title: alb.title,
            event_date: alb.event_date,
            created_at: alb.created_at,
            photoCount: sortedPhotos.length,
            coverUrl: sortedPhotos[0]?.image_url || "",
          };
        });

        setStats({
          articlesCount: articlesCountRes.count || 0,
          albumsCount: albumsCountRes.count || 0,
          donationsCount: donationsList.length,
          totalDonationAmount: totalAmount,
        });
        setRecentDonations(recentDonRes.data || []);
        setRecentArticles(recentArtRes.data || []);
        setRecentAlbums(formattedAlbums);
      } catch (err) {
        console.error("Gagal memuat data dashboard:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatRupiah = (angka) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(angka);

  const formatTanggal = (dateStr) => {
    if (!dateStr) return "-";
    const normalized = dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`;
    return new Date(normalized).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* HEADER RINGKAS */}
      <div>
        <h1 className="text-lg sm:text-2xl font-extrabold text-blue-950">
          Ringkasan Dashboard
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Pantau laporan donasi masuk dan aktivitas konten terbaru panti.
        </p>
      </div>

      {/* METRIK RINGKAS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-yellow-400"></div>
          <p className="text-[11px] sm:text-xs font-semibold text-slate-500">
            Total Donasi Masuk
          </p>
          <p className="text-base sm:text-2xl font-extrabold text-blue-950 mt-1 break-words">
            {loading ? "..." : formatRupiah(stats.totalDonationAmount)}
          </p>
          <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1">
            Dari {stats.donationsCount} transaksi masuk
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm">
          <p className="text-[11px] sm:text-xs font-semibold text-slate-500">
            Konfirmasi Donasi
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-blue-950 mt-1">
            {loading ? "..." : stats.donationsCount}
          </p>
          <p className="text-[10px] sm:text-[11px] text-emerald-600 font-medium mt-1">
            Bukti transfer valid
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm">
          <p className="text-[11px] sm:text-xs font-semibold text-slate-500">
            Artikel Terbit
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-blue-950 mt-1">
            {loading ? "..." : stats.articlesCount}
          </p>
          <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1">
            Berita & kegiatan panti
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm">
          <p className="text-[11px] sm:text-xs font-semibold text-slate-500">
            Album Galeri
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-blue-950 mt-1">
            {loading ? "..." : stats.albumsCount}
          </p>
          <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1">
            Dokumentasi foto
          </p>
        </div>
      </div>

      {/* AKTIVITAS TERBARU */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm sm:text-base font-bold text-blue-950">
              Donasi Terbaru Masuk
            </h2>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
              5 Terakhir
            </span>
          </div>

          {loading ? (
            <p className="text-xs text-slate-400 py-6 text-center">Memuat data...</p>
          ) : recentDonations.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-slate-200 rounded-xl">
              <p className="text-xs sm:text-sm text-slate-500">
                Belum ada konfirmasi donasi yang masuk.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentDonations.map((don) => (
                <div
                  key={don.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-blue-950 truncate">
                      {don.donor_name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {formatTanggal(don.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 flex-shrink-0">
                    <span className="text-xs sm:text-sm font-extrabold text-emerald-700">
                      {formatRupiah(don.amount)}
                    </span>
                    <a
                      href={don.proof_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-purple-100 text-blue-950 hover:text-purple-800 text-[11px] font-semibold transition"
                    >
                      Bukti
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm sm:text-base font-bold text-blue-950">
              Artikel Terakhir
            </h2>
            <Link
              href="admin-8k4m9x2p/artikel"
              className="text-[11px] font-semibold text-purple-700 hover:underline"
            >
              Kelola &rarr;
            </Link>
          </div>

          {loading ? (
            <p className="text-xs text-slate-400 py-6 text-center">Memuat data...</p>
          ) : recentArticles.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-slate-200 rounded-xl">
              <p className="text-xs text-slate-500">Belum ada artikel yang diterbitkan.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentArticles.map((art) => (
                <div
                  key={art.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">
                    {art.category || "Kegiatan"}
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-blue-950 line-clamp-2 mt-0.5">
                    {art.title}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {formatTanggal(art.created_at)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm sm:text-base font-bold text-blue-950">
              Galeri Terbaru
            </h2>
            <Link
              href="admin-8k4m9x2p/galeri"
              className="text-[11px] font-semibold text-purple-700 hover:underline"
            >
              Kelola &rarr;
            </Link>
          </div>

          {loading ? (
            <p className="text-xs text-slate-400 py-6 text-center">Memuat data...</p>
          ) : recentAlbums.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-slate-200 rounded-xl">
              <p className="text-xs text-slate-500">Belum ada album galeri dibuat.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentAlbums.map((alb) => (
                <div
                  key={alb.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3"
                >
                  <div className="w-12 h-12 rounded-lg bg-slate-200 overflow-hidden flex-shrink-0">
                    {alb.coverUrl ? (
                      <img
                        src={alb.coverUrl}
                        alt={alb.title}
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-blue-950 truncate">
                      {alb.title}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {formatTanggal(alb.event_date || alb.created_at)} • {alb.photoCount} Foto
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}