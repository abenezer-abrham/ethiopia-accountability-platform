/**
 * Ethiopian Standard Time helpers (EAT = Africa/Addis_Ababa, UTC+3).
 * Ensures streaks, challenge windows, and headings use the same timezone.
 */
export const ETHIOPIA_TIMEZONE = 'Africa/Addis_Ababa';

/**
 * Returns YYYY-MM-DD in Ethiopian Time (Africa/Addis_Ababa).
 */
export function getEthiopiaDateString(input: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: ETHIOPIA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(input);
}

/**
 * Returns YYYY-MM-DD offset by N days from a reference date in Ethiopian Time.
 */
export function getEthiopiaDateOffset(days: number, from: Date = new Date()): string {
  const shifted = new Date(from.getTime() + days * 86_400_000);
  return getEthiopiaDateString(shifted);
}

/**
 * Formats a human-readable date label in Ethiopian Time (e.g. "Thursday, Dec 24 (EAT)").
 */
export function formatEthiopiaDisplayDate(input: Date = new Date()): string {
  const formatted = new Intl.DateTimeFormat('en-US', {
    timeZone: ETHIOPIA_TIMEZONE,
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(input);
  return `${formatted} (EAT)`;
}

/**
 * Checks whether a YYYY-MM-DD challenge end date has already passed in Ethiopian Time.
 */
export function isDateExpiredEAT(endDateYmd: string, now: Date = new Date()): boolean {
  return endDateYmd < getEthiopiaDateString(now);
}
