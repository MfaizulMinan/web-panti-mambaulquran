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
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "Yayasan Panti Asuhan Mamba'ul Qur'an Sidoarjo",
    description:
      "Membangun harapan dan merawat masa depan anak-anak yatim, piatu, dhuafa, dan terlantar di Sidoarjo.",
    url: "https://www.pantiasuhan-mambaulquran.or.id",
    siteName: "Yayasan Panti Asuhan Mamba'ul Qur'an",
    images: [
      {
        url: "/logo.png",
        width: 800,
        height: 600,
        alt: "Logo Yayasan Panti Asuhan Mamba'ul Qur'an",
      },
    ],
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-full flex flex-col">
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}