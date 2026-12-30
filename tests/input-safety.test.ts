import { describe, expect, it } from 'vitest';
import { passwordSchema } from '@/lib/auth/validation';
import { safeRedirectPath } from '@/lib/utils';

describe('safeRedirectPath', () => {
  it.each([
    ['app', '/app'],
    ['/reset-password', '/reset-password'],
    ['/app?tab=1#top', '/app?tab=1#top'],
  ])('keeps the internal path %s', (input, expected) => {
    expect(safeRedirectPath(input)).toBe(expected);
  });

  it.each(['//evil.com', '/\\evil.com', '/\t/evil.com', '', null])('falls back for %j', (input) => {
    expect(safeRedirectPath(input)).toBe('/app');
  });

  it('never leaves the site for absolute URLs', () => {
    expect(safeRedirectPath('https://evil.com')).toMatch(/^\/(?!\/)/);
  });
});

describe('passwordSchema', () => {
  it.each(['Str0ng!pass', 'With-dash1'])('accepts %s', (password) => {
    expect(passwordSchema.safeParse(password).success).toBe(true);
  });

  it.each(['Sh0rt!', 'nouppercase1!', 'NOLOWERCASE1!', 'NoNumber!', 'NoSpecial1'])('rejects %s', (password) => {
    expect(passwordSchema.safeParse(password).success).toBe(false);
  });
});
