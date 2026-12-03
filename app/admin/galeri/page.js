"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabaseClient";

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

export default function AdminGaleriPage() {
  const supabase = createClient();

  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);

  // State Form Buat Album Baru
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [albumTitle, setAlbumTitle] = useState("");
  const [eventDate, setEventDate] = useState(getTodayDateString());
  const [initialFiles, setInitialFiles] = useState([]);

  // State Mode Edit Album (mengontrol form edit, + tambah foto, hapus foto, dan hapus album)
  const [editingAlbumId, setEditingAlbumId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDate, setEditDate] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // State Upload Tambahan ke Album yang Sudah Ada
  const [uploadingAlbumId, setUploadingAlbumId] = useState(null);
  const [uploadProgress, setUploadProgress] = useState("");

  // State Hapus Foto / Album
  const [deletingPhotoId, setDeletingPhotoId] = useState(null);
  const [deletingAlbumId, setDeletingAlbumId] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const fetchAlbums = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("albums")
      .select("*, album_photos(id, image_url, image_public_id, created_at)")
      .order("event_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal memuat album:", error);
    } else {
      setAlbums(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAlbums();
  }, []);

  // Fungsi helper untuk mengunggah sekumpulan file ke Cloudinary & menyimpannya ke album_photos
  const uploadPhotosToAlbum = async (albumId, filesArray) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    const validFiles = filesArray.filter(
      (f) => allowed.includes(f.type) && f.size <= 5 * 1024 * 1024
    );

    if (validFiles.length === 0) {
      throw new Error(
        "Tidak ada file valid. Gunakan format JPG, PNG, atau WEBP (maks. 5MB per foto)."
      );
    }

    const insertedRows = [];

    for (let i = 0; i < validFiles.length; i++) {
      setUploadProgress(`Mengunggah foto ${i + 1} dari ${validFiles.length}...`);
      const formData = new FormData();
      formData.append("file", validFiles[i]);
      formData.append("folder", "panti-mambaul-quran/gallery");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `Gagal mengunggah foto ke-${i + 1}.`);
      }

      insertedRows.push({
        album_id: albumId,
        image_url: data.url,
        image_public_id: data.public_id,
      });
    }

    const { error: dbError } = await supabase
      .from("album_photos")
      .insert(insertedRows);

    if (dbError) throw dbError;
    return validFiles.length;
  };

  // Buat Album Baru (+ langsung unggah foto awal jika dipilih)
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
        .select()
        .single();

      if (albumError) throw albumError;

      let uploadedCount = 0;
      if (initialFiles.length > 0) {
        uploadedCount = await uploadPhotosToAlbum(newAlbum.id, initialFiles);
      }

      setAlbumTitle("");
      setEventDate(getTodayDateString());
      setInitialFiles([]);
      setShowCreateForm(false);
      setUploadProgress("");

      setFeedback({
        type: "success",
        message:
          uploadedCount > 0
            ? `Album "${cleanTitle}" beserta ${uploadedCount} foto berhasil dibuat.`
            : `Album "${cleanTitle}" berhasil dibuat.`,
      });

      fetchAlbums();
    } catch (err) {
      console.error("Create album error:", err);
      setFeedback({
        type: "error",
        message: err.message || "Gagal membuat album baru.",
      });
    } finally {
      setSubmitting(false);
      setUploadProgress("");
    }
  };

  // Masuk / Keluar Mode Edit Album
  const toggleEditAlbum = (album) => {
    setFeedback({ type: "", message: "" });
    if (editingAlbumId === album.id) {
      setEditingAlbumId(null);
      return;
    }
    setEditingAlbumId(album.id);
    setEditTitle(album.title || "");
    setEditDate(
      album.event_date ? album.event_date.slice(0, 10) : getTodayDateString()
    );
  };

  // Simpan Perubahan Judul & Tanggal Album
  const handleSaveEditAlbum = async (e, albumId) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });

    const cleanTitle = sanitizeText(editTitle);
    if (!cleanTitle) {
      setFeedback({ type: "error", message: "Judul album tidak boleh kosong." });
      return;
    }

    const finalDate = editDate || getTodayDateString();
    setSavingEdit(true);

    try {
      const { error } = await supabase
        .from("albums")
        .update({ title: cleanTitle, event_date: finalDate })
        .eq("id", albumId);

      if (error) throw error;

      setFeedback({
        type: "success",
        message: `Album "${cleanTitle}" berhasil diperbarui.`,
      });
      fetchAlbums();
    } catch (err) {
      console.error("Update album error:", err);
      setFeedback({
        type: "error",
        message: err.message || "Gagal memperbarui album.",
      });
    } finally {
      setSavingEdit(false);
    }
  };

  // Tambah Foto ke Album yang Sedang Diedit
  const handleAddMorePhotos = async (albumId, e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setFeedback({ type: "", message: "" });
    setUploadingAlbumId(albumId);

    try {
      const count = await uploadPhotosToAlbum(albumId, files);
      setFeedback({
        type: "success",
        message: `${count} foto baru berhasil ditambahkan ke album.`,
      });
      fetchAlbums();
    } catch (err) {
      console.error("Add photos error:", err);
      setFeedback({
        type: "error",
        message: err.message || "Gagal menambahkan foto.",
      });
    } finally {
      setUploadingAlbumId(null);
      setUploadProgress("");
      e.target.value = "";
    }
  };

  // Hapus Satu Foto dari Album
  const handleDeletePhoto = async (photo) => {
    const confirmed = window.confirm("Hapus foto ini dari album?");
    if (!confirmed) return;

    setFeedback({ type: "", message: "" });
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

      setFeedback({ type: "success", message: "Foto berhasil dihapus." });
      fetchAlbums();
    } catch (err) {
      console.error("Delete photo error:", err);
      setFeedback({
        type: "error",
        message: err.message || "Gagal menghapus foto.",
      });
    } finally {
      setDeletingPhotoId(null);
    }
  };

  // Hapus Seluruh Album Beserta Semua Fotonya
  const handleDeleteAlbum = async (album) => {
    const photos = album.album_photos || [];
    const confirmed = window.confirm(
      `Hapus album "${album.title}" beserta ${photos.length} foto di dalamnya?`
    );
    if (!confirmed) return;

    setFeedback({ type: "", message: "" });
    setDeletingAlbumId(album.id);

    try {
      for (const photo of photos) {
        if (photo.image_public_id) {
          const res = await fetch("/api/upload", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ public_id: photo.image_public_id }),
          });
          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(
              data.error || "Gagal menghapus salah satu file gambar di storage."
            );
          }
        }
      }

      const { error } = await supabase.from("albums").delete().eq("id", album.id);
      if (error) throw error;

      if (editingAlbumId === album.id) {
        setEditingAlbumId(null);
      }

      setFeedback({ type: "success", message: "Album berhasil dihapus." });
      fetchAlbums();
    } catch (err) {
      console.error("Delete album error:", err);
      setFeedback({
        type: "error",
        message: err.message || "Gagal menghapus album.",
      });
    } finally {
      setDeletingAlbumId(null);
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
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-blue-950 hover:bg-purple-900 text-white text-xs sm:text-sm font-bold transition shadow-sm cursor-pointer"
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
              onClick={() => setShowCreateForm(false)}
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
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setInitialFiles(Array.from(e.target.files || []))}
              className="w-full text-xs sm:text-sm text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-purple-100 file:text-purple-800 hover:file:bg-purple-200 cursor-pointer"
            />
            {initialFiles.length > 0 && (
              <p className="text-xs text-purple-800 font-semibold mt-2">
                {initialFiles.length} file foto siap diunggah.
              </p>
            )}
          </div>

          {uploadProgress && (
            <p className="text-xs font-semibold text-blue-900 bg-blue-50 px-3 py-2 rounded-lg">
              {uploadProgress}
            </p>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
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
              {submitting ? "Menyimpan..." : "Simpan Album"}
            </button>
          </div>
        </form>
      )}

      {/* DAFTAR ALBUM GALERI */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-xs sm:text-sm text-slate-400">
            Memuat daftar album...
          </div>
        ) : albums.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-dashed border-slate-300 text-center">
            <p className="text-xs sm:text-sm text-slate-500">
              Belum ada album galeri. Klik <strong>+ Buat Album Baru</strong> untuk
              mulai mengunggah foto dokumentasi.
            </p>
          </div>
        ) : (
          albums.map((album) => {
            const photos = album.album_photos || [];
            const isUploadingThis = uploadingAlbumId === album.id;
            const isEditingThis = editingAlbumId === album.id;
            const isDeletingThisAlbum = deletingAlbumId === album.id;

            return (
              <div
                key={album.id}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4"
              >
                {/* Header Kartu Album: Ringkas, cuma info album + tombol Edit */}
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
                    disabled={isDeletingThisAlbum}
                    onClick={() => toggleEditAlbum(album)}
                    className="shrink-0 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-purple-100 text-slate-700 hover:text-purple-900 text-xs font-bold transition cursor-pointer"
                  >
                    {isEditingThis ? "Selesai" : "Edit"}
                  </button>
                </div>

                {/* Panel Aksi & Edit Album: Muncul hanya saat tombol Edit ditekan */}
                {isEditingThis && (
                  <div className="bg-slate-50 rounded-xl p-3.5 sm:p-4 border border-slate-200 space-y-4">
                    <form
                      onSubmit={(e) => handleSaveEditAlbum(e, album.id)}
                      className="space-y-3"
                    >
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
                          className="w-full sm:w-auto px-4 py-2 rounded-lg bg-blue-950 hover:bg-purple-900 text-white text-xs font-bold disabled:opacity-60 cursor-pointer"
                        >
                          {savingEdit ? "Menyimpan..." : "Simpan Info Album"}
                        </button>
                      </div>
                    </form>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
                      <label className="flex-1 sm:flex-initial text-center px-3.5 py-2 rounded-xl bg-blue-950 hover:bg-purple-900 text-white text-xs font-bold transition cursor-pointer">
                        {isUploadingThis ? "Mengunggah..." : "+ Tambah Foto"}
                        <input
                          type="file"
                          multiple
                          disabled={isUploadingThis || isDeletingThisAlbum}
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => handleAddMorePhotos(album.id, e)}
                          className="sr-only"
                        />
                      </label>

                      <button
                        type="button"
                        disabled={isDeletingThisAlbum}
                        onClick={() => handleDeleteAlbum(album)}
                        className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white text-xs font-bold transition disabled:opacity-60 cursor-pointer"
                      >
                        {isDeletingThisAlbum ? "Menghapus..." : "Hapus Album"}
                      </button>
                    </div>
                  </div>
                )}

                {isUploadingThis && uploadProgress && (
                  <p className="text-xs font-semibold text-purple-800 bg-purple-50 px-3 py-2 rounded-lg">
                    {uploadProgress}
                  </p>
                )}

                {/* Grid Foto dalam Album */}
                {photos.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4 bg-slate-50 rounded-xl">
                    Belum ada foto di dalam album ini. Tekan{" "}
                    <strong>Edit</strong> lalu <strong>+ Tambah Foto</strong>{" "}
                    untuk mengunggah.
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
                            src={photo.image_url}
                            alt={album.title}
                            className="w-full h-full object-cover"
                          />
                          {isEditingThis && (
                            <button
                              type="button"
                              disabled={isDeletingThisPhoto}
                              onClick={() => handleDeletePhoto(photo)}
                              title="Hapus foto ini"
                              className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-red-600/90 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center shadow-sm disabled:opacity-60 cursor-pointer"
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
          })
        )}
      </div>
    </div>
  );
}