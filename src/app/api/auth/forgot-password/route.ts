import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { createSupabaseAuthClient } from '@/lib/supabase-auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Find user by email (case insensitive)
    const user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    // Always return success to prevent email enumeration
    if (!user) {
      return NextResponse.json({
        message: "If an account with that email exists, we've sent a reset link.",
      });
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;
    const { error } = await createSupabaseAuthClient().auth.resetPasswordForEmail(
      user.email,
      { redirectTo: `${baseUrl.replace(/\/$/, '')}/reset-password` },
    );

    if (error) {
      console.error('Supabase password recovery failed:', error.message);
      return NextResponse.json({ error: 'Could not send a reset link right now. Please try again later.' }, { status: 503 });
    }

    return NextResponse.json({
      message: "If an account with that email exists, we've sent a reset link.",
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
