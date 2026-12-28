import { NextResponse } from 'next/server';
import cloudinary from '@/lib/cloudinary';
import { createServerSupabase, createAdminSupabase } from '@/lib/supabaseServer';

export async function GET(request) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (user.app_metadata?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'id wajib diisi' }, { status: 400 });
    }

    const admin = createAdminSupabase();
    const { data: donation, error } = await admin
      .from('donations')
      .select('proof_public_id')
      .eq('id', id)
      .maybeSingle();

    if (error || !donation?.proof_public_id) {
      return NextResponse.json({ error: 'Bukti transfer tidak ditemukan' }, { status: 404 });
    }

    const signedUrl = cloudinary.url(donation.proof_public_id, {
      type: 'private',
      resource_type: 'image',
      sign_url: true,
      secure: true,
      expires_at: Math.floor(Date.now() / 1000) + 300,
    });

    return NextResponse.json({ url: signedUrl });
  } catch (error) {
    console.error('Signed proof error:', error);
    return NextResponse.json({ error: 'Gagal membuat tautan bukti transfer' }, { status: 500 });
  }
}