import { describe, expect, it } from 'vitest';
import { checkRequest, endHintOf, endTimeOf } from '@/lib/checkRequest';
import { mockExplain } from '@/lib/mockExplain';
import { INITIAL_BOOKINGS, NOW } from '@/lib/fixtures';

// Issue #5: the "Ends at" hint must not show an end time for a slot that cannot be booked.
describe('Issue #5: end-time hint and the 120-minute maximum', () => {
  it('has no hint end time when the duration is over 120 minutes (AC-5.1)', () => {
    expect(endHintOf('13:00', '121')).toBe('');
    expect(endHintOf('08:00', '121')).toBe('');
    expect(endHintOf('13:00', '999999999999999999999')).toBe('');
  });

  it('still shows the hint end time for 1-120 minutes (AC-5.2)', () => {
    expect(endHintOf('13:00', '1')).toBe('13:01');
    expect(endHintOf('13:00', '60')).toBe('14:00');
    expect(endHintOf('13:00', '120')).toBe('15:00');
    expect(endHintOf('23:00', '60')).toBe('24:00');
    // Review comment 2: the longest slot that ends exactly at midnight.
    expect(endHintOf('22:00', '120')).toBe('24:00');
  });

  it('does not change the booking decision or message (AC-5.3)', () => {
    expect(checkRequest('13:00', '121', NOW, false, INITIAL_BOOKINGS)).toEqual({
      status: 'invalid',
      reason: 'Maximum duration is 120 minutes. You entered 121 minutes.',
      reasonCode: 'TOO_LONG',
    });
  });

  it('keeps the end time for the explanation of 13:00 + 121 (review comment 1)', async () => {
    expect(endTimeOf('13:00', '121')).toBe('15:01');
    const res = await mockExplain({
      roomLabel: 'Room 204 — Main Building',
      start: '13:00',
      end: endTimeOf('13:00', '121'),
      isAvailable: false,
      reasonCode: 'TOO_LONG',
    });
    expect(res.explanation).toContain('longer than the 120-minute maximum');
  });
});
