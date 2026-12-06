"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabaseClient";

// Data slide dalil Al-Qur'an dan Hadits terkait pemuliaan anak yatim
const DALIL_SLIDES = [
  {
    type: "Al-Qur'an",
    source: "QS. Al-Baqarah: 220",
    arabic:
      "وَيَسْـَٔلُونَكَ عَنِ ٱلْيَتَامَىٰ ۖ قُلْ إِصْلَاحٌ لَّهُمْ خَيْرٌ ۖ وَإِن تُخَالِطُوهُمْ فَإِخْوَٰنُكُمْ",
    translation:
      "Dan mereka bertanya kepadamu tentang anak yatim, katakanlah: 'Mengurus urusan mereka secara patut adalah baik, dan jika kamu bergaul dengan mereka, maka mereka adalah saudaramu.'",
  },
  {
    type: "Hadits Shahih",
    source: "HR. Bukhari No. 5304",
    arabic:
      "أَنَا وَكَافِلُ الْيَتِيمِ فِي الْجَنَّةِ هَكَذَا وَأَشَارَ بِالسَّبَّابَةِ وَالْوُسْطَى وَفَرَّجَ بَيْنَهُمَا شَيْئًا",
    translation:
      "Aku dan orang yang menanggung anak yatim (kedudukannya) di surga seperti ini — beliau mengisyaratkan jari telunjuk dan jari tengah serta merenggangkan keduanya sedikit.",
  },
  {
    type: "Al-Qur'an",
    source: "QS. Al-Insan: 8–9",
    arabic:
      "وَيُطْعِمُونَ ٱلطَّعَامَ عَلَىٰ حُبِّهِۦ مِسْكِينًا وَيَتِيمًا وَأَسِيرًا ۝ إِنَّمَا نُطْعِمُكُمْ لِوَجْهِ ٱللَّهِ لَا نُرِيدُ مِنكُمْ جَزَآءً وَلَا شُكُورًا",
    translation:
      "Dan mereka memberikan makanan yang disukainya kepada orang miskin, anak yatim, dan orang yang ditawan. Sesungguhnya kami memberi makanan kepadamu hanyalah untuk mengharapkan keridhaan Allah, kami tidak menghendaki balasan dari kamu dan tidak pula (ucapan) terima kasih.",
  },
];

// Data testimoni anak asuh pada bagian Cerita Mereka
const CERITA_MEREKA = [
  {
    text: "Alhamdulillah selama dipanti ini saya bisa sekolah dan selama hidup dipanti  saya bisa disiplin dan tanggung jawab. Saya bercita-cita menjadi orang sukses agar bisa membantu sesama.",
    name: "Muhamad Rizal Nurcholis",
    role: "Anak Asuh",
    initial: "M",
  },
  {
    text: "Alhamdulillah, ketika disini, kami diberikan fasilitas layak, untuk belajar, untuk sekolah, dan tempat yang nyaman untuk ditinggali. Tinggal disini juga membuat kami hidup lebih mandiri, disiplin, dan bertanggung jawab.",
    name: "Fitra Ramadhan",
    role: "Anak Asuh",
    initial: "F",
  },
  {
    text: "Alhamdulillah saya disini bisa membaca Al- Qur'an dan semoga masa depan saya. cita-cita menjadi dokter karena bisa membantu orang yang sedang sakit.semoga cita-cita saya terkabul ya Allah",
    name: "Rizka miftakhur Rahma",
    role: "Anak Asuh",
    initial: "R",
  },
  {
    text: "Alhamdulillah sejak tinggal di panti ini saya bisa terus bersekolah dan mendapatkan banyak pelajaran berharga. Di Sini saya belajar untuk disiplin, mandiri, dan bertanggung jawab. Terima kasih kepada pengasuh dan para donatur yang selalu mendukung kami. Saya bercita-cita menjadi pengusaha agar bisa membantu sesama dan membanggakan panti ini",
    name: "Rafi",
    role: "Anak Asuh",
    initial: "R",
  },
  {
    text: "Alhamdulillah selama hidup dipanti ini saya bisa giat belajar dan hidup mandiri.cita-cita saya menjadi polisi",
    name: "Gibran",
    role: "Anak Asuh",
    initial: "G",
  },
];

