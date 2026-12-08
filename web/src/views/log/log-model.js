import { localDateStr, shiftDateStr } from '../../utils/date.js';

export const EXERCISE_TYPE_ORDER = ['cardio', 'strength'];

export const EXERCISE_TYPE_OPTIONS = [
  { value: 'cardio', label: '有氧运动' },
  { value: 'strength', label: '力量抗阻' },
];

export const EXERCISE_INTENSITY_OPTIONS = [
  { value: 'light', label: '轻松' },
  { value: 'medium', label: '中等' },
  { value: 'failure', label: '力竭/过载' },
];

export const SIDE_EFFECT_OPTIONS = [
  { value: 'appetite_loss', label: '食欲抑制' },
  { value: 'thirst', label: '口干' },
  { value: 'crash', label: '晚间疲劳Crash' },
];

export const COMPENSATION_OPTIONS = [
  { value: 'monster_energy', label: '魔爪/高咖啡因', warn: true },
  { value: 'sugar_craving', label: '高糖暴食冲动', warn: true },
];

export const CS_TIMING_PRESETS = [
  { value: '07:30', label: '晨起 07:30' },
  { value: '14:00', label: '午后 14:00' },
  { value: '18:30', label: '训练后 18:30' },
  { value: '22:30', label: '睡前 22:30' },
];

export const CS_DURATION_PRESETS = [
  { value: 30, label: '30s' },
  { value: 60, label: '60s' },
  { value: 90, label: '90s' },
  { value: 120, label: '120s' },
];

export const CS_FEELING_OPTIONS = [
  { value: 'refreshed', label: '神清气爽' },
  { value: 'neutral', label: '无明显感觉' },
  { value: 'shivering', label: '寒冷困倦' },
];

export const LUNCH_OPTIONS = {
  eaten: [
    { value: 'eaten', label: '吃了' },
    { value: 'skipped', label: '跳过' },
  ],
  protein: [
    { value: 'chicken', label: '鸡胸' },
    { value: 'egg', label: '蛋' },
    { value: 'fish', label: '鱼' },
    { value: 'beef', label: '牛肉' },
    { value: 'soy', label: '豆制品' },
    { value: 'yogurt', label: '酸奶' },
    { value: 'other', label: '其他' },
  ],
  proteinG: [
    { value: 10, label: '<15g' },
    { value: 15, label: '约15g' },
    { value: 25, label: '约25g' },
    { value: 35, label: '约35g' },
  ],
  staple: [
    { value: 'rice', label: '白米饭' },
    { value: 'noodle', label: '面条' },
    { value: 'grains', label: '杂粮' },
    { value: 'potato', label: '薯类' },
    { value: 'none', label: '无主食' },
  ],
  carbG: [
    { value: 'lt20', label: '<20g' },
    { value: '20_35', label: '20–35g' },
    { value: '35_50', label: '35–50g' },
    { value: 'gt50', label: '>50g' },
  ],
  cooking: [
    { value: 'steam', label: '蒸煮' },
    { value: 'stir_fry', label: '炒' },
    { value: 'fry', label: '煎炸' },
    { value: 'raw', label: '生食' },
    { value: 'takeout', label: '外卖' },
  ],
};

export const LUNCH_TEXT = {
  protein: Object.fromEntries(LUNCH_OPTIONS.protein.map((o) => [o.value, o.label])),
  staple: Object.fromEntries(LUNCH_OPTIONS.staple.map((o) => [o.value, o.label])),
  carb: Object.fromEntries(LUNCH_OPTIONS.carbG.map((o) => [o.value, o.label])),
  cook: Object.fromEntries(LUNCH_OPTIONS.cooking.map((o) => [o.value, o.label])),
};

const LEGACY_CS_TIMING = {
  morning: '07:30',
  post_workout: '18:30',
  evening: '22:30',
};

/**
 * 创建空白单日表单状态（不伪造睡眠默认值，避免污染库）
 * @param {string} dateStr
 */
export function createEmptyLogState(dateStr) {
  return {
    recordDate: dateStr,
    weightAm: '',
    weightPm: '',
    waistSize: '',
    sleepBedTime: '',
    sleepWakeTime: '',
    sleepDuration: '',
    journalText: '',
    morningLight: /** @type {boolean | null} */ (null),
    steps: /** @type {number | null} */ (null),
    stepsAutoDetected: false,
    lunch: /** @type {any} */ (null),
    exercise: {
      types: /** @type {string[]} */ ([]),
      intensity: 'light',
      duration: '40',
      items: '',
    },
    concerta: {
      taken: false,
      time: '08:00',
      dose: '36',
      focusWork: 4,
      sideEffects: /** @type {string[]} */ ([]),
      compensations: /** @type {string[]} */ ([]),
    },
    coldShower: {
      enabled: false,
      timing: '07:30',
      duration: 60,
      waterTemp: '',
      feeling: 'refreshed',
    },
  };
}

/**
 * 将后端记录或本地草稿映射为前端表单状态
 * @param {any} rec
 * @param {string} dateStr
 */
