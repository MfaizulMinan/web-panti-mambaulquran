"use client";

import { useEffect, useState, useMemo } from "react";
import { createClient } from "@/lib/supabaseClient";
import { getOptimizedImageUrl } from "@/lib/cloudinaryUrl";
import { compressImageForUpload } from "@/lib/imageCompressor";

const DEFAULT_CATEGORIES = [
  "Kegiatan",
  "Pengumuman",
  "Pendidikan",
  "Donasi & Sosial",
];

// Fungsi sanitasi sederhana untuk mencegah injeksi HTML/Script (XSS)
function sanitizeText(str) {
  if (!str) return "";
  return str
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<[^>]*>?/gm, "")
    .trim();
}

// Helper format YYYY-MM-DD waktu lokal hari ini
function getTodayDateString() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().split("T")[0];
}

export default function AdminArtikelPage() {
  const supabase = useMemo(() => createClient(), []);

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  // State Form Tambah / Edit
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Kegiatan");
  const [customCategory, setCustomCategory] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [oldImagePublicId, setOldImagePublicId] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const fetchArticles = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .order("event_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal memuat artikel:", error);
    } else {
      setArticles(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSelectedCategory("Kegiatan");
    setCustomCategory("");
    setEventDate(getTodayDateString());
    setContent("");
    setImageFile(null);
    setPreviewUrl("");
    setOldImagePublicId("");
    setShowForm(false);
  };

  const handleOpenCreate = () => {
    resetForm();
    setFeedback({ type: "", message: "" });
    setShowForm(true);
  };

  const handleOpenEdit = (article) => {
    setFeedback({ type: "", message: "" });
    setEditingId(article.id);
    setTitle(article.title || "");

    const existingCat = article.category || "Kegiatan";
    if (DEFAULT_CATEGORIES.includes(existingCat)) {
      setSelectedCategory(existingCat);
      setCustomCategory("");
    } else {
      setSelectedCategory("__custom__");
      setCustomCategory(existingCat);
    }

    setEventDate(
      article.event_date ||
        (article.created_at ? article.created_at.split("T")[0] : getTodayDateString())
    );
    setContent(article.content || "");
    setPreviewUrl(article.image_url || "");
    setOldImagePublicId(article.image_public_id || "");
    setImageFile(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setFeedback({
        type: "error",
        message: "Format foto tidak valid. Gunakan JPG, PNG, atau WEBP.",
      });
      e.target.value = "";
      return;
    }

    // Tidak ada penolakan ukuran besar di sini; file akan dikompres otomatis saat submit
    setFeedback({ type: "", message: "" });
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });

    const cleanTitle = sanitizeText(title);
    const rawCategory =
      selectedCategory === "__custom__" ? customCategory : selectedCategory;
    const cleanCategory = sanitizeText(rawCategory);
    const cleanContent = sanitizeText(content);

    if (!cleanTitle || !cleanContent) {
      setFeedback({
        type: "error",
        message: "Judul dan isi artikel wajib diisi dengan teks yang valid.",
      });
      return;
    }

    if (!cleanCategory) {
      setFeedback({
        type: "error",
        message: "Nama kategori baru wajib diisi.",
      });
      return;
    }

    const finalDate = eventDate || getTodayDateString();

    if (!editingId && !imageFile) {
      setFeedback({
        type: "error",
        message: "Foto sampul artikel wajib dipilih.",
      });
      return;
    }

    setSubmitting(true);

    try {
      let imageUrl = previewUrl;
      let imagePublicId = oldImagePublicId;

      if (imageFile) {
        // Otomatis kompres gambar besar dari kamera HP sebelum dikirim ke /api/upload
        const compressedFile = await compressImageForUpload(imageFile);

        const formData = new FormData();
        formData.append("file", compressedFile);
        formData.append("folder", "panti-mambaul-quran/articles");

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const rawText = await uploadRes.text();
        let uploadData = {};
        try {
          uploadData = JSON.parse(rawText);
        } catch {
          throw new Error(
            `Server mengembalikan respons tidak valid saat unggah sampul (Status ${uploadRes.status}).`
          );
        }

        if (!uploadRes.ok) {
          throw new Error(uploadData.error || "Gagal mengunggah foto sampul.");
        }

        imageUrl = uploadData.url;
        imagePublicId = uploadData.public_id;

        if (editingId && oldImagePublicId) {
          await fetch("/api/upload", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ public_id: oldImagePublicId }),
          });
        }
      }

      if (editingId) {
        const { error: updateError } = await supabase
          .from("articles")
          .update({
            title: cleanTitle,
            category: cleanCategory,
            event_date: finalDate,
            content: cleanContent,
            image_url: imageUrl,
            image_public_id: imagePublicId,
          })
          .eq("id", editingId);

        if (updateError) throw updateError;
        setFeedback({ type: "success", message: "Artikel berhasil diperbarui." });
      } else {
        const { error: insertError } = await supabase.from("articles").insert([
          {
            title: cleanTitle,
            category: cleanCategory,
            event_date: finalDate,
            content: cleanContent,
            image_url: imageUrl,
            image_public_id: imagePublicId,
          },
        ]);

        if (insertError) throw insertError;
        setFeedback({ type: "success", message: "Artikel baru berhasil diterbitkan." });
      }

      resetForm();
      fetchArticles();
    } catch (err) {
      console.error("Submit artikel error:", err);
      setFeedback({
        type: "error",
        message: err.message || "Terjadi kesalahan saat menyimpan artikel.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (article) => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus artikel "${article.title}"? Tindakan ini tidak dapat dibatalkan.`
    );
    if (!confirmed) return;

    try {
      if (article.image_public_id) {
        await fetch("/api/upload", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ public_id: article.image_public_id }),
        });
      }

      const { error } = await supabase.from("articles").delete().eq("id", article.id);
      if (error) throw error;

      setFeedback({ type: "success", message: "Artikel berhasil dihapus." });
      if (editingId === article.id) resetForm();
      fetchArticles();
    } catch (err) {
      console.error("Hapus artikel error:", err);
      setFeedback({
        type: "error",
        message: "Gagal menghapus artikel. Silakan coba lagi.",
      });
    }
  };

  const formatTanggal = (dateStr) => {
    if (!dateStr) return "-";
    const normalized = dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`;
    return new Date(normalized).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const availableCategories = Array.from(
    new Set([
      ...DEFAULT_CATEGORIES,
      ...articles.map((a) => a.category).filter(Boolean),
    ])
  );

  return (
    <div className="space-y-5">
      {/* HEADER HALAMAN */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-2xl font-extrabold text-blue-950">
            Kelola Artikel
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Publikasikan berita kegiatan, pengumuman, atau cerita inspiratif panti.
          </p>
        </div>

        {!showForm && (
          <button
            type="button"
            onClick={handleOpenCreate}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-blue-950 hover:bg-purple-900 text-white text-xs sm:text-sm font-bold transition shadow-sm cursor-pointer"
          >
            + Tambah Artikel
          </button>
        )}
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

      {/* FORM TAMBAH / EDIT ARTIKEL */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 border-t-4 border-t-purple-700 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm sm:text-base font-extrabold text-blue-950">
              {editingId ? "Edit Artikel" : "Tulis Artikel Baru"}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-slate-500 hover:text-red-600 transition cursor-pointer"
            >
              Batal ✕
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-blue-950 mb-1.5">
              Judul Artikel *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Santunan Akbar & Buka Puasa Bersama Anak Yatim"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
          </div>

          {/* KATEGORI + TANGGAL KEGIATAN */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-blue-950 mb-1.5">
                Kategori *
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-purple-600"
              >
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__custom__">+ Buat Kategori Baru...</option>
              </select>

              {selectedCategory === "__custom__" && (
                <input
                  type="text"
                  required
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Ketik nama kategori baru (misal: Tahfidz)"
                  className="mt-2 w-full px-3.5 py-2.5 rounded-xl border border-purple-300 bg-purple-50/40 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-blue-950 mb-1.5">
                Tanggal Kegiatan *
              </label>
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-blue-950 mb-1.5">
              Foto Sampul {editingId ? "(Opsional jika tidak diganti)" : "*"}
            </label>
            <label className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 text-xs font-bold transition cursor-pointer select-none touch-manipulation">
              <span>{imageFile ? "Ganti Foto Sampul" : "Pilih Foto Sampul"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            {imageFile && (
              <p className="text-xs text-slate-600 mt-1.5 truncate">
                File terpilih: <span className="font-semibold">{imageFile.name}</span>
              </p>
            )}
            {previewUrl && (
              <div className="mt-3">
                <img
                  src={previewUrl}
                  alt="Preview Sampul"
                  className="w-full sm:w-64 h-36 object-cover rounded-xl border border-slate-200"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-blue-950 mb-1.5">
              Isi Artikel *
            </label>
            <textarea
              required
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tuliskan cerita lengkap kegiatan di sini. Gunakan baris baru (Enter) untuk memisahkan paragraf..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={resetForm}
              disabled={submitting}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 text-xs sm:text-sm font-bold transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-950 hover:bg-purple-900 text-white text-xs sm:text-sm font-bold transition disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? "Menyimpan..."
                : editingId
                ? "Simpan Perubahan"
                : "Terbitkan Artikel"}
            </button>
          </div>
        </form>
      )}

      {/* DAFTAR ARTIKEL */}
      <div className="space-y-3">
        {loading ? (
          <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-xs sm:text-sm text-slate-400">
            Memuat daftar artikel...
          </div>
        ) : articles.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-dashed border-slate-300 text-center">
            <p className="text-xs sm:text-sm text-slate-500">
              Belum ada artikel yang diterbitkan. Klik tombol <strong>+ Tambah Artikel</strong> untuk mulai menulis.
            </p>
          </div>
        ) : (
          articles.map((art) => (
            <div
              key={art.id}
              className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
            >
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <img
                  src={getOptimizedImageUrl(art.image_url, 200)}
                  alt={art.title}
                  loading="lazy"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover bg-slate-100 border border-slate-200 flex-shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-100 text-purple-800 uppercase">
                      {art.category || "Kegiatan"}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {formatTanggal(art.event_date || art.created_at)}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-blue-950 line-clamp-2 mt-1">
                    {art.title}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                    {art.content}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(art)}
                  className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-purple-100 text-blue-950 hover:text-purple-800 text-xs font-bold transition cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(art)}
                  className="flex-1 sm:flex-initial px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white text-xs font-bold transition cursor-pointer"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}