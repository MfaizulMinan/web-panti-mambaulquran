"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setIsLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg("Kredensial tidak valid. Periksa kembali email dan password Anda.");
        setIsLoading(false);
        return;
      }

      router.push("admin-8k4m9x2p");
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan. Silakan coba lagi.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-indigo-950 to-purple-950 flex flex-col justify-center items-center px-4 py-10 font-sans">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border-t-4 border-yellow-400 p-6 sm:p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="p-2 rounded-2xl bg-purple-50 border border-purple-100 mb-3">
            <img
              src="/logo.png"
              alt="Logo Panti Asuhan Mamba'ul Qur'an"
              className="w-12 h-12 object-contain"
            />
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-700 mb-2">
            Portal Pengurus Yayasan
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-blue-950">
            Login Admin
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Panti Asuhan Mamba'ul Qur'an Sidoarjo
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-blue-950 mb-1.5">
              Email Admin
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@pantiasuhan-mambaulquran.or.id"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-blue-950 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-950 to-purple-800 hover:from-blue-900 hover:to-purple-700 text-white font-bold text-sm shadow-sm transition disabled:opacity-60 cursor-pointer"
          >
            {isLoading ? "Memverifikasi..." : "Masuk ke Dashboard"}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 text-center">
          <Link
            href="/"
            className="text-xs sm:text-sm text-purple-700 hover:text-blue-950 font-semibold transition"
          >
            &larr; Kembali ke Beranda Website
          </Link>
        </div>
      </div>
    </div>
  );
}