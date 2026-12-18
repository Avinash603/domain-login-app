export const ALLOWED_DOMAIN = (process.env.EXPO_PUBLIC_ALLOWED_DOMAIN ?? 'hbplus.fit').toLowerCase();

export const RESTRICTED_MESSAGE =
  'Access restricted. Please login using your official domain email.';

// Exact match, so "x@hbplus.fit.evil.com" and "x@nothbplus.fit" are rejected.
export function isAllowedEmail(email?: string | null) {
  const parts = email?.toLowerCase().split('@');
  return parts?.length === 2 && parts[1] === ALLOWED_DOMAIN;
}
