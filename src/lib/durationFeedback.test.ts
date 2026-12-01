import { describe, expect, it } from 'vitest';
import { checkRequest } from '@/lib/checkRequest';
import { INITIAL_BOOKINGS, NOW } from '@/lib/fixtures';

// Issue #2: regression tests for the duration message from Issue #1.
const check = (start: string, duration: string, blocked = false) =>
  checkRequest(start, duration, NOW, blocked, INITIAL_BOOKINGS);

const tooLong = (entered: string) => ({
  status: 'invalid',
  reason: `Maximum duration is 120 minutes. You entered ${entered}.`,
  reasonCode: 'TOO_LONG',
});

const available = {
  status: 'valid',
  available: true,
  reason: 'This time slot is available.',
  reasonCode: 'AVAILABLE',
};

describe('duration feedback (Issue #1, Issue #2)', () => {
  it('121 minutes at 13:00 gets the duration message with the entered value', () => {
    expect(check('13:00', '121')).toEqual(tooLong('121 minutes'));
  });

  it('121 minutes at 23:00 gets the same duration message, not the end-of-day message', () => {
    expect(check('23:00', '121')).toEqual(tooLong('121 minutes'));
  });

  it('121 minutes in the past gets the duration message first (chosen precedence, decision unchanged)', () => {
    expect(check('08:00', '121')).toEqual(tooLong('121 minutes'));
  });

  it('a huge duration does not print an unreadable number', () => {
    expect(check('13:00', '999999999999999999999')).toEqual(tooLong('more than 120 minutes'));
  });

  it('boundaries: 120 is still allowed, also when it ends exactly at 24:00, and 0 is still rejected', () => {
    expect(check('12:00', '120')).toEqual(available);
    expect(check('22:00', '120')).toEqual(available);
    expect(check('13:00', '0')).toEqual({
      status: 'invalid',
      reason: 'Duration must be greater than 0 minutes.',
      reasonCode: 'INVALID_DURATION',
    });
  });

  it('booking decisions do not change: overlap, blocked room, adjacent slot', () => {
    expect(check('10:30', '60')).toEqual({
      status: 'valid',
      available: false,
      reason: 'Overlaps with existing booking 10:00–11:00.',
      reasonCode: 'OVERLAP',
    });
    expect(check('13:00', '60', true)).toEqual({
      status: 'valid',
      available: false,
      reason: 'Room is currently blocked and cannot be booked.',
      reasonCode: 'BLOCKED',
    });
    expect(check('11:00', '60')).toEqual(available);
  });

  it('existing bookings remain unchanged after the checks', () => {
    for (const d of ['0', '120', '121', '999999999999999999999']) check('13:00', d);
    expect(Object.isFrozen(INITIAL_BOOKINGS)).toBe(true);
    expect(INITIAL_BOOKINGS).toEqual([{ start: 600, end: 660 }]);
  });
});
