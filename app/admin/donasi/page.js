"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabaseClient";

// --- DUMMY START (HAPUS BLOK INI SETELAH SELESAI CEK TAMPILAN) ---
const DUMMY_DONATIONS = [
  {
    id: "dummy-1",
    donor_name: "Ahmad Fauzi",
    amount: 250000,
    proof_url: "/bri.webp",
    proof_public_id: null,
    created_at: "2026-12-03T13:15:00.000Z",
    isDummy: true,
  },
  {
    id: "dummy-2",
    donor_name: "Hamba Allah",
    amount: 100000,
    proof_url: "/banner.jpg",
    proof_public_id: null,
    created_at: "2026-12-02T19:40:00.000Z",
    isDummy: true,
  },
  {
    id: "dummy-3",
    donor_name: "Siti Aminah",
    amount: 500000,
    proof_url: "/bri.webp",
    proof_public_id: null,
    created_at: "2026-12-01T09:10:00.000Z",
    isDummy: true,
  },
];
// --- DUMMY END ---

export default function AdminDonasiPage() {
  const supabase = createClient();

  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const fetchDonations = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("donations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal memuat data donasi:", error);
      // --- DUMMY START ---
      setDonations(DUMMY_DONATIONS);
      // --- DUMMY END ---
    } else {
      // --- DUMMY START ---
      const realRows = data || [];
      setDonations(realRows.length > 0 ? realRows : DUMMY_DONATIONS);
      // --- DUMMY END ---
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  const handleDelete = async (donation) => {
    const confirmed = window.confirm(
      `Hapus catatan donasi dari "${donation.donor_name}" sebesar ${formatRupiah(
        donation.amount
      )}?`
    );
    if (!confirmed) return;

    // --- DUMMY START ---
    if (donation.isDummy) {
      setDonations((prev) => prev.filter((item) => item.id !== donation.id));
      if (selectedDonation?.id === donation.id) {
        setSelectedDonation(null);
      }
      setFeedback({
        type: "success",
        message: "Data dummy dihapus dari tampilan sementara.",
      });
      return;
    }
    // --- DUMMY END ---

    try {
      if (donation.proof_public_id) {
        await fetch("/api/upload", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ public_id: donation.proof_public_id }),
        });
      }

      const { error } = await supabase
        .from("donations")
        .delete()
        .eq("id", donation.id);

      if (error) throw error;

      if (selectedDonation?.id === donation.id) {
        setSelectedDonation(null);
      }

      setFeedback({
        type: "success",
        message: "Catatan donasi berhasil dihapus.",
      });
      fetchDonations();
    } catch (err) {
      console.error("Hapus donasi error:", err);
      setFeedback({
        type: "error",
        message: "Gagal menghapus catatan donasi.",
      });
    }
  };

  const formatRupiah = (angka) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(Number(angka || 0));

  const formatWaktu = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const filteredDonations = donations.filter((item) =>
    (item.donor_name || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalNominalFiltered = filteredDonations.reduce(
    (acc, item) => acc + Number(item.amount || 0),
    0
  );

  return (
    <div className="space-y-5">
      {/* HEADER HALAMAN */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-2xl font-extrabold text-blue-950">
            Data Donasi Masuk
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Daftar konfirmasi donasi beserta bukti transfer yang telah dikirim donatur.
          </p>
        </div>

        {/* Ringkasan Total */}
        <div className="bg-white px-4 py-2.5 rounded-xl border border-slate-200 border-l-4 border-l-yellow-400 shadow-sm">
          <p className="text-[10px] font-semibold text-slate-400 uppercase">
            Total Tercatat ({filteredDonations.length} transaksi)
          </p>
          <p className="text-sm sm:text-base font-extrabold text-blue-950">
            {formatRupiah(totalNominalFiltered)}
          </p>
        </div>
      </div>

      {/* NOTIFIKASI STATUS */}
      {feedback.message && (
        <div
          className={`p-3.5 rounded-xl text-xs sm:text-sm font-medium border ${
            feedback.type === "error"
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-emerald-50 border-emerald-200 text-emerald-700"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* KOLOM PENCARIAN NAMA DONATUR */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200 shadow-sm">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama donatur (misal: Hamba Allah, Ahmad)..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-600"
        />
      </div>

      {/* DAFTAR DONASI */}
      <div className="space-y-3">
        {loading ? (
          <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-xs sm:text-sm text-slate-400">
            Memuat data donasi...
          </div>
        ) : filteredDonations.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-dashed border-slate-300 text-center">
            <p className="text-xs sm:text-sm text-slate-500">
              {searchQuery
                ? "Tidak ada donatur yang cocok dengan pencarian."
                : "Belum ada konfirmasi donasi yang masuk."}
            </p>
          </div>
        ) : (
          filteredDonations.map((don) => (
            <div
              key={don.id}
              className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setSelectedDonation(don)}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0 cursor-pointer relative group"
                >
                  <img
                    src={don.proof_url}
                    alt={`Bukti ${don.donor_name}`}
                    className="w-full h-full object-cover"
                  />
                </button>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      Bukti Valid
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {formatWaktu(don.created_at)}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-blue-950 truncate mt-1">
                    {don.donor_name}
                  </h3>
                  <p className="text-sm sm:text-base font-extrabold text-purple-800 mt-0.5">
                    {formatRupiah(don.amount)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedDonation(don)}
                  className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-blue-950 hover:bg-purple-900 text-white text-xs font-bold transition cursor-pointer"
                >
                  Lihat Bukti
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(don)}
                  className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white text-xs font-bold transition cursor-pointer"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* MODAL PREVIEW BUKTI TRANSFER */}
      {selectedDonation && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedDonation(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base sm:text-lg font-extrabold text-blue-950">
                {selectedDonation.donor_name}
              </h3>
              <p className="text-sm font-bold text-purple-800">
                {formatRupiah(selectedDonation.amount)} •{" "}
                <span className="text-xs font-normal text-slate-400">
                  {formatWaktu(selectedDonation.created_at)}
                </span>
              </p>
            </div>

            <div className="rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
              <img
                src={selectedDonation.proof_url}
                alt="Bukti Transfer Lengkap"
                className="w-full max-h-[60vh] object-contain mx-auto"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <a
                href={selectedDonation.proof_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-blue-950 text-xs font-bold transition"
              >
                Buka Ukuran Asli ↗
              </a>
              <button
                type="button"
                onClick={() => setSelectedDonation(null)}
                className="px-4 py-2 rounded-xl bg-blue-950 text-white text-xs font-bold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}