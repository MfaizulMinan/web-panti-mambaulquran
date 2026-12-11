"use client";

import { useState, useRef } from "react";
import { compressImageForUpload } from "@/lib/imageCompressor";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function Donasi() {
  const [donorName, setDonorName] = useState("");
  const [amount, setAmount] = useState("");
  const [proofFile, setProofFile] = useState(null);
  const [fileName, setFileName] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const fileInputRef = useRef(null);

  const handleAmountChange = (e) => {
    const rawDigits = e.target.value.replace(/\D/g, "");
    if (!rawDigits) {
      setAmount("");
      return;
    }
    setAmount(Number(rawDigits).toLocaleString("id-ID"));
  };

  const validateAndSetFile = (file, inputEl) => {
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setFeedback({
        type: "error",
        message: "Format gambar tidak didukung. Gunakan file JPG, PNG, atau WEBP.",
      });
      if (inputEl) inputEl.value = "";
      return;
    }

    // Tidak ada penolakan ukuran besar di sini; file akan dikompres otomatis saat submit
    setFeedback({ type: "", message: "" });
    setProofFile(file);
    setFileName(file.name);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    validateAndSetFile(file, e.target);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSubmitting) return;
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isSubmitting) return;

    const file = e.dataTransfer?.files?.[0];
    validateAndSetFile(file, fileInputRef.current);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });

    const numericAmount = Number(amount.replace(/\D/g, ""));
    if (!numericAmount || numericAmount < 1000) {
      setFeedback({
        type: "error",
        message: "Masukkan nominal transfer yang valid (minimal Rp 1.000).",
      });
      return;
    }

    if (!proofFile) {
      setFeedback({
        type: "error",
        message: "Silakan unggah foto/screenshot bukti transfer terlebih dahulu.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Otomatis kompres bukti transfer ukuran besar (misal foto struk ATM dari kamera HP)
      // Tetap menjaga ketajaman teks nominal & rekening untuk verifikasi OCR
      const compressedProof = await compressImageForUpload(proofFile, {
        maxWidth: 1600,
        maxSizeMB: 2.0,
        initialQuality: 0.86,
      });

      const formData = new FormData();
      formData.append("donor_name", donorName.trim() || "Hamba Allah");
      formData.append("amount", String(numericAmount));
      formData.append("proof", compressedProof);

      const response = await fetch("/api/donasi", {
        method: "POST",
        body: formData,
      });

      const rawText = await response.text();
      let result = {};
      try {
        result = JSON.parse(rawText);
      } catch {
        throw new Error(
          `Server mengembalikan respons tidak valid (Status ${response.status}). Silakan coba lagi.`
        );
      }

      if (!response.ok) {
        setFeedback({
          type: "error",
          message:
            result.error ||
            "Bukti transfer gagal diverifikasi. Pastikan gambar jelas dan merupakan bukti transfer yang sah.",
        });
        setIsSubmitting(false);
        return;
      }

      setFeedback({
        type: "success",
        message:
          result.message ||
          "Alhamdulillah, jazakumullahu khairan katsiran. Bukti transfer telah terverifikasi dan donasi Anda berhasil dicatat. Semoga Allah membalas kebaikan Anda dengan keberkahan yang berlipat.",
      });

      setDonorName("");
      setAmount("");
      setProofFile(null);
      setFileName("");
      setIsDragging(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      console.error("Error kirim konfirmasi donasi:", err);
      setFeedback({
        type: "error",
        message:
          err.message ||
          "Terjadi gangguan jaringan. Silakan periksa koneksi Anda dan coba lagi.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* HEADER DONASI */}
      <header className="relative bg-blue-950 text-white py-11 sm:py-16 md:py-20 px-4 md:px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-blue-900 to-purple-900 opacity-95"></div>
        <div className="absolute inset-0 bg-[url('/banner.jpg')] bg-cover bg-bottom opacity-20 z-0"></div>
        <div className="relative z-10 container mx-auto max-w-3xl">
          <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold mb-2.5 md:mb-3.5">
            Salurkan Kebaikan Anda
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed">
            Setiap donasi yang Anda berikan akan sangat berarti bagi pendidikan dan kehidupan anak-anak kami.
          </p>
        </div>
      </header>

      {/* KONTEN UTAMA */}
      <div className="container mx-auto px-4 md:px-6 py-10 sm:py-13 md:py-16 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
          {/* KOLOM KIRI: INFO REKENING */}
          <div>
            <h2 className="text-base sm:text-xl md:text-2xl font-bold text-blue-950 mb-4 md:mb-6 border-b border-slate-300 pb-2">
              Informasi Donasi
            </h2>

            <div className="bg-white p-5 sm:p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200 mb-5 md:mb-8">
              <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
                <div className="w-12 h-9 md:w-16 md:h-12 flex items-center justify-center flex-shrink-0">
                  <img src="/bri.webp" alt="Logo BRI" className="w-full h-full object-contain" />
                </div>
                <div>
                  <h3 className="font-bold text-blue-950 text-sm sm:text-base md:text-lg">
                    Bank Rakyat Indonesia (BRI)
                  </h3>
                  <p className="text-slate-500 text-[11px] sm:text-xs md:text-sm">
                    Transfer Manual / ATM / M-Banking
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 p-3.5 md:p-4 rounded-lg mb-3.5 md:mb-4 border border-slate-200 text-center">
                <p className="text-[11px] sm:text-xs md:text-sm text-slate-500 mb-1">Nomor Rekening</p>
                <p className="text-lg sm:text-xl md:text-2xl font-mono font-bold text-blue-950 tracking-wider break-all">
                  0086-0100-3257-309
                </p>
              </div>

              <div className="text-center">
                <p className="text-[11px] sm:text-xs md:text-sm text-slate-500 mb-0.5 md:mb-1">Atas Nama</p>
                <p className="font-bold text-blue-950 text-xs sm:text-sm md:text-base">
                  YAYASAN MAMBA UL QURAN
                </p>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 p-4 sm:p-5 md:p-6 rounded-2xl">
              <h4 className="font-bold text-yellow-800 mb-1.5 md:mb-2 flex items-center gap-2 text-xs sm:text-sm md:text-base">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-4 h-4 md:w-5 md:h-5 flex-shrink-0"
                >
                  <path
                    fillRule="evenodd"
                    d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm11.378-3.917c-.89-.777-2.366-.777-3.255 0a.75.75 0 01-.988-1.129c1.454-1.272 3.776-1.272 5.23 0 1.513 1.324 1.513 3.518 0 4.842a3.75.75 0 01-.837.552c-.676.328-1.028.774-1.028 1.152v.75a.75.75 0 01-1.5 0v-.75c0-1.279 1.06-2.107 1.875-2.502.182-.088.351-.199.503-.331.83-.727.83-1.857 0-2.584zM12 18a.75.75 0 100-1.5.75.75 0 000 1.5z"
                    clipRule="evenodd"
                  />
                </svg>
                Penting:
              </h4>
              <p className="text-[11px] sm:text-xs md:text-sm text-yellow-700 leading-relaxed">
                Setelah melakukan transfer, mohon isi <strong>Form Konfirmasi Donasi</strong> di samping beserta bukti transfer. Sistem kami akan memverifikasi bukti transaksi dan melakukan pencatatan secara otomatis.
              </p>
            </div>
          </div>

          {/* KOLOM KANAN: FORM KONFIRMASI */}
          <div>
            <h2 className="text-base sm:text-xl md:text-2xl font-bold text-blue-950 mb-4 md:mb-6 border-b border-slate-300 pb-2">
              Konfirmasi Donasi
            </h2>

            <div className="bg-white p-5 sm:p-6 md:p-8 rounded-2xl shadow-md border border-slate-200">
              <form className="space-y-4 md:space-y-5" onSubmit={handleSubmit}>
                {/* Input Nama */}
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5 md:mb-2">
                    Nama Donatur
                  </label>
                  <input
                    type="text"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    disabled={isSubmitting}
                    className="w-full px-3.5 py-2.5 md:px-4 md:py-3 text-xs sm:text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition disabled:bg-slate-50"
                    placeholder="Masukkan nama Anda (atau 'Hamba Allah')"
                  />
                  <p className="text-[10px] sm:text-xs text-slate-500 mt-1">
                    *Kosongkan jika ingin donasi secara anonim.
                  </p>
                </div>

                {/* Input Nominal */}
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5 md:mb-2">
                    Nominal Transfer
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3.5 md:left-4 text-xs sm:text-sm font-bold text-slate-500 select-none">
                      Rp
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={amount}
                      onChange={handleAmountChange}
                      disabled={isSubmitting}
                      className="w-full pl-10 md:pl-11 pr-3.5 py-2.5 md:pr-4 md:py-3 text-xs sm:text-sm font-semibold border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition disabled:bg-slate-50"
                      placeholder="100.000"
                    />
                  </div>
                </div>

                {/* Input Upload Bukti */}
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5 md:mb-2">
                    Upload Bukti Transfer
                  </label>
                  <label
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`block border-2 border-dashed rounded-xl p-4 sm:p-5 md:p-6 text-center transition cursor-pointer select-none touch-manipulation ${
                      isDragging
                        ? "border-blue-600 bg-blue-50/70"
                        : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      disabled={isSubmitting}
                      className="sr-only"
                    />
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-8 h-8 md:w-10 md:h-10 mx-auto text-slate-400 mb-1.5 md:mb-2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
                      />
                    </svg>
                    <p className="text-xs sm:text-sm text-slate-600 font-medium break-all">
                      {fileName ? (
                        fileName
                      ) : (
                        <>
                          Klik untuk memilih gambar
                          <span className="hidden md:inline"> atau seret (drag &amp; drop) ke sini</span>{" "}
                          (JPG/PNG)
                        </>
                      )}
                    </p>
                  </label>
                  <p className="text-[10px] sm:text-xs text-slate-500 mt-1.5 md:mt-2">
                    Sistem akan memverifikasi bukti transaksi secara otomatis, dan melakukan pencatatan secara otomatis.
                  </p>
                </div>

                {/* Feedback Verifikasi */}
                {feedback.message && (
                  <div
                    className={`p-3.5 rounded-xl text-xs sm:text-sm font-medium border leading-relaxed ${
                      feedback.type === "error"
                        ? "bg-red-50 border-red-200 text-red-700"
                        : "bg-emerald-50 border-emerald-200 text-emerald-700"
                    }`}
                  >
                    {feedback.message}
                  </div>
                )}

                {/* Tombol Submit */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-yellow-400 text-blue-950 font-bold text-xs sm:text-sm md:text-base py-3 md:py-3.5 rounded-lg hover:bg-yellow-300 transition shadow-lg mt-2 md:mt-4 disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? "Memverifikasi Bukti Transfer..." : "Kirim Konfirmasi Donasi"}
                </button>
              </form>
            </div>

            <p className="text-[10px] sm:text-xs text-center text-slate-400 mt-3 md:mt-4">
              Data Anda dijamin aman dan bersifat rahasia.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}