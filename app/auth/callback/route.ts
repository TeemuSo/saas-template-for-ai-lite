import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { config } from '@/lib/config';
import { safeRedirectPath } from '@/lib/utils';

/**
 * Landing point for Google sign-in and for emailed confirmation and password
 * reset links. Exchanges the one-time code for a session, then continues to
 * the path in ?next=.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = getPublicOrigin(request);
  const code = searchParams.get('code');
  const failure = NextResponse.redirect(`${origin}${config.auth.paths.signIn}?error=auth`);

  if (!code) {
    console.error('Auth callback without a code:', searchParams.get('error_description') ?? 'no details');
    return failure;
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      console.error('Auth code exchange failed:', error.message);
      return failure;
    }

    // Not fatal: the DAL creates a missing profile on the next request
    const { error: profileError } = await supabase.rpc('create_user_profile');
    if (profileError) {
      console.error('Creating the user profile failed:', profileError.message);
    }
  } catch (error) {
    console.error('Unexpected error during auth callback:', error);
    return failure;
  }

  const next = safeRedirectPath(searchParams.get('next'), config.auth.paths.afterSignIn);
  return NextResponse.redirect(`${origin}${next}`);
}

/** The origin the visitor sees, which differs from request.url behind a proxy. */
function getPublicOrigin(request: Request): string {
  const url = new URL(request.url);
  const host = request.headers.get('x-forwarded-host') ?? url.host;
  const protocol = request.headers.get('x-forwarded-proto')?.split(',')[0] ?? url.protocol.replace(':', '');
  return `${protocol}://${host}`;
}
