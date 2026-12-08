import { describe, it, expect } from 'vitest';
import {
  calcSleepDuration,
  calcSleepTag,
  countLogCompleteness,
  createEmptyLogState,
  formatLunchSummary,
  logStateToPayload,
  recordToLogState,
} from './log-model.js';

describe('log-model pure helpers', () => {
  it('creates empty state without fake sleep defaults', () => {
    const s = createEmptyLogState('2026-12-08');
    expect(s.sleepBedTime).toBe('');
    expect(s.sleepWakeTime).toBe('');
    expect(s.sleepDuration).toBe('');
    const payload = logStateToPayload(s);
    expect(payload.sleep_start_time).toBeNull();
    expect(payload.sleep_end_time).toBeNull();
    expect(payload.sleep_hours).toBeNull();
  });

  it('calculates overnight sleep duration and tag accurately', () => {
    expect(calcSleepDuration('23:30', '07:00')).toBe('7.5');
    expect(calcSleepDuration('00:30', '07:15')).toBe('6.8');
    expect(calcSleepDuration('', '07:00')).toBe('');

    expect(calcSleepTag('', '23:00', '00:00')).toBeNull();
    expect(calcSleepTag('22:45', '23:00', '00:00')).toBe('GREEN');
    expect(calcSleepTag('23:30', '23:00', '00:00')).toBe('YELLOW');
    expect(calcSleepTag('00:30', '23:00', '00:00')).toBe('RED');
  });

  it('preserves small cold shower seconds without legacy *60 guessing and emits duration_unit', () => {
    const s = recordToLogState(
      {
        exercise: { type: 'strength', intensity: 'failure', duration: 50 },
        cold_shower: { enabled: true, timing: 'post_workout', duration: 10, water_temp: 3, feeling: 'refreshed' },
        concerta: { taken: true, time: '08:15', dose: 36, focus_work: 5 },
      },
      '2026-12-05'
    );
    expect(s.exercise.types).toEqual(['strength']);
    expect(s.coldShower.timing).toBe('18:30');
    expect(s.coldShower.duration).toBe(10);

    const payload = logStateToPayload(s);
    expect(payload.cold_shower).toEqual({
      enabled: true,
      timing: '18:30',
      duration: 10,
      duration_unit: 's',
      water_temp: 3,
      feeling: 'refreshed',
    });
    expect(payload.concerta).toEqual({
      taken: true,
      time: '08:15',
      dose: 36,
      focus_work: 5,
      side_effects: [],
      compensations: [],
    });
  });

  it('counts completeness out of 6 and formats lunch summary', () => {
    const s = createEmptyLogState('2026-12-08');
    expect(countLogCompleteness(s)).toBe(0);
    s.weightAm = '74.2';
    s.waistSize = '80.5';
    s.sleepDuration = '7.5';
    s.morningLight = true;
    s.steps = 8500;
    s.lunch = { eaten: 'eaten', protein: ['chicken', 'egg'], protein_g: 25, staple: 'rice', carb_g: '20_35', cooking: 'steam' };
    expect(countLogCompleteness(s)).toBe(6);
    expect(formatLunchSummary(s.lunch)).toBe('鸡胸、蛋 · 约25g · 白米饭 · 20–35g · 蒸煮');
  });
});