export function recordToLogState(rec, dateStr) {
  const base = createEmptyLogState(dateStr);
  if (!rec) return base;

  const strOrEmpty = (v) => (v === null || v === undefined ? '' : String(v));
  const bed = rec.sleep_start_time || rec.sleep_bed_time || '';
  const wake = rec.sleep_end_time || rec.sleep_wake_time || '';
  const dur =
    rec.sleep_hours !== null && rec.sleep_hours !== undefined && rec.sleep_hours !== ''
      ? String(rec.sleep_hours)
      : bed && wake
        ? calcSleepDuration(bed, wake)
        : '';

  const ex = rec.exercise || {};
  const exTypes = Array.isArray(ex.types)
    ? ex.types.filter((t) => t && t !== 'none')
    : ex.type && ex.type !== 'none'
      ? [ex.type]
      : [];

  const con = rec.concerta || {};
  const cs = rec.cold_shower || {};
  let csTime = cs.timing || '07:30';
  if (LEGACY_CS_TIMING[csTime]) csTime = LEGACY_CS_TIMING[csTime];

  const rawCsDur = cs.duration !== undefined && cs.duration !== null ? Number(cs.duration) : 60;
  const csDur = Number.isFinite(rawCsDur) && rawCsDur > 0 ? rawCsDur : 60;

  return {
    ...base,
    weightAm: strOrEmpty(rec.weight_am),
    weightPm: strOrEmpty(rec.weight_pm),
    waistSize: strOrEmpty(rec.waist_size),
    sleepBedTime: bed,
    sleepWakeTime: wake,
    sleepDuration: dur,
    journalText: rec.journal_text || rec.journal || '',
    morningLight: rec.morning_light === true ? true : rec.morning_light === false ? false : null,
    steps: rec.steps === null || rec.steps === undefined ? null : Number(rec.steps),
    stepsAutoDetected: false,
    lunch: rec.lunch
      ? {
          eaten: rec.lunch.eaten || 'eaten',
          protein: Array.isArray(rec.lunch.protein) ? rec.lunch.protein.slice() : [],
          protein_g: Number(rec.lunch.protein_g) || 0,
          staple: rec.lunch.staple || '',
          carb_g: rec.lunch.carb_g || '',
          cooking: rec.lunch.cooking || '',
        }
      : null,
    exercise: {
      types: exTypes,
      intensity: exTypes.length > 0 ? ex.intensity || 'light' : 'light',
      duration: exTypes.length > 0 ? String(ex.duration || 40) : '40',
      items: exTypes.length > 0 ? ex.items || '' : '',
    },
    concerta: {
      taken: !!con.taken,
      time: con.time || '08:00',
      dose: String(con.dose || 36),
      focusWork: Number(con.focus_work) || 4,
      sideEffects: Array.isArray(con.side_effects) ? con.side_effects.slice() : [],
      compensations: Array.isArray(con.compensations) ? con.compensations.slice() : [],
    },
    coldShower: {
      enabled: !!cs.enabled,
      timing: csTime,
      duration: csDur,
      waterTemp: cs.water_temp !== null && cs.water_temp !== undefined ? String(cs.water_temp) : '',
      feeling: cs.feeling || 'refreshed',
    },
  };
}

function numOrNull(v) {
  if (v === '' || v === null || v === undefined) return null;
  const n = parseFloat(v);
  return isNaN(n) ? null : n;
}

/**
 * 将表单状态序列化为后端 SaveRecordDTO
 * @param {ReturnType<typeof createEmptyLogState>} s
 */
export function logStateToPayload(s) {
  const exTypes = (s.exercise.types || []).slice();
  return {
    record_date: s.recordDate,
    weight_am: numOrNull(s.weightAm),
    weight_pm: numOrNull(s.weightPm),
    waist_size: numOrNull(s.waistSize),
    sleep_hours: numOrNull(s.sleepDuration),
    sleep_start_time: s.sleepBedTime || null,
    sleep_end_time: s.sleepWakeTime || null,
    journal_text: s.journalText || '',
    exercise: {
      types: exTypes,
      type: exTypes[0] || 'none',
      duration: exTypes.length > 0 ? parseInt(s.exercise.duration, 10) || 0 : 0,
      intensity: s.exercise.intensity || 'light',
      items: exTypes.length > 0 ? s.exercise.items || '' : '',
    },
    cold_shower: {
      enabled: !!s.coldShower.enabled,
      timing: s.coldShower.timing || '07:30',
      duration: (() => {
        const d = parseInt(String(s.coldShower.duration), 10);
        return Number.isFinite(d) && d > 0 ? d : 60;
      })(),
      duration_unit: 's',
      water_temp: numOrNull(s.coldShower.waterTemp),
      feeling: s.coldShower.feeling || 'refreshed',
    },
    concerta: s.concerta.taken
      ? {
          taken: true,
          time: s.concerta.time || '08:00',
          dose: parseInt(s.concerta.dose, 10) || 36,
          focus_work: Number(s.concerta.focusWork) || 4,
          side_effects: (s.concerta.sideEffects || []).slice(),
          compensations: (s.concerta.compensations || []).slice(),
        }
      : { taken: false },
    morning_light: s.morningLight,
    steps: s.steps,
    lunch: s.lunch
      ? {
          eaten: s.lunch.eaten || 'eaten',
          protein: (s.lunch.protein || []).slice(),
          protein_g: Number(s.lunch.protein_g) || 0,
          staple: s.lunch.staple || '',
          carb_g: s.lunch.carb_g || '',
          cooking: s.lunch.cooking || '',
        }
      : null,
  };
}

