export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;
  if (url.includes('placeholder.supabase.co') || key === 'placeholder-key') return false;
  return true;
}

/**
 * Ensures redirect paths stay on the same origin (blocks protocol-relative `//evil.com`
 * and absolute external URLs).
 */
export function getSafeRedirectPath(raw: string | null | undefined, fallback = '/home'): string {
  if (!raw || typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return fallback;
  }
  return trimmed;
}
