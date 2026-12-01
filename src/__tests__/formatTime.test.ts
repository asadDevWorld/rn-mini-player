import { describe, expect, it } from '@jest/globals';
import { formatTime } from '../formatTime';

describe('formatTime', () => {
  it('formats minutes and zero-padded seconds', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(7)).toBe('0:07');
    expect(formatTime(65)).toBe('1:05');
    expect(formatTime(600)).toBe('10:00');
  });

  it('floors fractions and clamps negatives to zero', () => {
    expect(formatTime(59.9)).toBe('0:59');
    expect(formatTime(-12)).toBe('0:00');
  });
});
