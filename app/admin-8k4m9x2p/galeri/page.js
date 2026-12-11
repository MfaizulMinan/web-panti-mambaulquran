"use client";

import { useEffect, useState, useMemo, useCallback, memo } from "react";
import { createClient } from "@/lib/supabaseClient";
import { getOptimizedImageUrl } from "@/lib/cloudinaryUrl";
import { compressImageForUpload } from "@/lib/imageCompressor";

function sanitizeText(str) {
  if (!str) return "";
  return str
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<[^>]*>?/gm, "")
    .trim();
}

function getTodayDateString() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().split("T")[0];
}

function formatTanggal(dateStr) {
  if (!dateStr) return "-";
  const normalized = dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`;
  return new Date(normalized).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Sub-komponen terisolasi agar klik tombol Edit / ketik input hanya me-render 1 kartu ini
const AlbumCard = memo(function AlbumCard({
  album,
  supabase,
  uploadPhotosToAlbum,
  onAlbumUpdated,
  onAlbumDeleted,
  onFeedback,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(album.title || "");
  const [editDate, setEditDate] = useState(
    album.event_date ? album.event_date.slice(0, 10) : getTodayDateString()
  );
  const [savingEdit, setSavingEdit] = useState(false);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [deletingPhotoId, setDeletingPhotoId] = useState(null);
  const [isDeletingAlbum, setIsDeletingAlbum] = useState(false);

  const photos = album.album_photos || [];

  const handleToggleEdit = () => {
    onFeedback({ type: "", message: "" });
    if (!isEditing) {
      setEditTitle(album.title || "");
      setEditDate(
        album.event_date ? album.event_date.slice(0, 10) : getTodayDateString()
      );
    }
    setIsEditing((prev) => !prev);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    onFeedback({ type: "", message: "" });

    const cleanTitle = sanitizeText(editTitle);
    if (!cleanTitle) {
      onFeedback({ type: "error", message: "Judul album tidak boleh kosong." });
      return;
    }

    const finalDate = editDate || getTodayDateString();
    setSavingEdit(true);

    try {
      const { error } = await supabase
        .from("albums")
        .update({ title: cleanTitle, event_date: finalDate })
        .eq("id", album.id);

      if (error) throw error;

      onAlbumUpdated(album.id, { title: cleanTitle, event_date: finalDate });
      onFeedback({
        type: "success",
        message: `Album "${cleanTitle}" berhasil diperbarui.`,
      });
    } catch (err) {
      console.error("Update album error:", err);
      onFeedback({
        type: "error",
        message: err.message || "Gagal memperbarui album.",
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAddMorePhotos = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    onFeedback({ type: "", message: "" });
    setIsUploading(true);

    try {
      const newPhotos = await uploadPhotosToAlbum(
        album.id,
        files,
        setUploadProgress
      );
      onAlbumUpdated(album.id, {
        album_photos: [...photos, ...newPhotos],
      });
      onFeedback({
        type: "success",
        message: `${newPhotos.length} foto baru berhasil ditambahkan ke album.`,
      });
    } catch (err) {
      console.error("Add photos error:", err);
      onFeedback({
        type: "error",
        message: err.message || "Gagal menambahkan foto.",
      });
    } finally {
      setIsUploading(false);
      setUploadProgress("");
      e.target.value = "";
    }
  };

  const handleDeletePhoto = async (photo) => {
    if (!window.confirm("Hapus foto ini dari album?")) return;

    onFeedback({ type: "", message: "" });
    setDeletingPhotoId(photo.id);

    try {
      if (photo.image_public_id) {
        const res = await fetch("/api/upload", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ public_id: photo.image_public_id }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Gagal menghapus file gambar di storage.");
        }
      }

      const { error } = await supabase
        .from("album_photos")
        .delete()
        .eq("id", photo.id);

      if (error) throw error;

      onAlbumUpdated(album.id, {
        album_photos: photos.filter((p) => p.id !== photo.id),
      });
      onFeedback({ type: "success", message: "Foto berhasil dihapus." });
    } catch (err) {
      console.error("Delete photo error:", err);
      onFeedback({
        type: "error",
        message: err.message || "Gagal menghapus foto.",
      });
    } finally {
      setDeletingPhotoId(null);
    }
  };

  const handleDeleteAlbum = async () => {
    const confirmed = window.confirm(
      `Hapus album "${album.title}" beserta ${photos.length} foto di dalamnya?`
    );
    if (!confirmed) return;

    onFeedback({ type: "", message: "" });
    setIsDeletingAlbum(true);

    try {
      const deleteRequests = photos
        .filter((photo) => photo.image_public_id)
        .map((photo) =>
          fetch("/api/upload", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ public_id: photo.image_public_id }),
          }).then(async (res) => {
            if (!res.ok) {
              const data = await res.json().catch(() => ({}));
              throw new Error(
                data.error || "Gagal menghapus salah satu file gambar di storage."
              );
            }
          })
        );

      await Promise.all(deleteRequests);

      const { error } = await supabase.from("albums").delete().eq("id", album.id);
      if (error) throw error;

      onAlbumDeleted(album.id);
      onFeedback({ type: "success", message: "Album berhasil dihapus." });
    } catch (err) {
      console.error("Delete album error:", err);
      onFeedback({
        type: "error",
        message: err.message || "Gagal menghapus album.",
      });
      setIsDeletingAlbum(false);
    }
  };

  return (
    <div
      style={{ contentVisibility: "auto", containIntrinsicSize: "0 260px" }}
      className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4"
    >
      {/* Header Kartu Album */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-100 text-purple-800">
              {photos.length} Foto
            </span>
            <span className="text-xs text-slate-400">
              {formatTanggal(album.event_date)}
            </span>
          </div>
          <h3 className="text-sm sm:text-base font-extrabold text-blue-950 mt-1">
            {album.title}
          </h3>
        </div>

        <button
          type="button"
          disabled={isDeletingAlbum}
          onClick={handleToggleEdit}
          className="shrink-0 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-purple-100 active:scale-95 text-slate-700 hover:text-purple-900 text-xs font-bold transition cursor-pointer"
        >
          {isEditing ? "Selesai" : "Edit"}
        </button>
      </div>

      {/* Panel Aksi & Edit Album */}
      {isEditing && (
        <div className="bg-slate-50 rounded-xl p-3.5 sm:p-4 border border-slate-200 space-y-4">
          <form onSubmit={handleSaveEdit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-blue-950 mb-1">
                  Judul Album
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-blue-950 mb-1">
                  Tanggal Kegiatan
                </label>
                <input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-800"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingEdit}
                className="w-full sm:w-auto px-4 py-2 rounded-lg bg-blue-950 hover:bg-purple-900 active:scale-95 text-white text-xs font-bold transition disabled:opacity-60 cursor-pointer"
              >
                {savingEdit ? "Menyimpan..." : "Simpan Info Album"}
              </button>
            </div>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
            <label className="flex-1 sm:flex-initial text-center px-3.5 py-2 rounded-xl bg-blue-950 hover:bg-purple-900 active:scale-95 text-white text-xs font-bold transition cursor-pointer">
              {isUploading ? "Mengunggah..." : "+ Tambah Foto"}
              <input
                type="file"
                multiple
                disabled={isUploading || isDeletingAlbum}
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAddMorePhotos}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              disabled={isDeletingAlbum}
              onClick={handleDeleteAlbum}
              className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-600 active:scale-95 text-red-600 hover:text-white text-xs font-bold transition disabled:opacity-60 cursor-pointer"
            >
              {isDeletingAlbum ? "Menghapus..." : "Hapus Album"}
            </button>
          </div>
        </div>
      )}

      {isUploading && uploadProgress && (
        <p className="text-xs font-semibold text-purple-800 bg-purple-50 px-3 py-2 rounded-lg">
          {uploadProgress}
        </p>
      )}

      {/* Grid Foto dalam Album */}
      {photos.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-4 bg-slate-50 rounded-xl">
          Belum ada foto di dalam album ini. Tekan <strong>Edit</strong> lalu{" "}
          <strong>+ Tambah Foto</strong> untuk mengunggah.
        </p>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
          {photos.map((photo) => {
            const isDeletingThisPhoto = deletingPhotoId === photo.id;

            return (
              <div
                key={photo.id}
                className="relative group aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-200"
              >
                <img
                  src={getOptimizedImageUrl(photo.image_url, 240)}
                  alt={album.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                {isEditing && (
                  <button
                    type="button"
                    disabled={isDeletingThisPhoto}
                    onClick={() => handleDeletePhoto(photo)}
                    title="Hapus foto ini"
                    className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-red-600/90 hover:bg-red-700 active:scale-90 text-white text-xs font-bold flex items-center justify-center shadow-sm transition disabled:opacity-60 cursor-pointer"
                  >
                    {isDeletingThisPhoto ? "…" : "✕"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});

export default function AdminGaleriPage() {
  const supabase = useMemo(() => createClient(), []);

  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);

  // State Form Buat Album Baru (menyimpan objek { id, file, previewUrl } agar bisa dihapus satuan)
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [albumTitle, setAlbumTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);
  const [createProgress, setCreateProgress] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    let isMounted = true;
    const fetchAlbums = async () => {
      const { data, error } = await supabase
        .from("albums")
        .select("id, title, event_date, created_at, album_photos(id, image_url, image_public_id, created_at)")
        .order("event_date", { ascending: false })
        .order("created_at", { ascending: false });

      if (!isMounted) return;
      if (error) {
        console.error("Gagal memuat album:", error);
      } else {
        setAlbums(data || []);
      }
      setLoading(false);
    };

    fetchAlbums();
    return () => {
      isMounted = false;
    };
  }, [supabase]);

  // Bersihkan semua ObjectURL saat form ditutup atau dibatalkan
  const clearSelectedItems = useCallback(() => {
    setSelectedItems((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      return [];
    });
  }, []);

  // Tambah foto ke antrean pratinjau (bisa pilih berkali-kali sebelum simpan)
  const handleSelectInitialFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    const validFiles = files.filter((f) => allowed.includes(f.type));

    if (validFiles.length === 0) {
      setFeedback({
        type: "error",
        message: "Format foto tidak valid. Gunakan JPG, PNG, atau WEBP.",
      });
      e.target.value = "";
      return;
    }

    setFeedback({ type: "", message: "" });
    const mapped = validFiles.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setSelectedItems((prev) => [...prev, ...mapped]);
    e.target.value = "";
  };

  // Hapus 1 foto tertentu dari antrean pratinjau
  const handleRemoveInitialItem = (id) => {
    setSelectedItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  // Helper upload ke Cloudinary & simpan ke Supabase dengan auto-kompresi ukuran
  const uploadPhotosToAlbum = useCallback(
    async (albumId, filesArray, onProgress) => {
      const allowed = ["image/jpeg", "image/png", "image/webp"];
      const validFiles = filesArray.filter((f) => allowed.includes(f.type));

      if (validFiles.length === 0) {
        throw new Error(
          "Tidak ada file valid. Gunakan format JPG, PNG, atau WEBP."
        );
      }

      const insertedRows = [];

      for (let i = 0; i < validFiles.length; i++) {
        if (onProgress) {
          onProgress(`Mengoptimalkan & mengunggah foto ${i + 1} dari ${validFiles.length}...`);
        }

        const compressedFile = await compressImageForUpload(validFiles[i]);

        const formData = new FormData();
        formData.append("file", compressedFile);
        formData.append("folder", "panti-mambaul-quran/gallery");

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const rawText = await res.text();
        let data = {};
        try {
          data = JSON.parse(rawText);
        } catch {
          throw new Error(
            `Server mengembalikan respons tidak valid pada foto ke-${i + 1} (Status ${res.status}).`
          );
        }

        if (!res.ok) {
          throw new Error(data.error || `Gagal mengunggah foto ke-${i + 1}.`);
        }

        insertedRows.push({
          album_id: albumId,
          image_url: data.url,
          image_public_id: data.public_id,
        });
      }

      const { data: savedPhotos, error: dbError } = await supabase
        .from("album_photos")
        .insert(insertedRows)
        .select("id, image_url, image_public_id, created_at");

      if (dbError) throw dbError;
      return savedPhotos || [];
    },
    [supabase]
  );

  // Buat Album Baru
  const handleCreateAlbum = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });

    const cleanTitle = sanitizeText(albumTitle);
    if (!cleanTitle) {
      setFeedback({ type: "error", message: "Judul album wajib diisi." });
      return;
    }

    const finalDate = eventDate || getTodayDateString();
    setSubmitting(true);

    try {
      const { data: newAlbum, error: albumError } = await supabase
        .from("albums")
        .insert([{ title: cleanTitle, event_date: finalDate }])
        .select("id, title, event_date, created_at")
        .single();

      if (albumError) throw albumError;

      let uploadedPhotos = [];
      if (selectedItems.length > 0) {
        uploadedPhotos = await uploadPhotosToAlbum(
          newAlbum.id,
          selectedItems.map((item) => item.file),
          setCreateProgress
        );
      }

      setAlbums((prev) => [
        { ...newAlbum, album_photos: uploadedPhotos },
        ...prev,
      ]);

      setAlbumTitle("");
      setEventDate(getTodayDateString());
      clearSelectedItems();
      setShowCreateForm(false);
      setCreateProgress("");

      setFeedback({
        type: "success",
        message:
          uploadedPhotos.length > 0
            ? `Album "${cleanTitle}" beserta ${uploadedPhotos.length} foto berhasil dibuat.`
            : `Album "${cleanTitle}" berhasil dibuat.`,
      });
    } catch (err) {
      console.error("Create album error:", err);
      setFeedback({
        type: "error",
        message: err.message || "Gagal membuat album baru.",
      });
    } finally {
      setSubmitting(false);
      setCreateProgress("");
    }
  };

  const handleCloseCreateForm = () => {
    clearSelectedItems();
    setShowCreateForm(false);
  };

  const handleAlbumUpdated = useCallback((albumId, updatedFields) => {
    setAlbums((prev) =>
      prev.map((a) => (a.id === albumId ? { ...a, ...updatedFields } : a))
    );
  }, []);

  const handleAlbumDeleted = useCallback((albumId) => {
    setAlbums((prev) => prev.filter((a) => a.id !== albumId));
  }, []);

  return (
    <div className="space-y-5">
      {/* HEADER HALAMAN */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-2xl font-extrabold text-blue-950">
            Kelola Galeri
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Tekan Edit pada album untuk menambah/menghapus foto atau mengubah detail album.
          </p>
        </div>

        {!showCreateForm && (
          <button
            type="button"
            onClick={() => {
              setFeedback({ type: "", message: "" });
              setEventDate(getTodayDateString());
              setShowCreateForm(true);
            }}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-blue-950 hover:bg-purple-900 active:scale-95 text-white text-xs sm:text-sm font-bold transition shadow-sm cursor-pointer"
          >
            + Buat Album Baru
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

      {/* FORM BUAT ALBUM BARU */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateAlbum}
          className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 border-t-4 border-t-purple-700 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm sm:text-base font-extrabold text-blue-950">
              Buat Album Kegiatan Baru
            </h2>
            <button
              type="button"
              onClick={handleCloseCreateForm}
              className="text-xs font-semibold text-slate-500 hover:text-red-600 transition cursor-pointer"
            >
              Batal ✕
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-blue-950 mb-1.5">
                Judul Album / Nama Kegiatan *
              </label>
              <input
                type="text"
                required
                value={albumTitle}
                onChange={(e) => setAlbumTitle(e.target.value)}
                placeholder="Contoh: Suasana Belajar Mengaji"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-blue-950 mb-1.5">
                Tanggal Kegiatan
              </label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-blue-950 mb-1.5">
              Pilih Foto-Foto Kegiatan (Bisa pilih banyak sekaligus)
            </label>
            <div className="flex items-center gap-3 flex-wrap">
              <label className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-purple-100 hover:bg-purple-200 active:scale-95 text-purple-900 text-xs font-bold transition cursor-pointer select-none">
                <span>
                  {selectedItems.length > 0 ? "+ Tambah Foto Lagi" : "Pilih Foto"}
                </span>
                <input
                  type="file"
                  multiple
                  disabled={submitting}
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleSelectInitialFiles}
                  className="sr-only"
                />
              </label>

              {selectedItems.length > 0 && (
                <span className="text-xs text-purple-800 font-semibold">
                  {selectedItems.length} file foto siap diunggah.
                </span>
              )}
            </div>

            {/* Grid Thumbnail Pratinjau dengan Tombol Hapus Satuan */}
            {selectedItems.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 mt-3">
                {selectedItems.map((item) => (
                  <div
                    key={item.id}
                    className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-200"
                  >
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleRemoveInitialItem(item.id)}
                      title="Hapus foto ini dari daftar"
                      className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-red-600/90 hover:bg-red-700 active:scale-90 text-white text-xs font-bold flex items-center justify-center shadow-sm transition disabled:opacity-60 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {createProgress && (
            <p className="text-xs font-semibold text-blue-900 bg-blue-50 px-3 py-2 rounded-lg">
              {createProgress}
            </p>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleCloseCreateForm}
              disabled={submitting}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 text-xs sm:text-sm font-bold transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-950 hover:bg-purple-900 active:scale-95 text-white text-xs sm:text-sm font-bold transition disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Menyimpan..." : "Simpan Album"}
            </button>
          </div>
        </form>
      )}

      {/* DAFTAR ALBUM GALERI */}
      <div className="space-y-4">
        {loading ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4"
              >
                <div className="h-5 w-48 bg-slate-200 rounded"></div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {[1, 2, 3, 4, 5, 6].map((k) => (
                    <div
                      key={k}
                      className="aspect-square bg-slate-200 rounded-xl"
                    ></div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : albums.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-dashed border-slate-300 text-center">
            <p className="text-xs sm:text-sm text-slate-500">
              Belum ada album galeri. Klik <strong>+ Buat Album Baru</strong> untuk
              mulai mengunggah foto dokumentasi.
            </p>
          </div>
        ) : (
          albums.map((album) => (
            <AlbumCard
              key={album.id}
              album={album}
              supabase={supabase}
              uploadPhotosToAlbum={uploadPhotosToAlbum}
              onAlbumUpdated={handleAlbumUpdated}
              onAlbumDeleted={handleAlbumDeleted}
              onFeedback={setFeedback}
            />
          ))
        )}
      </div>
    </div>
  );
}