/**
 * 将 HH:mm 折算为分钟，00:00~06:00 跨日 +24h
 * @param {string} str
 */
export function parseTimeMinutes(str) {
  if (!str) return NaN;
  const parts = str.trim().split(':');
  if (parts.length !== 2) return NaN;
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return NaN;
  let total = h * 60 + m;
  if (h >= 0 && h <= 6) total += 24 * 60;
  return total;
}

/**
 * 由入睡/起床时间推导睡眠时长字符串（留空任意一端则返回空串）
 * @param {string} bedTime
 * @param {string} wakeTime
 * @returns {string}
 */
export function calcSleepDuration(bedTime, wakeTime) {
  if (!bedTime || !wakeTime) return '';
  const [bH, bM] = bedTime.split(':').map(Number);
  const [wH, wM] = wakeTime.split(':').map(Number);
  if ([bH, bM, wH, wM].some((n) => isNaN(n))) return '';
  let bedMinutes = bH * 60 + bM;
  let wakeMinutes = wH * 60 + wM;
  if (wakeMinutes <= bedMinutes) wakeMinutes += 1440;
  return ((wakeMinutes - bedMinutes) / 60).toFixed(1);
}

/**
 * 判定熬夜等级；未填入睡时间返回 null
 * @param {string} bedTime
 * @param {string} green
 * @param {string} yellow
 * @returns {'GREEN' | 'YELLOW' | 'RED' | null}
 */
export function calcSleepTag(bedTime, green = '23:00', yellow = '00:00') {
  const total = parseTimeMinutes(bedTime);
  if (isNaN(total)) return null;
  let g = parseTimeMinutes(green);
  let y = parseTimeMinutes(yellow);
  if (isNaN(g)) g = 23 * 60;
  if (isNaN(y)) y = 24 * 60;
  if (total < g) return 'GREEN';
  if (total < y) return 'YELLOW';
  return 'RED';
}

export function formatLunchProteinG(val) {
  const n = Number(val);
  if (!val || isNaN(n) || n <= 0) return '';
  return n < 15 ? '<15g' : `约${n}g`;
}

export function formatLunchSummary(lunch) {
  if (!lunch) return '';
  if (lunch.eaten === 'skipped') return '跳过';
  const proteins = (lunch.protein || []).map((v) => LUNCH_TEXT.protein[v] || v).filter(Boolean);
  const parts = [
    proteins.length ? proteins.join('、') : '',
    formatLunchProteinG(lunch.protein_g),
    LUNCH_TEXT.staple[lunch.staple] || '',
    LUNCH_TEXT.carb[lunch.carb_g] || '',
    LUNCH_TEXT.cook[lunch.cooking] || '',
  ].filter(Boolean);
  return parts.join(' · ') || '已记午餐';
}

export function countLogCompleteness(s) {
  let n = 0;
  if (String(s.weightAm).trim() !== '' || String(s.weightPm).trim() !== '') n++;
  if (String(s.waistSize).trim() !== '') n++;
  if (String(s.sleepDuration).trim() !== '') n++;
  if (s.morningLight !== null) n++;
  if (s.steps !== null) n++;
  if (s.lunch !== null) n++;
  return n;
}

// ── 本地草稿缓存 ──
function draftKey(dateStr) {
  return `ht_log_draft_${dateStr}`;
}

export function saveDraft(dateStr, payload) {
  if (!dateStr) return;
  try {
    localStorage.setItem(draftKey(dateStr), JSON.stringify(payload));
  } catch (_) {}
}

export function readDraft(dateStr) {
  try {
    const raw = localStorage.getItem(draftKey(dateStr));
    if (!raw) return null;
    const obj = JSON.parse(raw);
    return obj && obj.record_date === dateStr ? obj : null;
  } catch (_) {
    return null;
  }
}

export function clearDraft(dateStr) {
  try {
    localStorage.removeItem(draftKey(dateStr));
  } catch (_) {}
}

export function pruneStaleDrafts(maxAgeDays = 14) {
  try {
    const cutoff = shiftDateStr(localDateStr(new Date()), -maxAgeDays);
    const staleKeys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      const m = /^ht_log_draft_(\d{4}-\d{2}-\d{2})$/.exec(k);
      if (m && m[1] < cutoff) staleKeys.push(k);
    }
    staleKeys.forEach((k) => localStorage.removeItem(k));
  } catch (_) {}
}
