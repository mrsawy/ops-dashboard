import { describe, expect, it } from 'vitest';
import { toCsvCell } from '@/requests/application/services/export-requests.service';

describe('toCsvCell', () => {
  it('quotes values', () => {
    expect(toCsvCell('Say "hi", Ada')).toBe('"Say ""hi"", Ada"');
  });

  it.each(['=1+1', '+1', '-1', '@SUM(A1)'])('stops %s from running as a formula', (value) => {
    expect(toCsvCell(value)).toBe(`"'${value}"`);
  });
});
