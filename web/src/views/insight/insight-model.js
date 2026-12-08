/**
 * AI 洞察、历史存档与阶段对比纯计算模型（零 DOM / Preact 依赖）
 */

/**
 * 格式化时钟 HH:mm
 * @param {Date | string | number} createdAt
 * @returns {string}
 */
export function formatClockHm(createdAt) {
  const d = createdAt instanceof Date ? createdAt : new Date(createdAt);
  if (isNaN(d.getTime())) return '--:--';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/**
 * 取相对当前月偏移 offset 个自然月的 YYYY-MM
 * @param {number} offset
 * @param {Date} [now]
 * @returns {string}
 */
export function monthStrOffset(offset, now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * 将 YYYY-MM 转换为线性月序号
 * @param {string} ym
 * @returns {number}
 */
export function monthIndex(ym) {
  const [y, m] = (ym || '').split('-').map(Number);
  return y * 12 + (m - 1);
}

/**
 * 月份加减 delta 个月
 * @param {string} ym
 * @param {number} delta
 * @returns {string}
 */
export function shiftMonth(ym, delta) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * 中文月份标签
 * @param {string} ym
 * @returns {string}
 */
export function monthLabel(ym) {
  if (!ym || !ym.includes('-')) return '—';
  const [y, m] = ym.split('-');
  return `${y} 年 ${parseInt(m, 10)} 月`;
}

/**
 * 判断 ym 是否晚于当前自然月
 * @param {string} ym
 * @param {Date} [now]
 * @returns {boolean}
 */
export function isFutureMonth(ym, now = new Date()) {
  if (!ym) return false;
  return monthIndex(ym) > monthIndex(monthStrOffset(0, now));
}

/**
 * 格式化单元格数字
 * @param {any} v
 * @param {number} digits
 * @returns {string}
 */
export function formatCell(v, digits) {
  if (v === null || v === undefined || v === '' || isNaN(Number(v))) return '—';
  return Number(v).toFixed(digits);
}

/**
 * 计算两值差值 A - B
 * @param {any} a
 * @param {any} b
 * @returns {number | null}
 */
export function calcDelta(a, b) {
  if (a === null || a === undefined || b === null || b === undefined || a === '' || b === '') return null;
  const na = Number(a);
  const nb = Number(b);
  if (isNaN(na) || isNaN(nb)) return null;
  return na - nb;
}

/**
 * @param {any} a
 * @param {any} b
 * @param {number} digits
 * @param {'down' | 'up' | null} dir
 * @returns {{ text: string, tone: 'good' | 'bad' | 'muted' }}
 */
function buildDeltaCell(a, b, digits, dir) {
  const d = calcDelta(a, b);
  if (d === null) return { text: '—', tone: 'muted' };
  const text = `${d > 0 ? '+' : ''}${d.toFixed(digits)}`;
  /** @type {'good' | 'bad' | 'muted'} */
  let tone = 'muted';
  if (dir === 'down') {
    tone = d < 0 ? 'good' : (d > 0 ? 'bad' : 'muted');
  } else if (dir === 'up') {
    tone = d > 0 ? 'good' : (d < 0 ? 'bad' : 'muted');
  }
  return { text, tone };
}

/**
 * @param {Record<string, any> | null} m
 * @returns {string}
 */
function sleepDistText(m) {
  if (!m) return '—';
  const g = formatCell(m.green_days, 0);
  const y = formatCell(m.yellow_days, 0);
  const r = formatCell(m.red_days, 0);
  if (g === '—' && y === '—' && r === '—') return '—';
  return `${g} / ${y} / ${r}`;
}

/**
 * @param {Record<string, any> | null} m
 * @returns {{ text: string, sub: string }}
 */
function workoutCell(m) {
  if (!m) return { text: '—', sub: '' };
  const days = formatCell(m.workout_days, 0);
  if (days === '—') return { text: '—', sub: '' };
  /** @type {string[]} */
  const parts = [];
  if (m.workout_light !== null && m.workout_light !== undefined) parts.push(`轻 ${m.workout_light}`);
  if (m.workout_medium !== null && m.workout_medium !== undefined) parts.push(`中 ${m.workout_medium}`);
  if (m.workout_failure !== null && m.workout_failure !== undefined) parts.push(`力竭 ${m.workout_failure}`);
  return { text: days, sub: parts.length ? `(${parts.join(' / ')})` : '' };
}

/**
 * @typedef {{
 *   label: string,
 *   aText: string,
 *   aSub?: string,
 *   bText: string,
 *   bSub?: string,
 *   deltaText: string,
 *   deltaTone: 'good' | 'bad' | 'muted',
 * }} CompareRow
 */

/**
 * 构造阶段对比快照 9 行指标数据
 * @param {Record<string, any> | null} metricsA
 * @param {Record<string, any> | null} metricsB
 * @returns {CompareRow[]}
 */
export function buildCompareRows(metricsA, metricsB) {
  if (!metricsA && !metricsB) return [];
  const g = (/** @type {Record<string, any> | null} */ m, /** @type {string} */ f) => (m ? m[f] : null);
  const wa = workoutCell(metricsA);
  const wb = workoutCell(metricsB);

  /** @type {Array<[string, any, any, number, 'down' | 'up' | null]>} */
  const numSpecs = [
    ['体重均值 (kg)', 'weight_avg', 'weight_avg', 1, 'down'],
    ['体重净变化 (kg)', 'weight_delta', 'weight_delta', 1, 'down'],
    ['腰围均值 (cm)', 'waist_avg', 'waist_avg', 1, 'down'],
    ['腰围净变化 (cm)', 'waist_delta', 'waist_delta', 1, 'down'],
    ['平均睡眠时长 (小时)', 'sleep_avg_hours', 'sleep_avg_hours', 1, 'up'],
  ];

  /** @type {CompareRow[]} */
  const rows = numSpecs.map(([label, fa, fb, digits, dir]) => {
    const va = g(metricsA, fa);
    const vb = g(metricsB, fb);
    const d = buildDeltaCell(va, vb, digits, dir);
    return {
      label,
      aText: formatCell(va, digits),
      bText: formatCell(vb, digits),
      deltaText: d.text,
      deltaTone: d.tone,
    };
  });

  rows.push({
    label: '熬夜分布 (绿/黄/红 天数)',
    aText: sleepDistText(metricsA),
    bText: sleepDistText(metricsB),
    deltaText: '—',
    deltaTone: 'muted',
  });

  const wDelta = buildDeltaCell(g(metricsA, 'workout_days'), g(metricsB, 'workout_days'), 0, 'up');
  rows.push({
    label: '有运动天数',
    aText: wa.text,
    aSub: wa.sub,
    bText: wb.text,
    bSub: wb.sub,
    deltaText: wDelta.text,
    deltaTone: wDelta.tone,
  });

  const cDelta = buildDeltaCell(g(metricsA, 'concerta_days'), g(metricsB, 'concerta_days'), 0, null);
  rows.push({
    label: '专注达服药天数 (天)',
    aText: formatCell(g(metricsA, 'concerta_days'), 0),
    bText: formatCell(g(metricsB, 'concerta_days'), 0),
    deltaText: cDelta.text,
    deltaTone: cDelta.tone,
  });

  const nDelta = buildDeltaCell(g(metricsA, 'night_loss_avg'), g(metricsB, 'night_loss_avg'), 2, 'down');
  rows.push({
    label: '平均夜间排水 (kg)',
    aText: formatCell(g(metricsA, 'night_loss_avg'), 2),
    bText: formatCell(g(metricsB, 'night_loss_avg'), 2),
    deltaText: nDelta.text,
    deltaTone: nDelta.tone,
  });

  return rows;
}

/**
 * 阶段对比未过完 / 数据不足警告列表
 * @param {string} monthA
 * @param {Record<string, any> | null} metricsA
 * @param {string} monthB
 * @param {Record<string, any> | null} metricsB
 * @returns {string[]}
 */
export function buildCompareWarnings(monthA, metricsA, monthB, metricsB) {
  /** @type {string[]} */
  const warnings = [];
  [
    { ym: monthA, m: metricsA },
    { ym: monthB, m: metricsB },
  ].forEach(({ ym, m }) => {
    if (!m) return;
    if (m.incomplete_month) warnings.push(`提示：${monthLabel(ym)}尚未过完，结论置信度低`);
    else if (m.data_insufficient) warnings.push(`提示：${monthLabel(ym)}数据不足，结论置信度低`);
  });
  return warnings;
}

/**
 * 历史卡片时间格式化 MM-DD HH:mm
 * @param {string | number | Date} createdAt
 * @returns {string}
 */
export function formatHistoryTime(createdAt) {
  const d = createdAt instanceof Date ? createdAt : new Date(createdAt);
  if (isNaN(d.getTime())) return '';
  return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/**
 * 提取洞察历史卡片 90 字纯文本摘要
 * @param {string | null | undefined} content
 * @returns {string}
 */
export function extractHistoryPreview(content) {
  const cleaned = (content || '').replace(/[#*`>|\-]/g, ' ').replace(/\s+/g, ' ').trim();
  return cleaned.slice(0, 90) || '（无正文）';
}

/**
 * 格式化历史卡片标题与角标元信息
 * @param {Record<string, any>} item
 */
export function formatHistoryCardMeta(item) {
  const isCompare = item?.scope === 'compare';
  const meta = item?.meta || {};
  const monthA = meta.month_a || String(item?.start_date || '').slice(0, 7);
  const monthB = meta.month_b || String(item?.end_date || '').slice(0, 7);
  const headTitle = isCompare
    ? (meta.month_a && meta.month_b ? `${meta.month_a} vs ${meta.month_b}` : `${item?.start_date || ''} ~ ${item?.end_date || ''}`)
    : `${item?.start_date || ''} ~ ${item?.end_date || ''}`;
  const headBadge = isCompare ? '阶段对比' : `近 ${item?.range_days} 天`;
  return { isCompare, headTitle, headBadge, monthA, monthB };
}
