import { CollapsibleCard } from '../../ui/Card.jsx';
import { ChipGroup, PillGroup } from '../../ui/Segmented.jsx';
import {
  COMPENSATION_OPTIONS,
  CS_DURATION_PRESETS,
  CS_FEELING_OPTIONS,
  CS_TIMING_PRESETS,
  EXERCISE_INTENSITY_OPTIONS,
  EXERCISE_TYPE_OPTIONS,
  EXERCISE_TYPE_ORDER,
  SIDE_EFFECT_OPTIONS,
} from './log-model.js';

function Switch({ id, checked, onChange }) {
  return (
    <label class="relative inline-flex items-center cursor-pointer">
      <input
        type="checkbox"
        id={id}
        checked={checked}
        onChange={(e) => onChange(e.currentTarget.checked)}
        class="sr-only peer"
      />
      <div class="w-8 h-4 bg-[#DCE4EE] rounded-full peer peer-checked:bg-[#2F639D] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3.5 after:transition-all peer-checked:after:translate-x-full" />
    </label>
  );
}

/**
 * 专项生理打卡折叠面板（运动 · 专注达 · 冷水澡）
 * @param {{
 *   exercise: any,
 *   concerta: any,
 *   coldShower: any,
 *   onExerciseChange: (next: any) => void,
 *   onConcertaChange: (next: any) => void,
 *   onColdShowerChange: (next: any) => void,
 * }} props
 */
