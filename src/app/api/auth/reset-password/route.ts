import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAuthClient } from '@/lib/supabase-auth';

function validatePasswordStrength(password: string): string | null {
  if (password.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Z]/.test(password)) return 'Password must include at least one uppercase letter';
  if (!/[a-z]/.test(password)) return 'Password must include at least one lowercase letter';
  if (!/\d/.test(password)) return 'Password must include at least one number';
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(password)) return 'Password must include at least one special character';
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const { accessToken, refreshToken, password } = await req.json();
    if (!accessToken || !refreshToken || !password) {
      return NextResponse.json({ error: 'A valid reset link and new password are required' }, { status: 400 });
    }

    const passwordError = validatePasswordStrength(String(password));
    if (passwordError) return NextResponse.json({ error: passwordError }, { status: 400 });

    const supabase = createSupabaseAuthClient();
    const { error: sessionError } = await supabase.auth.setSession({
      access_token: String(accessToken),
      refresh_token: String(refreshToken),
    });
    if (sessionError) {
      return NextResponse.json({ error: 'This reset link is invalid or expired. Request a new one.' }, { status: 400 });
    }

    const { error } = await supabase.auth.updateUser({ password: String(password) });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ message: 'Password reset successful' });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ error: 'Password reset is unavailable. Check Supabase Auth configuration and try again.' }, { status: 503 });
  }
}
