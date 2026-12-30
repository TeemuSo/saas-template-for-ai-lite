import { z } from 'zod';
import { config } from '@/lib/config';

const rules = config.auth;

export const emailSchema = z.string().email('Please enter a valid email address');

export const passwordSchema = z
  .string()
  .min(rules.passwordMinLength, `Password must be at least ${rules.passwordMinLength} characters`)
  .refine(
    (password) =>
      (!rules.passwordRequireUppercase || /[A-Z]/.test(password)) &&
      (!rules.passwordRequireLowercase || /[a-z]/.test(password)) &&
      (!rules.passwordRequireNumbers || /[0-9]/.test(password)) &&
      (!rules.passwordRequireSpecialChars || /[^A-Za-z0-9\s]/.test(password)),
    'Password must contain an uppercase letter, a lowercase letter, a number, and a special character'
  );

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const signUpSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});
