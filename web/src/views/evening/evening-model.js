/**
 * @typedef {{ range: [number, number], label: string, tone: string }} ScoreBand
 * @typedef {{
 *   record_date: string,
 *   done_items?: string[],
 *   note_text?: string,
 *   score?: number,
 *   photo_id?: number | null,
 * }} EveningSummaryItem
 * @typedef {{
 *   monthKey: string,
 *   label: string,
 *   totalInMonth: number,
 *   items: EveningSummaryItem[],
 * }} MonthGroup
 */

/** @type {ScoreBand[]} */
export const EVO_DEFAULT_BANDS = [
  { range: [1, 2], label: '很低落', tone: 'rose' },
  { range: [3, 4], label: '有点钝', tone: 'amber' },
  { range: [5, 6], label: '平平', tone: 'emerald' },
  { range: [7, 8], label: '还不错，稳住了节奏', tone: 'indigo' },
  { range: [9, 10], label: '满分的一天', tone: 'violet' },
];

export const EVO_TONE_CYCLE = ['rose', 'amber', 'emerald', 'indigo', 'violet'];

/** @type {Record<string, { dot: string, chip: string, band: string }>} */
export const EVO_TONE = {
  rose: {
    dot: '#C86472',
    chip: 'text-[#B43446] bg-[#FDF2F3] border-[#F0CCD1]',
    band: 'bg-[#FDF2F3] text-[#B43446] border border-[#F0CCD1]',
  },
  amber: {
    dot: '#D49A4A',
    chip: 'text-[#9A5B0C] bg-[#FDF6EB] border-[#F2DFBE]',
    band: 'bg-[#FDF6EB] text-[#9A5B0C] border border-[#F2DFBE]',
  },
  emerald: {
    dot: '#4A9E74',
    chip: 'text-[#236B43] bg-[#EEF7F2] border-[#CBE5D6]',
    band: 'bg-[#EEF7F2] text-[#236B43] border border-[#CBE5D6]',
  },
  indigo: {
    dot: '#2F639D',
    chip: 'text-[#2F639D] bg-[#EBF2FC] border-[#C8DBF0]',
    band: 'bg-[#EBF2FC] text-[#2F639D] border border-[#C8DBF0]',
  },
  violet: {
    dot: '#5B649E',
    chip: 'text-[#444C82] bg-[#F1F2FA] border-[#D3D6EC]',
    band: 'bg-[#F1F2FA] text-[#444C82] border border-[#D3D6EC]',
  },
};

/**
 * 深拷贝默认分档配置
 * @returns {ScoreBand[]}
 */
export function cloneDefaultBands() {
  return EVO_DEFAULT_BANDS.map((b) => ({
    range: [b.range[0], b.range[1]],
    label: b.label,
    tone: b.tone,
  }));
}

/**
 * 规范化后端返回或本地编辑的评分分档
 * @param {any} raw
 * @returns {ScoreBand[]}
 */
export function normalizeBands(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return cloneDefaultBands();
  return raw.map((b, idx) => {
    const fallback = EVO_DEFAULT_BANDS[Math.min(idx, EVO_DEFAULT_BANDS.length - 1)];
    const r0 = Array.isArray(b?.range) ? Number(b.range[0]) : fallback.range[0];
    const r1 = Array.isArray(b?.range) ? Number(b.range[1]) : fallback.range[1];
    return {
      range: [Number.isFinite(r0) ? r0 : fallback.range[0], Number.isFinite(r1) ? r1 : fallback.range[1]],
      label: typeof b?.label === 'string' ? b.label : fallback.label,
      tone: typeof b?.tone === 'string' && EVO_TONE[b.tone] ? b.tone : fallback.tone,
    };
  });
}

/**
 * 根据分数匹配分档配置
 * @param {ScoreBand[] | null | undefined} bands
 * @param {number} score
 * @returns {ScoreBand}
 */
export function bandOfScore(bands, score) {
  const list = Array.isArray(bands) && bands.length ? bands : EVO_DEFAULT_BANDS;
  const n = Number(score);
  return list.find((b) => n >= b.range[0] && n <= b.range[1]) || list[list.length - 1];
}

/**
 * @param {string} tone
 * @returns {{ dot: string, chip: string, band: string }}
 */
export function toneOf(tone) {
  return EVO_TONE[tone] || EVO_TONE.indigo;
}

/**
 * @param {string} tone
 * @returns {string}
 */
export function nextTone(tone) {
  const cur = EVO_TONE_CYCLE.indexOf(tone);
  return EVO_TONE_CYCLE[(cur + 1) % EVO_TONE_CYCLE.length];
}

/**
 * @param {string} dateStr
 * @returns {string}
 */
export function formatMmdd(dateStr) {
  return dateStr ? String(dateStr).slice(5) : '';
}

const WEEKDAY_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

/**
 * @param {string} dateStr YYYY-MM-DD
 * @returns {string}
 */
export function weekdayLabel(dateStr) {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  return Number.isNaN(d.getTime()) ? '' : WEEKDAY_NAMES[d.getDay()];
}

