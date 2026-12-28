import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';

const ADMIN_PATH = '/admin-8k4m9x2p';
const LOGIN_PATH = '/login-3v7n5r8q';

export async function middleware(request) {
  let supabaseResponse = NextResponse.next({ request });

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
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Verifikasi sesi ke Auth server (bukan sekadar membaca cookie)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isAdminArea = pathname.startsWith(ADMIN_PATH);
  const isLoginPage = pathname === LOGIN_PATH;

  // Rute admin: wajib login DAN role admin
  if (isAdminArea) {
    if (!user) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = LOGIN_PATH;
      return NextResponse.redirect(loginUrl);
    }
    if (user.app_metadata?.role !== 'admin') {
      const homeUrl = request.nextUrl.clone();
      homeUrl.pathname = '/';
      return NextResponse.redirect(homeUrl);
    }
  }

  // Sudah login sebagai admin & buka halaman login → arahkan ke dashboard
  if (isLoginPage && user && user.app_metadata?.role === 'admin') {
    const adminUrl = request.nextUrl.clone();
    adminUrl.pathname = ADMIN_PATH;
    return NextResponse.redirect(adminUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: ['/admin-8k4m9x2p/:path*', '/login-3v7n5r8q'],
};