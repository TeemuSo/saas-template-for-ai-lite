import { verifySession } from '@/lib/auth/dal';
import { config } from '@/lib/config';
import { PasswordForm } from '../password-form';

export const dynamic = 'force-dynamic';

// The emailed link signs the user in through /auth/callback before landing here.
export default async function ResetPasswordPage() {
  await verifySession(config.auth.paths.forgotPassword);

  return <PasswordForm mode="reset" />;
}
