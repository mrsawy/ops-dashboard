import { describe, expect, it } from 'vitest';
import { parseEnv } from '@/config/env.schema';

describe('parseEnv', () => {
  it('refuses a missing or short JWT secret', () => {
    expect(() => parseEnv({})).toThrow(/JWT_SECRET is required/);
    expect(() => parseEnv({ JWT_SECRET: '' })).toThrow(/at least 32/);
  });

  it('keeps cookies secure and test controls closed unless told otherwise', () => {
    const env = parseEnv({ JWT_SECRET: 'x'.repeat(32) });
    expect(env.COOKIE_SECURE).toBe(true);
    expect(env.ENABLE_TEST_CONTROLS).toBe(false);
  });
});
