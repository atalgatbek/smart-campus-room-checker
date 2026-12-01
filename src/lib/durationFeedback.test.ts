import { describe, expect, it } from 'vitest';
import { checkRequest } from '@/lib/checkRequest';
import { INITIAL_BOOKINGS, NOW } from '@/lib/fixtures';

// Issue #2: regression tests for the duration message from Issue #1.
const check = (start: string, duration: string, blocked = false) =>
  checkRequest(start, duration, NOW, blocked, INITIAL_BOOKINGS);

describe('duration feedback (Issue #1, Issue #2)', () => {
  it('121 minutes at 13:00 gets the duration message with the entered value', () => {
    expect(check('13:00', '121')).toEqual({
      status: 'invalid',
      reason: 'Maximum duration is 120 minutes. You entered 121 minutes.',
      reasonCode: 'TOO_LONG',
    });
  });

  it('121 minutes at 23:00 gets the same duration message, not the end-of-day message', () => {
    expect(check('23:00', '121')).toEqual({
      status: 'invalid',
      reason: 'Maximum duration is 120 minutes. You entered 121 minutes.',
      reasonCode: 'TOO_LONG',
    });
  });

  it('a huge duration does not print an unreadable number', () => {
    expect(check('13:00', '999999999999999999999').reason).toBe(
      'Maximum duration is 120 minutes. You entered more than 120 minutes.'
    );
  });

  it('boundaries: 120 is still allowed and 0 is still rejected', () => {
    expect(check('12:00', '120').reasonCode).toBe('AVAILABLE');
    expect(check('13:00', '0')).toEqual({
      status: 'invalid',
      reason: 'Duration must be greater than 0 minutes.',
      reasonCode: 'INVALID_DURATION',
    });
  });

  it('booking decisions do not change: overlap, blocked room, adjacent slot', () => {
    expect(check('10:30', '60').reasonCode).toBe('OVERLAP');
    expect(check('13:00', '60', true).reasonCode).toBe('BLOCKED');
    expect(check('11:00', '60').reasonCode).toBe('AVAILABLE');
  });

  it('existing bookings remain unchanged after the checks', () => {
    for (const d of ['0', '120', '121', '999999999999999999999']) check('13:00', d);
    expect(INITIAL_BOOKINGS).toEqual([{ start: 600, end: 660 }]);
  });
});
