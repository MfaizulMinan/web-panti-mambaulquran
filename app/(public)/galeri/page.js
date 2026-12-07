"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabaseClient";
import { getOptimizedImageUrl } from '@/lib/cloudinaryUrl';

export default function Galeri() {
  const supabase = createClient();

  const [daftarAlbum, setDaftarAlbum] = useState([]);
  const [loading, setLoading] = useState(true);

  const [lightboxState, setLightboxState] = useState(null);
  const [touchStartX, setTouchStartX] = useState(null);
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  useEffect(() => {
    const fetchAlbums = async () => {
      try {
        const { data, error } = await supabase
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
          .order("event_date", { ascending: false })
          .order("created_at", { ascending: false });

        if (error) {
          console.error("Error query albums:", error);
        } else if (data) {
          const formatted = data
            .map((album) => ({
              ...album,
              fotos: (album.album_photos || []).sort(
                (a, b) => new Date(a.created_at) - new Date(b.created_at)
              ),
            }))
            .filter((album) => album.fotos.length > 0);

          setDaftarAlbum(formatted);
        }
      } catch (err) {
        console.error("Gagal memuat galeri:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAlbums();
  }, []);

  const formatTanggal = (dateStr) => {
    if (!dateStr) return "";
    const normalized = dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`;
    return new Date(normalized).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handlePrev = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      setIsImageLoaded(false);
      setLightboxState((prev) => {
        if (!prev) return null;
        const totalPhotos = daftarAlbum[prev.albumIndex].fotos.length;
        return {
          ...prev,
          photoIndex: prev.photoIndex === 0 ? totalPhotos - 1 : prev.photoIndex - 1,
        };
      });
    },
    [daftarAlbum]
  );

  const handleNext = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      setIsImageLoaded(false);
      setLightboxState((prev) => {
        if (!prev) return null;
        const totalPhotos = daftarAlbum[prev.albumIndex].fotos.length;
        return {
          ...prev,
          photoIndex: prev.photoIndex === totalPhotos - 1 ? 0 : prev.photoIndex + 1,
        };
      });
    },
    [daftarAlbum]
  );

  useEffect(() => {
    if (!lightboxState) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setLightboxState(null);
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxState, handlePrev, handleNext]);

  const handleTouchStart = (e) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;

    if (diff > 50) {
      handleNext();
    } else if (diff < -50) {
      handlePrev();
    }
    setTouchStartX(null);
  };

  const openLightbox = (albumIndex, photoIndex) => {
    setIsImageLoaded(false);
    setLightboxState({ albumIndex, photoIndex });
  };

  const selectThumbnail = (e, photoIndex) => {
    e.stopPropagation();
    if (lightboxState?.photoIndex === photoIndex) return;
    setIsImageLoaded(false);
    setLightboxState((prev) => ({ ...prev, photoIndex }));
  };

  const activeAlbum = lightboxState ? daftarAlbum[lightboxState.albumIndex] : null;
  const activePhoto = activeAlbum ? activeAlbum.fotos[lightboxState.photoIndex] : null;

  return (
    <>
      {/* HEADER GALERI */}
      <header className="relative bg-blue-950 text-white py-11 sm:py-16 md:py-20 px-4 md:px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-blue-900 to-purple-900 opacity-95"></div>
        <div className="absolute inset-0 bg-[url('/banner.jpg')] bg-cover bg-bottom opacity-20 z-0"></div>
        <div className="relative z-10 container mx-auto max-w-3xl">
          <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold mb-2.5 md:mb-3.5">
            Galeri Kegiatan
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed">
            Momen-momen kebersamaan dan keceriaan anak-anak Panti Asuhan Mamba'ul Qur'an.
          </p>
        </div>
      </header>

      {/* KONTEN UTAMA - PENGELOMPOKAN PER ALBUM */}
      <div className="container mx-auto px-4 md:px-6 py-10 sm:py-13 md:py-16 max-w-6xl space-y-10 md:space-y-14">
        {loading ? (
          <div className="space-y-10 animate-pulse">
            {[1, 2].map((n) => (
              <div key={n} className="space-y-4">
                <div className="h-7 w-64 bg-slate-200 rounded"></div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
                  <div className="aspect-[4/3] bg-slate-200 rounded-xl md:rounded-2xl"></div>
                  <div className="aspect-[4/3] bg-slate-200 rounded-xl md:rounded-2xl"></div>
                  <div className="aspect-[4/3] bg-slate-200 rounded-xl md:rounded-2xl"></div>
                </div>
              </div>
            ))}
          </div>
        ) : daftarAlbum.length === 0 ? (
          <div className="text-center py-14 md:py-20 bg-white rounded-2xl border border-slate-200 px-4">
            <h3 className="text-base sm:text-lg md:text-xl font-bold text-blue-950 mb-2">
              Belum Ada Album Galeri
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Dokumentasi foto kegiatan panti akan segera ditampilkan di halaman ini.
            </p>
          </div>
        ) : (
          daftarAlbum.map((album, albumIndex) => (
            <section key={album.id}>
              {/* Header Judul Album */}
              <div className="border-b border-slate-200 pb-2.5 md:pb-3 mb-4 md:mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-1">
                <div className="relative">
                  <h2 className="text-base sm:text-xl md:text-2xl font-bold text-blue-950">
                    {album.title}
                  </h2>
                  <span className="block w-16 md:w-24 h-1 bg-yellow-400 rounded-full mt-1.5"></span>
                </div>
                <span className="text-[11px] sm:text-xs md:text-sm font-medium text-slate-400">
                  {formatTanggal(album.event_date || album.created_at)} • {album.fotos.length} Foto
                </span>
              </div>

              {/* Grid Foto Album */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
                {album.fotos.map((foto, photoIndex) => (
                  <div
                    key={foto.id}
                    onClick={() => openLightbox(albumIndex, photoIndex)}
                    className="relative group rounded-xl md:rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 aspect-[4/3] bg-slate-200"
                  >
                    <img
                      src={getOptimizedImageUrl(foto.image_url, 480)}
                      alt={`${album.title} - Foto ${photoIndex + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
                    />
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </div>

      {/* LIGHTBOX TERISOLASI PER ALBUM */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 md:p-8 select-none"
          onClick={() => setLightboxState(null)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* TOP BAR */}
          <div
            className="w-full max-w-5xl mx-auto flex items-center justify-between gap-4 z-[110]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="text-yellow-400 font-bold text-xs sm:text-sm truncate">
                {activeAlbum.title}
              </p>
              <p className="text-slate-400 text-[11px] sm:text-xs">
                Foto {lightboxState.photoIndex + 1} dari {activeAlbum.fotos.length}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxState(null)}
              aria-label="Tutup Galeri"
              className="p-2 sm:p-2.5 rounded-full bg-white/10 hover:bg-yellow-400 text-white hover:text-blue-950 border border-white/15 transition flex-shrink-0 cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.2}
                stroke="currentColor"
                className="w-5 h-5 sm:w-6 sm:h-6"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* TENGAH */}
          <div className="relative flex-grow w-full max-w-6xl mx-auto flex items-center justify-center my-3 sm:my-4 min-h-0">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Foto Sebelumnya"
              className="hidden md:flex items-center justify-center mr-5 p-3 rounded-full bg-white/10 hover:bg-yellow-400 text-white hover:text-blue-950 border border-white/15 transition flex-shrink-0 cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>

            <div
              className="relative flex items-center justify-center w-full h-full max-h-[62vh] sm:max-h-[65vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {!isImageLoaded && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
              <img
                key={activePhoto.id}
                src={getOptimizedImageUrl(activePhoto.image_url, 1200)}
                alt={activeAlbum.title}
                decoding="async"
                onLoad={() => setIsImageLoaded(true)}
                className={`max-h-[62vh] sm:max-h-[65vh] max-w-full w-auto object-contain rounded-xl shadow-2xl transition-opacity duration-300 ${
                  isImageLoaded ? "opacity-100" : "opacity-0"
                }`}
              />
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Foto Berikutnya"
              className="hidden md:flex items-center justify-center ml-5 p-3 rounded-full bg-white/10 hover:bg-yellow-400 text-white hover:text-blue-950 border border-white/15 transition flex-shrink-0 cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>

          {/* BOTTOM BAR */}
          <div
            className="w-full max-w-3xl mx-auto flex flex-col items-center gap-3 z-[110]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-center gap-6">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Foto Sebelumnya"
                className="md:hidden p-2.5 rounded-full bg-white/10 active:bg-yellow-400 text-white active:text-blue-950 border border-white/15 transition flex-shrink-0"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.5}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Foto Berikutnya"
                className="md:hidden p-2.5 rounded-full bg-white/10 active:bg-yellow-400 text-white active:text-blue-950 border border-white/15 transition flex-shrink-0"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.5}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            </div>

            {/* Thumbnail Strip Album */}
            <div className="flex items-center justify-center gap-2 overflow-x-auto max-w-full py-1 px-2">
              {activeAlbum.fotos.map((item, idx) => {
                const isActive = idx === lightboxState.photoIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={(e) => selectThumbnail(e, idx)}
                    aria-label={`Lihat ${activeAlbum.title} ${idx + 1}`}
                    className={`relative w-12 h-9 sm:w-14 sm:h-10 rounded-lg overflow-hidden flex-shrink-0 transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "ring-2 ring-yellow-400 scale-105 opacity-100"
                        : "opacity-45 hover:opacity-80"
                    }`}
                  >
                    <img
                      src={getOptimizedImageUrl(item.image_url, 160)}
                      alt={activeAlbum.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}