export default function Home() {
  const supabase = createClient();

  // State kontrol carousel dalil dan testimoni
  const [dalilSlide, setDalilSlide] = useState(0);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Ref koordinat sentuhan (touch swipe) pada perangkat mobile
  const dalilTouchStartX = useRef(0);
  const storyTouchStartX = useRef(0);
  const lightboxTouchStartX = useRef(null);

  // State data artikel dan galeri dari Supabase
  const [latestArticles, setLatestArticles] = useState([]);
  const [loadingArticles, setLoadingArticles] = useState(true);
  const [galleryImages, setGalleryImages] = useState([]);
  const [loadingGallery, setLoadingGallery] = useState(true);

  // State preview langsung di beranda (modal artikel & lightbox foto)
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // Rotasi otomatis slide Cerita Mereka
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === CERITA_MEREKA.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Pengambilan data artikel dan dokumentasi foto terbaru dari Supabase
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [articlesRes, photosRes] = await Promise.all([
          supabase
            .from("articles")
            .select("id, title, category, content, image_url, event_date, created_at")
            .order("event_date", { ascending: false })
            .order("created_at", { ascending: false })
            .limit(3),
          supabase
            .from("album_photos")
            .select("id, image_url")
            .order("created_at", { ascending: false })
            .limit(4),
        ]);

        if (!articlesRes.error && articlesRes.data) {
          setLatestArticles(articlesRes.data);
        }

        if (!photosRes.error && photosRes.data) {
          setGalleryImages(photosRes.data);
        }
      } catch (err) {
        console.error("Gagal memuat data beranda:", err);
      } finally {
        setLoadingArticles(false);
        setLoadingGallery(false);
      }
    };

    fetchHomeData();
  }, []);

  // Kunci scroll body saat modal artikel atau lightbox terbuka + navigasi keyboard
  useEffect(() => {
    const isOpen = Boolean(selectedArticle) || lightboxIndex !== null;
    if (!isOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setSelectedArticle(null);
        setLightboxIndex(null);
      }
      if (lightboxIndex !== null && galleryImages.length > 0) {
        if (e.key === "ArrowLeft") {
          setLightboxIndex((prev) =>
            prev === 0 ? galleryImages.length - 1 : prev - 1
          );
        }
        if (e.key === "ArrowRight") {
          setLightboxIndex((prev) =>
            prev === galleryImages.length - 1 ? 0 : prev + 1
          );
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedArticle, lightboxIndex, galleryImages.length]);

  // Navigasi slide Dalil
  const prevDalil = () =>
    setDalilSlide((prev) => (prev === 0 ? DALIL_SLIDES.length - 1 : prev - 1));
  const nextDalil = () =>
    setDalilSlide((prev) => (prev === DALIL_SLIDES.length - 1 ? 0 : prev + 1));

  // Navigasi slide Cerita Mereka
  const prevStory = () =>
    setCurrentSlide((prev) => (prev === 0 ? CERITA_MEREKA.length - 1 : prev - 1));
  const nextStory = () =>
    setCurrentSlide((prev) => (prev === CERITA_MEREKA.length - 1 ? 0 : prev + 1));

  // Handler gestur swipe mobile untuk carousel Dalil
  const handleDalilTouchStart = (e) => {
    dalilTouchStartX.current = e.touches[0].clientX;
  };
  const handleDalilTouchEnd = (e) => {
    const deltaX = dalilTouchStartX.current - e.changedTouches[0].clientX;
    if (deltaX > 40) nextDalil();
    else if (deltaX < -40) prevDalil();
  };

  // Handler gestur swipe mobile untuk carousel Cerita Mereka
  const handleStoryTouchStart = (e) => {
    storyTouchStartX.current = e.touches[0].clientX;
  };
  const handleStoryTouchEnd = (e) => {
    const deltaX = storyTouchStartX.current - e.changedTouches[0].clientX;
    if (deltaX > 40) nextStory();
    else if (deltaX < -40) prevStory();
  };

  // Navigasi lightbox foto di beranda
  const handlePrevPhoto = (e) => {
    if (e) e.stopPropagation();
    if (galleryImages.length === 0) return;
    setLightboxIndex((prev) =>
      prev === 0 ? galleryImages.length - 1 : prev - 1
    );
  };

  const handleNextPhoto = (e) => {
    if (e) e.stopPropagation();
    if (galleryImages.length === 0) return;
    setLightboxIndex((prev) =>
      prev === galleryImages.length - 1 ? 0 : prev + 1
    );
  };

  const handleLightboxTouchStart = (e) => {
    lightboxTouchStartX.current = e.touches[0].clientX;
  };

  const handleLightboxTouchEnd = (e) => {
    if (lightboxTouchStartX.current === null) return;
    const diff = lightboxTouchStartX.current - e.changedTouches[0].clientX;
    if (diff > 50) handleNextPhoto();
    else if (diff < -50) handlePrevPhoto();
    lightboxTouchStartX.current = null;
  };

  const formatTanggal = (dateStr) => {
    if (!dateStr) return "";
    const normalized = dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`;
    return new Date(normalized).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const activePhoto =
    lightboxIndex !== null && galleryImages[lightboxIndex]
      ? galleryImages[lightboxIndex]
      : null;

  return (
    <>
      {/* 1. HERO HEADER */}
      <header className="relative bg-blue-950 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-blue-900 to-purple-900 opacity-95"></div>
        <div className="absolute inset-0 bg-[url('/banner.jpg')] bg-cover bg-center mix-blend-overlay opacity-40"></div>

        <div className="relative z-10 container mx-auto px-4 md:px-6 py-12 sm:py-18 md:py-28 flex flex-col items-center text-center">
          <span className="text-yellow-400 font-bold tracking-widest uppercase text-[9px] sm:text-[11px] md:text-xs mb-2.5 md:mb-4 bg-blue-900/50 px-3 md:px-4 py-1 rounded-full border border-yellow-400/30">
            Panti Asuhan Sidoarjo • Sejak 2007
          </span>
          <h1 className="text-xl sm:text-3xl md:text-5xl font-extrabold mb-2.5 sm:mb-4 md:mb-5 leading-tight max-w-3xl">
            Yayasan Panti Asuhan Mamba&apos;ul Qur&apos;an Sidoarjo
          </h1>
          <p className="text-xs sm:text-sm md:text-lg text-slate-300 mb-5 sm:mb-7 md:mb-9 max-w-2xl leading-relaxed">
            Membangun harapan dan merawat masa depan anak-anak yatim, piatu, dhuafa, dan terlantar melalui pendidikan, kasih sayang, dan bekal agama yang layak.
          </p>
          <Link
            href="/donasi"
            className="bg-yellow-400 text-blue-950 font-bold text-xs sm:text-sm md:text-base py-2 px-5 sm:py-3 sm:px-7 md:py-3.5 md:px-9 rounded-lg hover:bg-yellow-300 transition-all duration-300 shadow-[0_0_20px_rgba(250,204,21,0.4)] hover:shadow-[0_0_30px_rgba(250,204,21,0.6)] transform hover:-translate-y-1"
          >
            Salurkan Donasi
          </Link>
        </div>
      </header>

      {/* 2. STATISTIK */}
      <section className="bg-white border-b border-slate-200 py-5 sm:py-7 md:py-9">
        <div className="container mx-auto px-3 md:px-6 grid grid-cols-3 items-center divide-x divide-slate-200">
          <div className="text-center px-1">
            <p className="text-xl sm:text-2xl md:text-3xl font-extrabold text-blue-950">40<span className="text-yellow-500">+</span></p>
            <p className="text-slate-500 font-medium mt-0.5 text-[10px] sm:text-xs md:text-sm">Anak Asuh</p>
          </div>
          <div className="text-center px-1">
            <p className="text-xl sm:text-2xl md:text-3xl font-extrabold text-blue-950">2007</p>
            <p className="text-slate-500 font-medium mt-0.5 text-[10px] sm:text-xs md:text-sm">Tahun Berdiri</p>
          </div>
          <div className="text-center px-1">
            <p className="text-xl sm:text-2xl md:text-3xl font-extrabold text-blue-950">300<span className="text-yellow-500">+</span></p>
            <p className="text-slate-500 font-medium mt-0.5 text-[10px] sm:text-xs md:text-sm">Donatur & Relawan</p>
          </div>
        </div>
      </section>

      {/* 3. SEKILAS TENTANG KAMI */}
      <section className="py-10 sm:py-14 md:py-20 px-4 md:px-6">
        <div className="container mx-auto max-w-3xl text-center">
          <h2 className="text-base sm:text-xl md:text-2xl font-bold text-blue-950 mb-2.5 md:mb-3.5">Sekilas Tentang Kami</h2>
          <div className="w-10 md:w-14 h-1 bg-yellow-400 mx-auto rounded mb-4 md:mb-5"></div>
          <p className="text-slate-600 leading-relaxed text-xs sm:text-sm md:text-base mb-5 md:mb-7">
            Yayasan Panti Asuhan Mamba&apos;ul Qur&apos;an Sidoarjo didirikan sejak tahun 2007 dengan niat mulia untuk menjadi rumah bagi anak-anak yatim, piatu, dhuafa, dan terlantar. Kami berkomitmen memberikan pengasuhan, pendidikan formal, serta bimbingan agama untuk mencetak generasi Qur&apos;ani yang mandiri.
          </p>
          <Link
            href="/profil"
            className="inline-block border-2 border-blue-950 text-blue-950 font-bold text-[11px] sm:text-xs md:text-sm py-1.5 px-4 sm:py-2 sm:px-5 md:px-6 rounded-lg hover:bg-blue-950 hover:text-white transition duration-300"
          >
            Baca Profil Lengkap
          </Link>
        </div>
      </section>

      {/* 4. DALIL AL-QUR'AN & HADITS (3 SLIDE + SWIPE) */}
      <section className="py-10 sm:py-12 md:py-16 px-4 md:px-6 bg-white border-t border-slate-200">
        <div className="container mx-auto max-w-4xl">
          <div
            onTouchStart={handleDalilTouchStart}
            onTouchEnd={handleDalilTouchEnd}
            className="relative flex items-center justify-center touch-pan-y select-none"
          >
            <button
              type="button"
              onClick={prevDalil}
              aria-label="Dalil Sebelumnya"
              className="hidden sm:flex z-10 bg-slate-50 hover:bg-blue-950 text-blue-950 hover:text-white p-2 md:p-2.5 rounded-full shadow-sm border border-slate-200 transition flex-shrink-0 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 md:w-5 md:h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>

            <div className="bg-slate-50 border border-slate-200/90 rounded-2xl shadow-sm p-5 sm:p-7 md:p-9 sm:mx-4 md:mx-6 w-full text-center">
              <span className="inline-block bg-blue-950 text-yellow-400 text-[10px] sm:text-xs font-bold px-3 py-1 rounded-full mb-4">
                {DALIL_SLIDES[dalilSlide].type} • {DALIL_SLIDES[dalilSlide].source}
              </span>
              <p
                dir="rtl"
                lang="ar"
                className="text-lg sm:text-2xl md:text-[26px] font-semibold text-blue-950 leading-loose sm:leading-loose mb-4 md:mb-5"
              >
                {DALIL_SLIDES[dalilSlide].arabic}
              </p>
              <p className="text-slate-600 italic text-xs sm:text-sm md:text-base leading-relaxed max-w-2xl mx-auto">
                “{DALIL_SLIDES[dalilSlide].translation}”
              </p>
            </div>

            <button
              type="button"
              onClick={nextDalil}
              aria-label="Dalil Berikutnya"
              className="hidden sm:flex z-10 bg-slate-50 hover:bg-blue-950 text-blue-950 hover:text-white p-2 md:p-2.5 rounded-full shadow-sm border border-slate-200 transition flex-shrink-0 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 md:w-5 md:h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>

          <div className="flex justify-center gap-2 mt-5">
            {DALIL_SLIDES.map((item, idx) => (
              <button
                key={item.source}
                type="button"
                onClick={() => setDalilSlide(idx)}
                aria-label={`Slide Dalil ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  dalilSlide === idx ? "bg-blue-950 w-6 md:w-8" : "bg-blue-950/25 w-2 hover:bg-blue-950/50"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 5. MOMEN KEBERSAMAAN */}
      <section className="py-10 sm:py-14 md:py-20 px-4 md:px-6 bg-white border-y border-slate-200">
        <div className="container mx-auto max-w-6xl">
          <div className="flex justify-between items-end mb-5 md:mb-8 gap-2">
            <div>
              <h2 className="text-base sm:text-xl md:text-2xl font-bold text-blue-950 mb-0.5 md:mb-1.5">Momen Kebersamaan</h2>
              <p className="text-slate-500 text-[11px] sm:text-xs md:text-sm">Potret kecil keceriaan anak-anak kami.</p>
            </div>
            <Link href="/galeri" className="text-blue-900 font-semibold hover:text-yellow-500 hover:underline transition text-[11px] sm:text-xs md:text-sm whitespace-nowrap">
              Lihat Semua &rarr;
            </Link>
          </div>

          {loadingGallery ? (
            <div className="grid grid-cols-4 gap-2 sm:gap-3 md:gap-4 items-start animate-pulse">
              <div className="h-24 sm:h-36 md:h-48 bg-slate-200 rounded-lg md:rounded-xl"></div>
              <div className="h-32 sm:h-48 md:h-64 bg-slate-200 rounded-lg md:rounded-xl"></div>
              <div className="h-24 sm:h-36 md:h-48 bg-slate-200 rounded-lg md:rounded-xl"></div>
              <div className="h-32 sm:h-48 md:h-64 bg-slate-200 rounded-lg md:rounded-xl"></div>
            </div>
          ) : galleryImages.length === 0 ? (
            <div className="bg-slate-50 rounded-xl p-8 border border-slate-200 text-center text-xs sm:text-sm text-slate-500">
              Belum ada foto dokumentasi yang diunggah ke galeri.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4 items-start">
              {galleryImages.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`Buka foto ${index + 1}`}
                  className={`${
                    index % 2 === 1
                      ? "h-32 sm:h-48 md:h-64"
                      : "h-24 sm:h-36 md:h-48"
                  } w-full bg-slate-200 rounded-lg md:rounded-xl bg-cover bg-center block hover:opacity-95 transition cursor-pointer touch-manipulation`}
                  style={{ backgroundImage: `url('${photo.image_url}')` }}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. KABAR TERBARU */}
      <section className="bg-slate-50 py-10 sm:py-14 md:py-20 px-4 md:px-6">
        <div className="container mx-auto max-w-6xl">
          <div className="flex justify-between items-end mb-5 md:mb-8 gap-2">
            <div>
              <h2 className="text-base sm:text-xl md:text-2xl font-bold text-blue-950 mb-0.5 md:mb-1.5">Kabar Terbaru</h2>
              <p className="text-slate-500 text-[11px] sm:text-xs md:text-sm">Ikuti perkembangan dan kegiatan terbaru dari panti asuhan kami.</p>
            </div>
            <Link href="/artikel" className="text-blue-900 font-semibold hover:text-yellow-500 hover:underline transition text-[11px] sm:text-xs md:text-sm whitespace-nowrap">
              Lihat Semua &rarr;
            </Link>
          </div>

          {loadingArticles ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 md:gap-7">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-white rounded-xl overflow-hidden shadow-sm border border-slate-200 animate-pulse">
                  <div className="h-32 sm:h-40 md:h-44 bg-slate-200"></div>
                  <div className="p-4 md:p-5 space-y-2.5">
                    <div className="h-3 w-16 bg-slate-200 rounded"></div>
                    <div className="h-4 w-full bg-slate-200 rounded"></div>
                    <div className="h-3 w-24 bg-slate-200 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : latestArticles.length === 0 ? (
            <div className="bg-white rounded-xl p-8 border border-slate-200 text-center text-xs sm:text-sm text-slate-500">
              Belum ada kabar terbaru yang dipublikasikan.
            </div>
          ) : (
            <div className="grid grid-flow-col auto-cols-[70%] sm:auto-cols-[45%] md:grid-flow-row md:grid-cols-3 gap-3.5 md:gap-7 overflow-x-auto pb-2 md:pb-0 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {latestArticles.map((article) => (
                <div
                  key={article.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedArticle(article)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedArticle(article);
                    }
                  }}
                  className="snap-start bg-white rounded-xl overflow-hidden shadow-sm border border-slate-200 hover:shadow-md transition group cursor-pointer block text-left touch-manipulation"
                >
                  <div
                    className="h-32 sm:h-40 md:h-44 bg-slate-300 bg-cover bg-center group-hover:scale-105 transition duration-500"
                    style={{ backgroundImage: `url('${article.image_url}')` }}
                  ></div>
                  <div className="p-3.5 sm:p-4 md:p-5">
                    <span className="text-[9px] md:text-[11px] font-bold text-yellow-600 uppercase tracking-wider mb-1 md:mb-1.5 block">
                      {article.category || "Kegiatan"}
                    </span>
                    <h3 className="text-xs sm:text-sm md:text-base font-bold text-blue-950 mb-1.5 leading-snug line-clamp-2">
                      {article.title}
                    </h3>
                    <span className="text-[11px] md:text-xs font-semibold text-slate-400">
                      {formatTanggal(article.event_date || article.created_at)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. CERITA MEREKA (CAROUSEL + SWIPE) */}
      <section className="bg-gradient-to-br from-blue-950 via-blue-900 to-purple-950 py-12 sm:py-16 md:py-22 px-4 md:px-6 relative overflow-hidden">
        <div className="container mx-auto max-w-4xl relative z-10">
          <div className="text-center mb-8 md:mb-10">
            <h2 className="text-lg sm:text-2xl md:text-3xl font-extrabold text-white mb-2.5 md:mb-3.5">Cerita Mereka</h2>
            <div className="w-10 md:w-14 h-1 bg-yellow-400 mx-auto rounded"></div>
          </div>

          <div
            onTouchStart={handleStoryTouchStart}
            onTouchEnd={handleStoryTouchEnd}
            className="relative flex items-center justify-center touch-pan-y select-none"
          >
            <button
              type="button"
              onClick={prevStory}
              aria-label="Testimoni Sebelumnya"
              className="hidden sm:flex absolute left-0 md:left-2 z-20 bg-white/10 hover:bg-yellow-400 hover:text-blue-950 text-white p-1.5 md:p-2.5 rounded-full backdrop-blur-md transition-all border border-white/20 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 md:w-5 md:h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>

            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-5 sm:p-7 md:p-10 rounded-2xl md:rounded-3xl shadow-2xl max-w-2xl w-full sm:mx-11 md:mx-14 text-center relative">
              <div className="absolute -top-4 md:-top-5 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-blue-950 w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-full text-lg md:text-2xl font-serif font-bold shadow-lg">"</div>
              <div className="transition-opacity duration-500 ease-in-out">
                <blockquote className="text-xs sm:text-sm md:text-lg text-white font-light italic leading-relaxed mb-4 md:mb-6 mt-2 md:mt-3">
                  "{CERITA_MEREKA[currentSlide].text}"
                </blockquote>
                <div className="flex items-center justify-center gap-2.5 md:gap-3.5">
                  <div className="w-9 h-9 md:w-12 md:h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xs md:text-base shadow-inner border-2 border-white/30">
                    {CERITA_MEREKA[currentSlide].initial}
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-yellow-400 text-xs sm:text-sm md:text-base">{CERITA_MEREKA[currentSlide].name}</p>
                    <p className="text-[10px] md:text-xs text-slate-300">{CERITA_MEREKA[currentSlide].role}</p>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={nextStory}
              aria-label="Testimoni Berikutnya"
              className="hidden sm:flex absolute right-0 md:right-2 z-20 bg-white/10 hover:bg-yellow-400 hover:text-blue-950 text-white p-1.5 md:p-2.5 rounded-full backdrop-blur-md transition-all border border-white/20 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 md:w-5 md:h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>

          <div className="flex justify-center gap-1.5 md:gap-2 mt-5 md:mt-7">
            {CERITA_MEREKA.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setCurrentSlide(index)}
                aria-label={`Slide ${index + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  currentSlide === index ? "bg-yellow-400 w-5 md:w-7" : "bg-white/30 w-1.5 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 8. PROGRAM KAMI */}
      <section className="py-10 sm:py-14 md:py-20 px-4 md:px-6 bg-white border-b border-slate-200">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-6 md:mb-12">
            <h2 className="text-base sm:text-xl md:text-2xl font-bold text-blue-950 mb-2.5 md:mb-3.5">Program Kami</h2>
            <div className="w-10 md:w-14 h-1 bg-yellow-400 mx-auto rounded mb-3 md:mb-5"></div>
            <p className="text-slate-500 max-w-xl mx-auto text-[11px] sm:text-xs md:text-sm">
              Tiga pilar utama yang kami jalankan untuk memastikan tumbuh kembang anak yang optimal.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 md:gap-7">
            <div className="bg-slate-50 p-4 sm:p-5 md:p-7 rounded-2xl border border-slate-100 cursor-default flex items-start gap-3.5 md:block md:text-center">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-yellow-100 text-yellow-600 rounded-xl flex items-center justify-center flex-shrink-0 md:mx-auto md:mb-5 text-lg md:text-xl font-bold">
                📚
              </div>
              <div className="text-left md:text-center">
                <h3 className="text-sm sm:text-base md:text-lg font-bold text-blue-950 mb-1 md:mb-2.5">
                  Pendidikan & Keagamaan
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                  Memastikan setiap anak memperoleh hak belajar di sekolah formal serta pendampingan ilmu agama dan budi pekerti yang baik.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 sm:p-5 md:p-7 rounded-2xl border border-slate-100 cursor-default flex items-start gap-3.5 md:block md:text-center">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-yellow-100 text-yellow-600 rounded-xl flex items-center justify-center flex-shrink-0 md:mx-auto md:mb-5 text-lg md:text-xl font-bold">
                🏠
              </div>
              <div className="text-left md:text-center">
                <h3 className="text-sm sm:text-base md:text-lg font-bold text-blue-950 mb-1 md:mb-2.5">
                  Asrama & Kasih Sayang
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                  Menyediakan tempat tinggal yang layak dan aman bagi anak yatim, piatu, dhuafa, dan terlantar dengan pengasuhan penuh kasih layaknya keluarga sendiri.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 sm:p-5 md:p-7 rounded-2xl border border-slate-100 cursor-default flex items-start gap-3.5 md:block md:text-center">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-yellow-100 text-yellow-600 rounded-xl flex items-center justify-center flex-shrink-0 md:mx-auto md:mb-5 text-lg md:text-xl font-bold">
                🩺
              </div>
              <div className="text-left md:text-center">
                <h3 className="text-sm sm:text-base md:text-lg font-bold text-blue-950 mb-1 md:mb-2.5">
                  Kesehatan & Gizi
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                  Pemantauan kesehatan rutin dan penyediaan makanan bergizi untuk mendukung pertumbuhan fisik anak.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIGHTBOX FOTO MOMEN KEBERSAMAAN DI BERANDA */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 md:p-8 select-none"
          onClick={() => setLightboxIndex(null)}
          onTouchStart={handleLightboxTouchStart}
          onTouchEnd={handleLightboxTouchEnd}
        >
          <div
            className="w-full max-w-5xl mx-auto flex items-center justify-between gap-4 z-[110]"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-slate-300 text-xs sm:text-sm font-medium">
              Foto {lightboxIndex + 1} dari {galleryImages.length}
            </p>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Tutup Foto"
              className="p-2 sm:p-2.5 rounded-full bg-white/10 hover:bg-yellow-400 text-white hover:text-blue-950 border border-white/15 transition flex-shrink-0 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor" className="w-5 h-5 sm:w-6 sm:h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="relative flex-grow w-full max-w-6xl mx-auto flex items-center justify-center my-3 sm:my-4 min-h-0">
            <button
              type="button"
              onClick={handlePrevPhoto}
              aria-label="Foto Sebelumnya"
              className="hidden md:flex items-center justify-center mr-5 p-3 rounded-full bg-white/10 hover:bg-yellow-400 text-white hover:text-blue-950 border border-white/15 transition flex-shrink-0 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>

            <div
              className="relative flex items-center justify-center w-full h-full max-h-[70vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                key={activePhoto.id}
                src={activePhoto.image_url}
                alt={`Momen Kebersamaan Panti Asuhan Mamba'ul Qur'an Sidoarjo ${lightboxIndex + 1}`}
                className="max-h-[70vh] max-w-full w-auto object-contain rounded-xl shadow-2xl"
              />
            </div>

            <button
              type="button"
              onClick={handleNextPhoto}
              aria-label="Foto Berikutnya"
              className="hidden md:flex items-center justify-center ml-5 p-3 rounded-full bg-white/10 hover:bg-yellow-400 text-white hover:text-blue-950 border border-white/15 transition flex-shrink-0 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>

          <div
            className="w-full max-w-3xl mx-auto flex items-center justify-center gap-6 z-[110]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handlePrevPhoto}
              aria-label="Foto Sebelumnya"
              className="md:hidden p-2.5 rounded-full bg-white/10 active:bg-yellow-400 text-white active:text-blue-950 border border-white/15 transition flex-shrink-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>

            <button
              type="button"
              onClick={handleNextPhoto}
              aria-label="Foto Berikutnya"
              className="md:hidden p-2.5 rounded-full bg-white/10 active:bg-yellow-400 text-white active:text-blue-950 border border-white/15 transition flex-shrink-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* MODAL BACA ARTIKEL LANGSUNG DI BERANDA */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {selectedArticle.image_url && (
              <div
                className="h-48 sm:h-64 w-full bg-cover bg-center"
                style={{ backgroundImage: `url('${selectedArticle.image_url}')` }}
              />
            )}

            <div className="p-5 sm:p-7 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="px-2.5 py-1 rounded-md text-[10px] sm:text-xs font-bold bg-yellow-100 text-yellow-800 uppercase">
                  {selectedArticle.category || "Kegiatan"}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {formatTanggal(selectedArticle.event_date || selectedArticle.created_at)}
                </span>
              </div>

              <h3 className="text-lg sm:text-2xl font-extrabold text-blue-950 leading-snug">
                {selectedArticle.title}
              </h3>

              <div className="text-xs sm:text-sm md:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {selectedArticle.content || "Konten artikel belum tersedia."}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  className="px-4 py-2 rounded-xl bg-blue-950 hover:bg-purple-900 text-white text-xs sm:text-sm font-bold transition cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}