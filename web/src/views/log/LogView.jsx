import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { api } from '../../services/api.js';
import {
  getTodayNativeSteps,
  hasNativeStepBridge,
  hasStepPermission,
  refreshNativeSteps,
  requestStepPermission,
  subscribeNativeSteps,
} from '../../services/bridge.js';
import { showToast } from '../../components/Toast.js';
import { appConfirm } from '../../utils/dialog.js';
import { getPrevDateStr, localDateStr, shiftDateStr } from '../../utils/date.js';
import { Card } from '../../ui/Card.jsx';
import { Icon } from '../../ui/Icon.jsx';
import { PillGroup } from '../../ui/Segmented.jsx';
import { BiohackSection } from './BiohackSection.jsx';
import { LunchSection } from './LunchSection.jsx';
import {
  calcSleepDuration,
  calcSleepTag,
  clearDraft,
  countLogCompleteness,
  createEmptyLogState,
  logStateToPayload,
  pruneStaleDrafts,
  readDraft,
  recordToLogState,
  saveDraft,
} from './log-model.js';

const MORNING_LIGHT_OPTIONS = [
  { value: 'yes', label: 'YES' },
  { value: 'no', label: 'NO' },
];

function timeFromRecord(rec) {
  if (!rec || !rec.updated_at) return '';
  const d = new Date(rec.updated_at);
  if (isNaN(d.getTime()) || d.getFullYear() < 2000) return '';
  return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function renderDelta(currRaw, prevVal, unit, invertGood = false) {
  const curr = parseFloat(currRaw);
  if (isNaN(curr) || prevVal === null || prevVal === undefined) return null;
  const diff = Math.round((curr - prevVal) * 10) / 10;
  if (diff === 0) return { text: '持平', cls: 'text-[#4B5B70] font-semibold' };
  const arrow = diff < 0 ? '↓' : '↑';
  const sign = diff > 0 ? '+' : '';
  const isGood = invertGood ? diff > 0 : diff < 0;
  return {
    text: `${arrow} ${sign}${diff.toFixed(1)}${unit}`,
    cls: isGood ? 'text-[#236B43] font-semibold' : 'text-[#B43446] font-semibold',
  };
}

/**
 * @param {{ onRegisterLoader?: (fn: ((dateStr: string) => Promise<void>) | null) => void }} [props]
 */
export function LogView({ onRegisterLoader } = {}) {
  const [form, setForm] = useState(() => createEmptyLogState(localDateStr(new Date())));
  const [dirty, setDirty] = useState(false);
  const [hasRecord, setHasRecord] = useState(false);
  const [savedAt, setSavedAt] = useState('');
  const [saving, setSaving] = useState(false);
  const [yesterdayRec, setYesterdayRec] = useState(/** @type {any} */ (null));
  const [prevSteps, setPrevSteps] = useState(/** @type {number | null} */ (null));
  const [avgSteps7d, setAvgSteps7d] = useState(/** @type {number | null} */ (null));
  const [thresholds, setThresholds] = useState({ green: '23:00', yellow: '00:00' });
  const [hasPerm, setHasPerm] = useState(() => hasStepPermission());

  const journalRef = useRef(/** @type {HTMLTextAreaElement | null} */ (null));
  const formRef = useRef(form);
  formRef.current = form;
  const pendingManualSyncRef = useRef(false);
  const manualSyncTimerRef = useRef(/** @type {ReturnType<typeof setTimeout> | null} */ (null));
  const draftTimerRef = useRef(/** @type {ReturnType<typeof setTimeout> | null} */ (null));
  const loadSeqRef = useRef(0);

  const resizeJournal = useCallback(() => {
    const el = journalRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(Math.max(el.scrollHeight, 56), 240)}px`;
  }, []);

  const loadForDate = useCallback(async (dateStr) => {
    const seq = ++loadSeqRef.current;
    let rec = null;
    let yest = null;

    try {
      const weekStart = shiftDateStr(dateStr, -6);
      const res = await api.getHistoryRecords(weekStart, dateStr);
      if (seq !== loadSeqRef.current) return;
      const list = res && Array.isArray(res.data) ? res.data : Array.isArray(res) ? res : [];

      yest = list.find((r) => r.record_date === getPrevDateStr(dateStr)) || null;
      rec = list.find((r) => r.record_date === dateStr) || null;

      const ps = yest && yest.steps !== null && yest.steps !== undefined ? Number(yest.steps) : null;
      const validSteps = list
        .filter((r) => r.record_date !== dateStr && r.steps !== null && r.steps !== undefined)
        .map((r) => Number(r.steps));
      const avg = validSteps.length
        ? Math.round(validSteps.reduce((a, b) => a + b, 0) / validSteps.length)
        : null;

      setYesterdayRec(yest);
      setPrevSteps(ps);
      setAvgSteps7d(avg);
    } catch (err) {
      console.error('加载单日记录失败:', err);
    }

    if (seq !== loadSeqRef.current) return;

    let nextForm = recordToLogState(rec, dateStr);
    let nextDirty = false;

    const draft = readDraft(dateStr);
    if (draft) {
      nextForm = recordToLogState(draft, dateStr);
      nextDirty = true;
      showToast('已恢复上次未保存的草稿');
    }

    const isToday = dateStr === localDateStr(new Date());
    const perm = hasStepPermission();
    setHasPerm(perm);

    if (isToday && nextForm.steps === null && hasNativeStepBridge() && perm) {
      const rawSteps = getTodayNativeSteps();
      if (rawSteps > 0) {
        nextForm = {
          ...nextForm,
          steps: Math.max(0, Math.min(30000, Math.round(rawSteps))),
          stepsAutoDetected: true,
        };
      }
    }

    setForm(nextForm);
    setDirty(nextDirty);
    setHasRecord(!!rec);
    setSavedAt(rec ? timeFromRecord(rec) : '');
    requestAnimationFrame(resizeJournal);
  }, [resizeJournal]);

  useEffect(() => {
    pruneStaleDrafts();
    api.getConfig()
      .then((res) => {
        const d = res?.data || res || {};
        setThresholds((prev) => ({
          green: d.sleep_green_before || prev.green,
          yellow: d.sleep_yellow_before || prev.yellow,
        }));
      })
      .catch(() => {});

    const onThresholdsUpdated = (e) => {
      if (e instanceof CustomEvent && e.detail) {
        setThresholds((prev) => ({
          green: e.detail.green || prev.green,
          yellow: e.detail.yellow || prev.yellow,
        }));
      }
    };
    window.addEventListener('sleep-thresholds-updated', onThresholdsUpdated);
    onRegisterLoader?.(loadForDate);
    loadForDate(localDateStr(new Date()));

    return () => {
      onRegisterLoader?.(null);
      window.removeEventListener('sleep-thresholds-updated', onThresholdsUpdated);
    };
  }, [loadForDate]);

  useEffect(() => {
    const applySyncedSteps = (rawSteps, interactive) => {
      if (typeof rawSteps !== 'number' || rawSteps < 0) {
        if (interactive) showToast('未读取到有效步数', false);
        return;
      }
      const exactSteps = Math.max(0, Math.min(30000, Math.round(rawSteps)));
      setForm((prev) => ({ ...prev, steps: exactSteps, stepsAutoDetected: true }));
      setDirty(true);
      if (interactive) {
        showToast(`已同步手机计步 ${exactSteps.toLocaleString('en-US')} 步`);
      }
    };

    const unsub = subscribeNativeSteps({
      onPermission: (granted) => {
        setHasPerm(granted);
        if (granted) {
          showToast('已授权手机计步');
          if (formRef.current.recordDate === localDateStr(new Date())) {
            applySyncedSteps(getTodayNativeSteps(), false);
          }
        } else {
          showToast('未获得计步权限', false);
        }
      },
      onSteps: (rawSteps) => {
        const isToday = formRef.current.recordDate === localDateStr(new Date());
        if (pendingManualSyncRef.current) {
          pendingManualSyncRef.current = false;
          if (manualSyncTimerRef.current) {
            clearTimeout(manualSyncTimerRef.current);
            manualSyncTimerRef.current = null;
          }
          if (isToday) applySyncedSteps(rawSteps, true);
          return;
        }
        if (!isToday || typeof rawSteps !== 'number' || rawSteps <= 0) return;
        if (formRef.current.steps !== null && !formRef.current.stepsAutoDetected) return;
        const exactSteps = Math.max(0, Math.min(30000, Math.round(rawSteps)));
        if (formRef.current.steps === exactSteps) return;
        setForm((prev) => ({ ...prev, steps: exactSteps, stepsAutoDetected: true }));
      },
    });
    return unsub;
  }, []);

  const updateForm = useCallback((updater) => {
    setForm((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
      draftTimerRef.current = setTimeout(() => {
        draftTimerRef.current = null;
        saveDraft(next.recordDate, logStateToPayload(next));
      }, 400);
      return next;
    });
    setDirty(true);
  }, []);

  const switchDate = async (target) => {
    if (!target || target === form.recordDate) return;
    if (dirty) {
      const ok = await appConfirm(`当前日期还有未保存的改动（草稿已自动保存），确定切换到 ${target}？`, {
        title: '未保存改动',
        confirmText: '仍然切换',
        danger: false,
      });
      if (!ok) return;
      if (draftTimerRef.current) {
        clearTimeout(draftTimerRef.current);
        draftTimerRef.current = null;
      }
      saveDraft(form.recordDate, logStateToPayload(form));
    }
    await loadForDate(target);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = logStateToPayload(form);
      const res = await api.saveRecord(payload);
      if (res && (res.code === 200 || res.status === 200 || !res.code)) {
        if (draftTimerRef.current) {
          clearTimeout(draftTimerRef.current);
          draftTimerRef.current = null;
        }
        clearDraft(form.recordDate);
        setDirty(false);
        setHasRecord(true);
        setSavedAt(new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }));
        showToast('保存成功');
        await loadForDate(form.recordDate);
      } else {
        showToast((res && res.message) || '保存失败', false);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      showToast('保存失败: ' + msg, false);
    } finally {
      setSaving(false);
    }
  };

  const handleSyncSteps = () => {
    if (!hasNativeStepBridge()) {
      showToast('当前环境未检测到计步传感器', false);
      return;
    }
    if (form.recordDate !== localDateStr(new Date())) {
      showToast('仅支持同步当天的实时步数', false);
      return;
    }
    if (!hasStepPermission()) {
      if (requestStepPermission()) showToast('正在请求手机计步权限…');
      return;
    }
    if (refreshNativeSteps()) {
      pendingManualSyncRef.current = true;
      if (manualSyncTimerRef.current) clearTimeout(manualSyncTimerRef.current);
      manualSyncTimerRef.current = setTimeout(() => {
        if (!pendingManualSyncRef.current) return;
        pendingManualSyncRef.current = false;
        manualSyncTimerRef.current = null;
        const fallback = getTodayNativeSteps();
        if (typeof fallback === 'number' && fallback >= 0) {
          const exact = Math.max(0, Math.min(30000, Math.round(fallback)));
          setForm((prev) => ({ ...prev, steps: exact, stepsAutoDetected: true }));
          setDirty(true);
          showToast(`已同步手机计步 ${exact.toLocaleString('en-US')} 步`);
        } else {
          showToast('未读取到有效步数', false);
        }
      }, 1500);
      return;
    }
    const raw = getTodayNativeSteps();
    if (typeof raw === 'number' && raw >= 0) {
      const exact = Math.max(0, Math.min(30000, Math.round(raw)));
      updateForm((prev) => ({ ...prev, steps: exact, stepsAutoDetected: true }));
      showToast(`已同步手机计步 ${exact.toLocaleString('en-US')} 步`);
    }
  };

  const handleUseYesterdayLunch = () => {
    if (!yesterdayRec?.lunch) {
      showToast('昨天没有午餐记录，先手动记一次', false);
      return;
    }
    updateForm((prev) => ({ ...prev, lunch: yesterdayRec.lunch }));
    showToast('已沿用昨天的午餐');
  };

  const sleepTag = useMemo(
    () => calcSleepTag(form.sleepBedTime, thresholds.green, thresholds.yellow),
    [form.sleepBedTime, thresholds]
  );

  const sleepBadge = useMemo(() => {
    if (sleepTag === 'GREEN') return { cls: 'badge-green', text: '● 未熬夜' };
    if (sleepTag === 'YELLOW') return { cls: 'badge-yellow', text: '● 轻度熬夜' };
    if (sleepTag === 'RED') return { cls: 'badge-red', text: '● 重度熬夜' };
    return { cls: 'badge-muted', text: '● 待记录' };
  }, [sleepTag]);

  const completeness = countLogCompleteness(form);
  const deltaWeightAm = renderDelta(form.weightAm, yesterdayRec?.weight_am, '');
  const deltaWeightPm = renderDelta(form.weightPm, yesterdayRec?.weight_pm, '');
  const deltaWaist = renderDelta(form.waistSize, yesterdayRec?.waist_size, '');
  const deltaSleep = renderDelta(form.sleepDuration, yesterdayRec?.sleep_hours, 'h', true);

  const nightLoss = useMemo(() => {
    const am = parseFloat(form.weightAm);
    const pm = parseFloat(form.weightPm);
    if (isNaN(am) || isNaN(pm)) return null;
    const d = Math.round((pm - am) * 10) / 10;
    let note = '正常';
    if (d < 0.3) note = '偏低 · 留意高钠储水';
    else if (d < 0.4) note = '略低';
    else if (d > 0.9) note = '偏高';
    return { d: d.toFixed(1), note };
  }, [form.weightAm, form.weightPm]);

  const isToday = form.recordDate === localDateStr(new Date());
  const nativeStepsAvailable = isToday && hasNativeStepBridge();
  const sliderVal =
    form.steps === null
      ? prevSteps === null
        ? 0
        : Math.max(0, Math.min(20000, Math.round(prevSteps / 500) * 500))
      : Math.max(0, Math.min(20000, Math.round(form.steps / 500) * 500));

  return (
    <div class="space-y-2.5 pb-16">
      {/* 顶部日期与完成度 */}
      <div class="flex justify-between items-center gap-2">
        <div class="flex items-center gap-2">
          <input
            type="date"
            id="input-date"
            readOnly
            value={form.recordDate}
            onChange={(e) => switchDate(e.currentTarget.value)}
            class="bg-white border border-[#DCE4EE] text-[#162032] text-xs font-mono font-medium rounded-lg px-3 py-1.5 w-[138px] outline-none focus:border-[#2F639D] transition-colors"
          />
          <span
            id="log-count"
            class={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
              completeness >= 6
                ? 'bg-[#EBF7F0] border-[#C6E6D3] text-[#236B43]'
                : 'bg-[#EEF3F8] border-[#DCE4EE] text-[#4B5B70]'
            }`}
          >
            已记 {completeness}/6
          </span>
        </div>
        <button
          type="button"
          id="btn-today-date"
          onClick={() => switchDate(localDateStr(new Date()))}
          class="text-[11px] font-medium text-[#2F639D] bg-white border border-[#DCE4EE] hover:border-[#9BBCE0] hover:bg-[#EBF2FC]/60 px-3 py-1.5 rounded-lg transition-all active:scale-95 font-mono"
        >
          今日
        </button>
      </div>

      {/* 昨晚睡眠 + 晨光 */}
      <Card
        title="昨晚睡眠"
        icon="moon"
        right={<span id="sleepTagBadge" class={`${sleepBadge.cls} text-[10px]`}>{sleepBadge.text}</span>}
      >
        <div class="flex items-center gap-4">
          <div class="flex items-baseline gap-1 shrink-0">
            <input
              type="number"
              step="0.1"
              id="sleepDuration"
              placeholder="--"
              value={form.sleepDuration}
              onInput={(e) => updateForm({ sleepDuration: e.currentTarget.value })}
              class="text-3xl font-bold font-mono text-[#162032] placeholder-[#CBD5E1] w-[72px] outline-none bg-transparent border-b border-[#DCE4EE] focus:border-[#2F639D] pb-0.5 transition-colors tabular-nums"
            />
            <span class="text-sm font-mono font-medium text-[#8494A7]">h</span>
          </div>
          <div class="flex-1 min-w-0 flex flex-col gap-1.5">
            <label class="flex items-center gap-2 text-[10px] font-mono text-[#8494A7]">
              <span class="shrink-0 w-7">入睡</span>
              <input
                type="time"
                id="sleepBedTime"
                readOnly
                placeholder="--:--"
                value={form.sleepBedTime}
                onInput={(e) => {
                  const bed = e.currentTarget.value;
                  updateForm((prev) => ({
                    ...prev,
                    sleepBedTime: bed,
                    sleepDuration: bed && prev.sleepWakeTime ? calcSleepDuration(bed, prev.sleepWakeTime) : prev.sleepDuration,
                  }));
                }}
                class="flex-1 min-w-0 w-0 border-b border-[#DCE4EE] focus:border-[#2F639D] py-0.5 text-[11px] font-mono font-medium text-[#162032] outline-none bg-transparent transition-colors"
              />
            </label>
            <label class="flex items-center gap-2 text-[10px] font-mono text-[#8494A7]">
              <span class="shrink-0 w-7">起床</span>
              <input
                type="time"
                id="sleepWakeTime"
                readOnly
                placeholder="--:--"
                value={form.sleepWakeTime}
                onInput={(e) => {
                  const wake = e.currentTarget.value;
                  updateForm((prev) => ({
                    ...prev,
                    sleepWakeTime: wake,
                    sleepDuration: prev.sleepBedTime && wake ? calcSleepDuration(prev.sleepBedTime, wake) : prev.sleepDuration,
                  }));
                }}
                class="flex-1 min-w-0 w-0 border-b border-[#DCE4EE] focus:border-[#2F639D] py-0.5 text-[11px] font-mono font-medium text-[#162032] outline-none bg-transparent transition-colors"
              />
            </label>
          </div>
        </div>

        <div class="mt-2.5 pt-2 border-t border-[#EDF2F7] flex items-center justify-between gap-2">
          <div id="diff-sleep" class="min-w-0 truncate text-[10px] text-[#8494A7] font-mono font-medium">
            {deltaSleep ? <span class={deltaSleep.cls}>较昨 {deltaSleep.text}</span> : <span>较昨 --</span>}
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <span class="text-[10px] font-mono text-[#4B5B70]" title="起床后 1h 内户外采光">晨光</span>
            <PillGroup
              variant="seg"
              allowDeselect
              options={MORNING_LIGHT_OPTIONS}
              value={form.morningLight === true ? 'yes' : form.morningLight === false ? 'no' : null}
              onChange={(val) =>
                updateForm({ morningLight: val === 'yes' ? true : val === 'no' ? false : null })
              }
            />
          </div>
        </div>
      </Card>

      {/* 体征三联卡：睡前体重 + 空腹体重 + 腰围 */}
      <Card
        title="体征测量"
        icon="scale"
        right={
          nightLoss ? (
            <span class="text-[10px] font-mono text-[#2F639D] bg-[#EBF2FC] px-2 py-0.5 rounded-full border border-[#C5D8EE]">
              排水 {nightLoss.d}kg · {nightLoss.note}
            </span>
          ) : (
            <span class="text-[10px] font-mono text-[#8494A7]">睡前 · 空腹 · 腰围</span>
          )
        }
      >
        <div class="grid grid-cols-3 gap-2.5 divide-x divide-[#EDF2F7]">
          <div class="min-w-0">
            <p class="text-[10px] font-mono text-[#8494A7] tracking-wider mb-1.5 truncate">睡前体重</p>
            <div class="flex items-baseline gap-1">
              <input
                type="number"
                step="0.1"
                id="input-weight-pm"
                placeholder="--"
                value={form.weightPm}
                onInput={(e) => updateForm({ weightPm: e.currentTarget.value })}
                class="text-xl font-bold font-mono text-[#162032] w-full min-w-0 outline-none bg-transparent placeholder-[#CBD5E1] border-b border-[#DCE4EE] focus:border-[#2F639D] pb-0.5 transition-colors tabular-nums"
              />
              <span class="text-[10px] font-mono font-medium text-[#8494A7] shrink-0 pb-0.5">kg</span>
            </div>
            <div id="diff-weight-pm" class="mt-1.5 text-[9px] text-[#8494A7] font-mono font-medium flex items-center justify-between gap-1">
              {deltaWeightPm ? <span class={deltaWeightPm.cls}>{deltaWeightPm.text}</span> : <span>{form.weightPm ? '已记' : '待称'}</span>}
              <span class="text-[#A6B3C2]">晚测</span>
            </div>
          </div>

          <div class="min-w-0 pl-2.5">
            <p class="text-[10px] font-mono text-[#8494A7] tracking-wider mb-1.5 truncate">空腹体重</p>
            <div class="flex items-baseline gap-1">
              <input
                type="number"
                step="0.1"
                id="input-weight-am"
                placeholder="--"
                value={form.weightAm}
                onInput={(e) => updateForm({ weightAm: e.currentTarget.value })}
                class="text-xl font-bold font-mono text-[#162032] w-full min-w-0 outline-none bg-transparent placeholder-[#CBD5E1] border-b border-[#DCE4EE] focus:border-[#2F639D] pb-0.5 transition-colors tabular-nums"
              />
              <span class="text-[10px] font-mono font-medium text-[#8494A7] shrink-0 pb-0.5">kg</span>
            </div>
            <div id="diff-weight-am" class="mt-1.5 text-[9px] text-[#8494A7] font-mono font-medium flex items-center justify-between gap-1">
              {deltaWeightAm ? <span class={deltaWeightAm.cls}>{deltaWeightAm.text}</span> : <span>昨 --</span>}
              <span class="text-[#A6B3C2]">晨测</span>
            </div>
          </div>

          <div class="min-w-0 pl-2.5">
            <p class="text-[10px] font-mono text-[#8494A7] tracking-wider mb-1.5 truncate">腰围</p>
            <div class="flex items-baseline gap-1">
              <input
                type="number"
                step="0.1"
                id="input-waist"
                placeholder="--"
                value={form.waistSize}
                onInput={(e) => updateForm({ waistSize: e.currentTarget.value })}
                class="text-xl font-bold font-mono text-[#162032] w-full min-w-0 outline-none bg-transparent placeholder-[#CBD5E1] border-b border-[#DCE4EE] focus:border-[#2F639D] pb-0.5 transition-colors tabular-nums"
              />
              <span class="text-[10px] font-mono font-medium text-[#8494A7] shrink-0 pb-0.5">cm</span>
            </div>
            <div id="diff-waist" class="mt-1.5 text-[9px] text-[#8494A7] font-mono font-medium flex items-center justify-between gap-1">
              {deltaWaist ? <span class={deltaWaist.cls}>{deltaWaist.text}</span> : <span>昨 --</span>}
              <span class="text-[#A6B3C2]">标准</span>
            </div>
          </div>
        </div>
      </Card>

      {/* 步数卡 */}
      <Card
        title="步数"
        icon="steps"
        right={
          <div class="flex items-baseline gap-1.5">
            {nativeStepsAvailable && hasPerm && form.stepsAutoDetected && (
              <span class="text-[10px] font-mono px-1.5 py-0.5 rounded border border-[#C5D8EE] text-[#2F639D] bg-[#EBF2FC] leading-none">
                手机计步
              </span>
            )}
            <span id="steps-value" class="text-xl font-bold text-[#162032] leading-none font-mono tracking-tighter tabular-nums">
              {form.steps === null ? '--' : form.steps.toLocaleString('en-US')}
            </span>
            <span class="text-[10px] font-medium text-[#8494A7] font-mono">步</span>
          </div>
        }
      >
        <div class="space-y-2">
          <input
            type="range"
            id="input-steps"
            min="0"
            max="20000"
            step="500"
            value={sliderVal}
            onInput={(e) => {
              const v = Number(e.currentTarget.value);
              const next = isNaN(v) ? null : Math.max(0, Math.min(20000, Math.round(v / 500) * 500));
              updateForm({ steps: next, stepsAutoDetected: false });
            }}
            class="ht-range w-full cursor-pointer"
          />
          <div class="pt-1.5 border-t border-[#EDF2F7] flex items-center justify-between text-xs">
            <span id="steps-meta" class="text-[11px] font-mono text-[#8494A7] truncate">
              昨 <span class="font-medium text-[#4B5B70]">{prevSteps === null ? '--' : prevSteps.toLocaleString('en-US')}</span> · 7日均{' '}
              <span class="font-medium text-[#4B5B70]">{avgSteps7d === null ? '--' : avgSteps7d.toLocaleString('en-US')}</span> 步
            </span>
            <div class="flex items-center gap-1.5 shrink-0 ml-2">
              {nativeStepsAvailable && (
                <button
                  type="button"
                  onClick={handleSyncSteps}
                  class="text-[10px] font-mono text-[#2F639D] bg-[#EBF2FC] hover:bg-[#DCEAF9] px-2 py-0.5 rounded border border-[#C5D8EE] transition-colors"
                >
                  {hasPerm ? '同步' : '授权'}
                </button>
              )}
              <button
                type="button"
                onClick={() => updateForm({ steps: null, stepsAutoDetected: false })}
                class="text-[10px] font-mono text-[#8494A7] hover:text-[#4B5B70] hover:bg-[#EEF3F8] px-2.5 py-0.5 rounded border border-[#DCE4EE] transition-colors"
              >
                留空
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* 午餐结构化 */}
      <LunchSection
        lunch={form.lunch}
        yesterdayLunch={yesterdayRec?.lunch}
        onChange={(lunch) => updateForm({ lunch })}
        onUseYesterday={handleUseYesterdayLunch}
      />

      {/* 专项生理打卡 */}
      <BiohackSection
        exercise={form.exercise}
        concerta={form.concerta}
        coldShower={form.coldShower}
        onExerciseChange={(exercise) => updateForm({ exercise })}
        onConcertaChange={(concerta) => updateForm({ concerta })}
        onColdShowerChange={(coldShower) => updateForm({ coldShower })}
      />

      {/* 身体感受与自由记录 */}
      <Card
        title="身体感受与自由记录"
        icon="note"
        right={
          <div class="flex items-center gap-2">
            {form.journalText.trim().length > 0 && (
              <button
                type="button"
                onClick={async () => {
                  const ok = await appConfirm('确定清空自由记录吗？', {
                    title: '清空自由记录',
                    confirmText: '清空',
                    danger: true,
                  });
                  if (ok) {
                    updateForm({ journalText: '' });
                    requestAnimationFrame(resizeJournal);
                  }
                }}
                class="text-[10px] font-mono text-[#8494A7] hover:text-[#B43446] hover:bg-[#FDEEEF] px-2 py-0.5 rounded border border-[#DCE4EE] transition-colors"
              >
                清空
              </button>
            )}
            <span class="text-[10px] font-mono text-[#4B5B70] bg-[#EEF3F8] border border-[#DCE4EE] px-2 py-0.5 rounded">
              饮食已结构化
            </span>
          </div>
        }
      >
        <textarea
          ref={journalRef}
          id="input-journal"
          rows={2}
          value={form.journalText}
          onFocus={() => {
            const mc = document.getElementById('main-content');
            if (mc) mc.style.paddingBottom = '96px';
            setTimeout(() => journalRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);
          }}
          onBlur={() => {
            const mc = document.getElementById('main-content');
            if (mc) mc.style.paddingBottom = '';
          }}
          onInput={(e) => {
            updateForm({ journalText: e.currentTarget.value });
            resizeJournal();
          }}
          placeholder="如：今天状态还行，下午 3 点有点困，喝了杯水走动一下缓过来了…"
          class="w-full text-xs text-[#162032] placeholder-[#A6B3C2] bg-[#F4F7FA]/60 border border-[#DCE4EE] rounded-lg p-2.5 outline-none focus:bg-white focus:border-[#2F639D] transition-all resize-none leading-relaxed"
        />
      </Card>

      {/* 吸底保存条 */}
      <div
        id="save-bar"
        class="sticky bottom-0 -mx-4 -mb-4 px-4 py-2.5 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] z-10"
      >
        <div class="flex items-center justify-between gap-3">
          <div class="min-w-0 flex-1 flex items-center gap-1.5 text-xs text-[#4B5B70] font-mono">
            <span
              class={`w-2 h-2 rounded-full shrink-0 ${
                dirty ? 'bg-[#D9822B] animate-pulse' : hasRecord ? 'bg-[#2E8B57]' : 'bg-[#CBD5E1]'
              }`}
            />
            <span class="truncate">
              {dirty ? '未保存' : hasRecord ? `已同步落库${savedAt ? ` (${savedAt})` : ''}` : '未修改'}
            </span>
          </div>
          <div class="flex items-center gap-2 shrink-0 font-mono">
            <button
              type="button"
              onClick={() => loadForDate(form.recordDate)}
              class="text-xs px-3 py-1.5 rounded-lg border border-[#DCE4EE] hover:border-[#9BBCE0] hover:bg-[#F4F7FA] text-[#4B5B70] transition-colors"
            >
              重置
            </button>
            <button
              type="button"
              id="btn-save-log"
              disabled={saving}
              onClick={handleSave}
              class="text-xs px-4 py-1.5 rounded-lg bg-[#2F639D] hover:bg-[#244F80] disabled:opacity-60 text-white font-semibold transition-colors"
            >
              {saving ? '保存中…' : '保存'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
