import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';

const ADMIN_PATH = '/admin-8k4m9x2p';
const LOGIN_PATH = '/login-3v7n5r8q';

export async function middleware(request) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Gunakan getSession() di middleware agar tidak melakukan HTTP round-trip ke server Supabase
  // setiap kali klik menu navigasi (validasi getUser() tetap berjalan di API & RLS database)
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const pathname = request.nextUrl.pathname;

  // Jika mengakses rute admin tanpa sesi login -> redirect ke halaman login
  if (pathname.startsWith(ADMIN_PATH) && !session) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = LOGIN_PATH;
    return NextResponse.redirect(loginUrl);
  }

  // Jika sudah login tapi membuka halaman login -> langsung arahkan ke dashboard admin
  if (pathname === LOGIN_PATH && session) {
    const adminUrl = request.nextUrl.clone();
    adminUrl.pathname = ADMIN_PATH;
    return NextResponse.redirect(adminUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: ['/admin-8k4m9x2p/:path*', '/login-3v7n5r8q'],
};