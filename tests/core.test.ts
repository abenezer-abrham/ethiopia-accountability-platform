import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  getEthiopiaDateString,
  getEthiopiaDateOffset,
  isDateExpiredEAT,
  formatEthiopiaDisplayDate,
} from '../src/lib/ethiopia-time.ts';
import { checkRateLimit } from '../src/lib/rate-limit.ts';
import { getSafeRedirectPath } from '../src/lib/supabase/config.ts';

describe('Ethiopian Time (Africa/Addis_Ababa)', () => {
  it('converts UTC late night to next calendar day in EAT (UTC+3)', () => {
    const utcLateNight = new Date('2026-12-24T22:30:00Z');
    assert.equal(getEthiopiaDateString(utcLateNight), '2026-12-25');
  });

  it('computes offsets cleanly in EAT', () => {
    const ref = new Date('2026-12-24T12:00:00Z');
    assert.equal(getEthiopiaDateOffset(-1, ref), '2026-12-23');
    assert.equal(getEthiopiaDateOffset(10, ref), '2027-01-03');
  });

  it('flags expired dates correctly in EAT', () => {
    const ref = new Date('2026-12-24T12:00:00Z');
    assert.equal(isDateExpiredEAT('2026-09-30', ref), true);
    assert.equal(isDateExpiredEAT('2026-12-24', ref), false);
    assert.equal(isDateExpiredEAT('2027-01-15', ref), false);
  });

  it('formats display date with EAT label', () => {
    const formatted = formatEthiopiaDisplayDate(new Date('2026-12-24T12:00:00Z'));
    assert.match(formatted, /Dec 24 \(EAT\)$/);
  });
});

describe('Redirect Safety', () => {
  it('allows relative same-origin paths', () => {
    assert.equal(getSafeRedirectPath('/home'), '/home');
    assert.equal(getSafeRedirectPath('/launches?tab=all'), '/launches?tab=all');
  });

  it('blocks external and protocol-relative open redirects', () => {
    assert.equal(getSafeRedirectPath('https://evil.com'), '/home');
    assert.equal(getSafeRedirectPath('//evil.com'), '/home');
    assert.equal(getSafeRedirectPath('/\\evil.com'), '/home');
    assert.equal(getSafeRedirectPath(''), '/home');
  });
});

describe('Rate Limiter', () => {
  it('enforces sliding window limits and resets after expiry', () => {
    const key = `test-bucket-${Date.now()}`;
    const t0 = 1_000_000;
    assert.equal(checkRateLimit(key, 2, 1000, t0).allowed, true);
    assert.equal(checkRateLimit(key, 2, 1000, t0 + 100).allowed, true);
    const blocked = checkRateLimit(key, 2, 1000, t0 + 200);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds >= 1);
    assert.equal(checkRateLimit(key, 2, 1000, t0 + 1200).allowed, true);
  });
});