export function BiohackSection({
  exercise,
  concerta,
  coldShower,
  onExerciseChange,
  onConcertaChange,
  onColdShowerChange,
}) {
  const activeLabels = [];
  if (exercise.types.length > 0) activeLabels.push('运动');
  if (concerta.taken) activeLabels.push('专注达');
  if (coldShower.enabled) activeLabels.push('冷水澡');
  const subtitle = activeLabels.length > 0 ? `已打卡：${activeLabels.join(' · ')}` : '运动 · 专注达 · 冷水澡';

  const toggleExType = (val) => {
    const exists = exercise.types.includes(val);
    const next = exists ? exercise.types.filter((t) => t !== val) : [...exercise.types, val];
    next.sort((a, b) => EXERCISE_TYPE_ORDER.indexOf(a) - EXERCISE_TYPE_ORDER.indexOf(b));
    onExerciseChange({ ...exercise, types: next });
  };

  return (
    <CollapsibleCard title="专项生理打卡" subtitle={subtitle} icon="activity">
      <div class="space-y-4">
        {/* 1. 运动训练 */}
        <div class="space-y-2.5 pb-3 border-b border-[#EDF2F7]">
          <span class="text-xs font-medium text-[#162032] block">运动训练</span>
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onExerciseChange({ ...exercise, types: [] })}
              class={`pill-btn ${exercise.types.length === 0 ? 'active' : ''}`}
            >
              无运动
            </button>
            {EXERCISE_TYPE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggleExType(opt.value)}
                class={`pill-btn ${exercise.types.includes(opt.value) ? 'active' : ''}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p class="text-[10px] text-[#8494A7] font-mono">有氧与力量可同时选中；点「无运动」清空</p>

          {exercise.types.length > 0 && (
            <div class="space-y-2 pt-1">
              <div class="flex items-center justify-between text-xs text-[#4B5B70]">
                <span>强度:</span>
                <PillGroup
                  options={EXERCISE_INTENSITY_OPTIONS}
                  value={exercise.intensity}
                  onChange={(intensity) => onExerciseChange({ ...exercise, intensity })}
                />
              </div>
              <div class="flex space-x-2 text-xs">
                <div class="flex items-center space-x-1">
                  <input
                    type="number"
                    placeholder="40"
                    value={exercise.duration}
                    onInput={(e) => onExerciseChange({ ...exercise, duration: e.currentTarget.value })}
                    class="w-16 border border-[#DCE4EE] bg-[#F4F7FA] focus:bg-white rounded-lg px-2.5 py-1.5 outline-none font-bold font-mono text-center text-[#162032] focus:border-[#2F639D] transition-colors"
                  />
                  <span class="text-xs text-[#8494A7] font-mono">分</span>
                </div>
                <input
                  type="text"
                  placeholder="备注，如 骑行3km / 腿部深蹲"
                  value={exercise.items}
                  onInput={(e) => onExerciseChange({ ...exercise, items: e.currentTarget.value })}
                  class="flex-1 border border-[#DCE4EE] bg-[#F4F7FA] focus:bg-white rounded-lg px-2.5 py-1.5 outline-none font-mono text-xs placeholder-[#A6B3C2] text-[#162032] focus:border-[#2F639D] transition-colors"
                />
              </div>
            </div>
          )}
        </div>

        {/* 2. 专注达服药追踪 */}
        <div class="space-y-2.5 pb-3 border-b border-[#EDF2F7]">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-[#162032]">专注达服药追踪</span>
            <Switch
              id="concertaEnabled"
              checked={concerta.taken}
              onChange={(taken) => onConcertaChange({ ...concerta, taken })}
            />
          </div>

          {concerta.taken && (
            <div class="space-y-2.5 pt-1">
              <div class="grid grid-cols-2 gap-2 text-xs font-mono">
                <div class="flex items-center space-x-1.5">
                  <span class="text-[#4B5B70] shrink-0">时间:</span>
                  <input
                    type="time"
                    readOnly
                    value={concerta.time}
                    onInput={(e) => onConcertaChange({ ...concerta, time: e.currentTarget.value })}
                    onChange={(e) => onConcertaChange({ ...concerta, time: e.currentTarget.value })}
                    class="border border-[#DCE4EE] bg-[#F4F7FA] focus:bg-white rounded-lg px-2.5 py-1.5 outline-none focus:border-[#2F639D] text-xs font-mono text-[#162032] w-full transition-colors"
                  />
                </div>
                <div class="flex items-center space-x-1.5">
                  <span class="text-[#4B5B70] shrink-0">剂量:</span>
                  <select
                    value={concerta.dose}
                    onChange={(e) => onConcertaChange({ ...concerta, dose: e.currentTarget.value })}
                    class="border border-[#DCE4EE] bg-[#F4F7FA] focus:bg-white rounded-lg px-2.5 py-1.5 outline-none focus:border-[#2F639D] text-xs font-mono text-[#162032] w-full transition-colors"
                  >
                    <option value="18">18mg</option>
                    <option value="36">36mg</option>
                    <option value="54">54mg</option>
                  </select>
                </div>
              </div>

              <div class="space-y-1">
                <div class="flex justify-between text-xs text-[#4B5B70] font-mono">
                  <span>工作启动力:</span>
                  <span class="font-bold text-[#2F639D]">{concerta.focusWork}分</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={concerta.focusWork}
                  onInput={(e) => onConcertaChange({ ...concerta, focusWork: Number(e.currentTarget.value) })}
                  class="ht-range w-full cursor-pointer"
                />
              </div>

              <div class="space-y-1">
                <span class="text-[10px] text-[#8494A7] font-mono block">副作用表现:</span>
                <ChipGroup
                  options={SIDE_EFFECT_OPTIONS}
                  values={concerta.sideEffects}
                  onChange={(sideEffects) => onConcertaChange({ ...concerta, sideEffects })}
                />
              </div>

              <div class="space-y-1">
                <span class="text-[10px] text-[#8494A7] font-mono block">晚间代偿手段:</span>
                <ChipGroup
                  options={COMPENSATION_OPTIONS}
                  values={concerta.compensations}
                  onChange={(compensations) => onConcertaChange({ ...concerta, compensations })}
                />
              </div>
            </div>
          )}
        </div>

        {/* 3. 冷水澡刺激 */}
        <div class="space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-[#162032]">冷水澡刺激</span>
            <Switch
              id="coldShowerEnabled"
              checked={coldShower.enabled}
              onChange={(enabled) => onColdShowerChange({ ...coldShower, enabled })}
            />
          </div>

          {coldShower.enabled && (
            <div class="space-y-2.5 pt-1 font-mono">
              <div class="space-y-1.5">
                <div class="flex items-center justify-between text-xs text-[#4B5B70]">
                  <span>时段:</span>
                  <input
                    type="time"
                    readOnly
                    value={coldShower.timing}
                    onInput={(e) => onColdShowerChange({ ...coldShower, timing: e.currentTarget.value })}
                    onChange={(e) => onColdShowerChange({ ...coldShower, timing: e.currentTarget.value })}
                    class="border border-[#DCE4EE] bg-[#F4F7FA] focus:bg-white rounded-lg px-2.5 py-1 text-xs font-mono font-medium outline-none focus:border-[#2F639D] transition-colors"
                  />
                </div>
                <PillGroup
                  className="justify-end"
                  options={CS_TIMING_PRESETS}
                  value={coldShower.timing}
                  onChange={(timing) => onColdShowerChange({ ...coldShower, timing })}
                />
              </div>

              <div class="space-y-1.5">
                <div class="flex items-center justify-between text-xs text-[#4B5B70]">
                  <span>时长:</span>
                  <div class="flex items-center space-x-1">
                    <input
                      type="number"
                      min="5"
                      max="900"
                      step="5"
                      value={coldShower.duration}
                      onInput={(e) => onColdShowerChange({ ...coldShower, duration: e.currentTarget.value })}
                      onBlur={(e) => {
                        const d = parseInt(e.currentTarget.value, 10);
                        onColdShowerChange({ ...coldShower, duration: Number.isFinite(d) && d > 0 ? d : 60 });
                      }}
                      class="w-16 border border-[#DCE4EE] bg-[#F4F7FA] focus:bg-white rounded-lg px-2 py-1 text-center font-bold text-[#162032] outline-none focus:border-[#2F639D] transition-colors"
                    />
                    <span class="text-xs text-[#8494A7] font-mono">秒</span>
                  </div>
                </div>
                <PillGroup
                  className="justify-end"
                  options={CS_DURATION_PRESETS}
                  value={Number(coldShower.duration)}
                  onChange={(duration) => onColdShowerChange({ ...coldShower, duration })}
                />
              </div>

              <div class="flex items-center justify-between text-xs text-[#4B5B70]">
                <span>水温(估):</span>
                <div class="flex items-center space-x-1">
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="40"
                    placeholder="--"
                    value={coldShower.waterTemp}
                    onInput={(e) => onColdShowerChange({ ...coldShower, waterTemp: e.currentTarget.value })}
                    class="w-16 border border-[#DCE4EE] bg-[#F4F7FA] focus:bg-white rounded-lg px-2 py-1 text-center font-bold text-[#162032] outline-none focus:border-[#2F639D] transition-colors"
                  />
                  <span class="text-xs text-[#8494A7] font-mono">℃</span>
                </div>
              </div>

              <div class="space-y-1">
                <span class="text-[10px] text-[#8494A7] font-mono block">即刻体感:</span>
                <PillGroup
                  options={CS_FEELING_OPTIONS}
                  value={coldShower.feeling}
                  onChange={(feeling) => onColdShowerChange({ ...coldShower, feeling })}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </CollapsibleCard>
  );
}