/**
 * 计算 targetDate 距离 todayStr 的天数（today 为 0，昨天为 1）
 * @param {string} dateStr YYYY-MM-DD
 * @param {string} todayStr YYYY-MM-DD
 * @returns {number}
 */
export function daysAgo(dateStr, todayStr) {
  if (!dateStr || !todayStr) return Number.POSITIVE_INFINITY;
  const today = new Date(`${todayStr}T00:00:00`);
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(today.getTime()) || Number.isNaN(target.getTime())) {
    return Number.POSITIVE_INFINITY;
  }
  return Math.round((today.getTime() - target.getTime()) / 86400000);
}

/**
 * @param {string} dateStr
 * @returns {string}
 */
export function monthKey(dateStr) {
  return dateStr ? String(dateStr).slice(0, 7) : '';
}

/**
 * @param {string} key YYYY-MM
 * @returns {string}
 */
export function monthLabel(key) {
  if (!key || !key.includes('-')) return key || '';
  const [year, month] = key.split('-');
  return `${year} 年 ${Number(month)} 月`;
}

/**
 * @param {string | number | Date | null | undefined} ts
 * @returns {string}
 */
export function formatClockHm(ts) {
  if (!ts) return '';
  const d = ts instanceof Date ? ts : new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/**
 * @param {number} n
 * @returns {string}
 */
export function rangeLabel(n) {
  return n === 30 ? '近 30 天' : '近 7 天';
}

/**
 * 筛选往期小结
 * @param {EveningSummaryItem[]} summaries
 * @param {{ dateFilter: string, scoreFilter: string, todayStr: string }} opts
 * @returns {EveningSummaryItem[]}
 */
export function filterSummaries(summaries, { dateFilter, scoreFilter, todayStr }) {
  return (summaries || []).filter((r) => {
    if (dateFilter !== 'all') {
      const limit = Number(dateFilter) - 1;
      if (daysAgo(r.record_date, todayStr) > limit) return false;
    }
    const s = Number(r.score) || 0;
    if (scoreFilter === 'high' && s < 9) return false;
    if (scoreFilter === 'good' && (s < 7 || s > 8)) return false;
    if (scoreFilter === 'mid' && (s < 5 || s > 6)) return false;
    if (scoreFilter === 'low' && s > 4) return false;
    return true;
  });
}

/**
 * 按月份分组（totalInMonth 统计全量筛选集中同月份总数，保证加载分页时月总数准确）
 * @param {EveningSummaryItem[]} visibleList
 * @param {EveningSummaryItem[]} allFilteredList
 * @returns {MonthGroup[]}
 */
export function groupSummariesByMonth(visibleList, allFilteredList) {
  /** @type {Record<string, number>} */
  const monthCounts = {};
  for (const item of allFilteredList || []) {
    const mk = monthKey(item.record_date);
    monthCounts[mk] = (monthCounts[mk] || 0) + 1;
  }

  /** @type {MonthGroup[]} */
  const groups = [];
  /** @type {MonthGroup | null} */
  let current = null;
  for (const item of visibleList || []) {
    const mk = monthKey(item.record_date);
    if (!current || current.monthKey !== mk) {
      current = {
        monthKey: mk,
        label: monthLabel(mk),
        totalInMonth: monthCounts[mk] || 0,
        items: [],
      };
      groups.push(current);
    }
    current.items.push(item);
  }
  return groups;
}

/**
 * 生成剪贴板纯文本格式
 * @param {EveningSummaryItem} r
 * @returns {string}
 */
export function formatEntryCopyText(r) {
  const items = (r.done_items || []).filter((d) => d && d.trim());
  const scoreVal = r.score != null && r.score > 0 ? r.score : 7;
  const lines = [`${r.record_date} ${weekdayLabel(r.record_date)} · ${scoreVal} 分`, '', '【完成事项】'];
  if (items.length) {
    items.forEach((d, i) => lines.push(`${i + 1}. ${d}`));
  } else {
    lines.push('（未填写）');
  }
  lines.push('', '【当时的感想】', r.note_text && r.note_text.trim() ? r.note_text : '（未填写）');
  return lines.join('\n');
}

/**
 * 客户端等比压缩上传图片（长边 <= 1600px，白底 JPEG q0.8）
 * @param {File} file
 * @returns {Promise<Blob>}
 */
export function compressEveningImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('读取文件失败'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('图片解码失败'));
      img.onload = () => {
        const MAX = 1600;
        let w = img.width;
        let h = img.height;
        if (w > MAX || h > MAX) {
          if (w >= h) {
            h = Math.round((h * MAX) / w);
            w = MAX;
          } else {
            w = Math.round((w * MAX) / h);
            h = MAX;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('画布初始化失败'));
          return;
        }
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('压缩失败'))), 'image/jpeg', 0.8);
      };
      const result = e.target?.result;
      if (typeof result === 'string') img.src = result;
      else reject(new Error('读取图片失败'));
    };
    reader.readAsDataURL(file);
  });
}
