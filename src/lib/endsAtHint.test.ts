import { describe, expect, it } from 'vitest';
import { checkRequest, endTimeOf } from '@/lib/checkRequest';
import { INITIAL_BOOKINGS, NOW } from '@/lib/fixtures';

// Issue #5: the "Ends at" hint must not show an end time for a slot that cannot be booked.
describe('Issue #5: end-time hint and the 120-minute maximum', () => {
  it('has no end time when the duration is over 120 minutes (AC-5.1)', () => {
    expect(endTimeOf('13:00', '121')).toBe('');
    expect(endTimeOf('08:00', '121')).toBe('');
    expect(endTimeOf('13:00', '999999999999999999999')).toBe('');
  });

  it('still shows the end time for 1-120 minutes (AC-5.2)', () => {
    expect(endTimeOf('13:00', '1')).toBe('13:01');
    expect(endTimeOf('13:00', '60')).toBe('14:00');
    expect(endTimeOf('13:00', '120')).toBe('15:00');
    expect(endTimeOf('23:00', '60')).toBe('24:00');
  });

  it('does not change the booking decision or message (AC-5.3)', () => {
    expect(checkRequest('13:00', '121', NOW, false, INITIAL_BOOKINGS)).toEqual({
      status: 'invalid',
      reason: 'Maximum duration is 120 minutes. You entered 121 minutes.',
      reasonCode: 'TOO_LONG',
    });
  });
});
