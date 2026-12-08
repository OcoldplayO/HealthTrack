import { describe, it, expect } from 'vitest';
import { parseHm, formatHm } from '../../ui/DateTimePickers.jsx';

describe('TimePickerModal time helpers', () => {
  it('parses valid HH:mm strings and rejects out-of-range or malformed inputs', () => {
    expect(parseHm('00:00')).toEqual({ hour: 0, minute: 0 });
    expect(parseHm('07:15')).toEqual({ hour: 7, minute: 15 });
    expect(parseHm('23:59')).toEqual({ hour: 23, minute: 59 });
    expect(parseHm(' 00:30 ')).toEqual({ hour: 0, minute: 30 });

    expect(parseHm('')).toBeNull();
    expect(parseHm('24:00')).toBeNull();
    expect(parseHm('12:60')).toBeNull();
    expect(parseHm('7:15')).toBeNull();
    expect(parseHm('ab:cd')).toBeNull();
  });

  it('clamps and formats hour/minute into zero-padded HH:mm', () => {
    expect(formatHm(0, 0)).toBe('00:00');
    expect(formatHm(7, 5)).toBe('07:05');
    expect(formatHm(23, 59)).toBe('23:59');
    expect(formatHm(-3, 75)).toBe('00:59');
    expect(formatHm(29, -4)).toBe('23:00');
  });
});
