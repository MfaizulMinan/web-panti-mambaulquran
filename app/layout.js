import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import PwaRegister from "@/components/PwaRegister";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL("https://www.pantiasuhan-mambaulquran.or.id"),
  title: {
    default: "Yayasan Panti Asuhan Mamba'ul Qur'an Sidoarjo",
    template: "%s | Yayasan Panti Asuhan Mamba'ul Qur'an",
  },
  description:
    "Website resmi Yayasan Panti Asuhan Mamba'ul Qur'an Sidoarjo. Membangun harapan dan merawat masa depan anak-anak yatim, piatu, dhuafa, dan terlantar.",
  keywords: [
    "Panti Asuhan Mamba'ul Qur'an",
    "Yayasan Panti Asuhan Mamba'ul Qur'an",
    "Panti Asuhan Sidoarjo",
    "Donasi Panti Asuhan Sidoarjo",
  ],
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/icon-192.png",
    apple: "/icon-192.png",
  },
  openGraph: {
    title: "Yayasan Panti Asuhan Mamba'ul Qur'an Sidoarjo",
    description:
      "Membangun harapan dan merawat masa depan anak-anak yatim, piatu, dhuafa, dan terlantar di Sidoarjo.",
    url: "https://www.pantiasuhan-mambaulquran.or.id",
    siteName: "Yayasan Panti Asuhan Mamba'ul Qur'an",
    images: [
      {
        url: "/banner.jpg",
        width: 1200,
        height: 630,
        alt: "Yayasan Panti Asuhan Mamba'ul Qur'an Sidoarjo",
      },
    ],
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: "Yayasan Panti Asuhan Mamba'ul Qur'an",
    alternateName: "Panti Asuhan Mamba'ul Qur'an Sidoarjo",
    url: "https://www.pantiasuhan-mambaulquran.or.id",
    logo: "https://www.pantiasuhan-mambaulquran.or.id/icon-192.png",
    foundingDate: "2007",
    description:
      "Yayasan Panti Asuhan Mamba'ul Qur'an Sidoarjo merawat dan mendidik anak-anak yatim, piatu, dhuafa, dan terlantar sejak 2007.",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Taman Pinang Indah B7 No. 18",
      addressLocality: "Sidoarjo",
      addressRegion: "Jawa Timur",
      postalCode: "61213",
      addressCountry: "ID",
    },
  };

  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}