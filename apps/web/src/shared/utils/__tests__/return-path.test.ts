import { describe, expect, it } from 'vitest';
import { toReturnPath } from '../return-path';

describe('toReturnPath', () => {
  it('keeps a path of this site with its query', () => {
    expect(toReturnPath('/dashboard?status=pending&page=2')).toBe(
      '/dashboard?status=pending&page=2',
    );
  });

  it.each([
    undefined,
    '',
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    '/\t/evil.example',
    'javascript:alert(1)',
    '/login?next=/login',
  ])('refuses %j', (next) => {
    expect(toReturnPath(next)).toBe('/dashboard');
  });
});
