import { CollapsibleCard } from '../../ui/Card.jsx';
import { ChipGroup, PillGroup } from '../../ui/Segmented.jsx';
import { formatLunchSummary, LUNCH_OPTIONS } from './log-model.js';

/**
 * 午餐结构化折叠卡（只记午饭，支持沿用昨天）
 * @param {{
 *   lunch: any,
 *   yesterdayLunch: any,
 *   onChange: (nextLunch: any) => void,
 *   onUseYesterday: () => void,
 * }} props
 */
export function LunchSection({ lunch, yesterdayLunch, onChange, onUseYesterday }) {
  const summary = lunch ? formatLunchSummary(lunch) : '今天还没记午餐';
  const yesterdaySummary = yesterdayLunch ? formatLunchSummary(yesterdayLunch) : '--';
  const current = lunch || { eaten: '', protein: [], protein_g: 0, staple: '', carb_g: '', cooking: '' };
  const skipped = current.eaten === 'skipped';

  const patch = (fields) => {
    onChange({
      ...current,
      eaten: current.eaten || 'eaten',
      ...fields,
    });
  };

  return (
    <CollapsibleCard
      title="午餐"
      subtitle={summary}
      icon="utensils"
      headerRight={
        <button
          type="button"
          onClick={onUseYesterday}
          class="text-[10px] font-mono font-medium text-[#2F639D] bg-[#EBF2FC] border border-[#C5D8EE] hover:bg-[#DCEAF9] px-2.5 py-1 rounded-lg transition-colors active:scale-95"
        >
          沿用昨天
        </button>
      }
    >
      <div class="space-y-2">
        <p class="text-[10px] text-[#8494A7] font-mono">只记午饭 · 用于观察 13:00–15:00 状态，不必逐餐记账</p>

        <div class="flex items-center justify-between gap-2">
          <span class="text-[10px] font-medium text-[#4B5B70] shrink-0 w-[52px]">吃了吗</span>
          <PillGroup
            className="flex-1"
            options={LUNCH_OPTIONS.eaten}
            value={current.eaten}
            onChange={(val) => onChange({ ...current, eaten: val })}
          />
        </div>

        {!skipped && (
          <>
            <div class="flex items-start justify-between gap-2">
              <span class="text-[10px] font-medium text-[#4B5B70] shrink-0 w-[52px] pt-1">蛋白来源</span>
              <ChipGroup
                className="flex-1"
                options={LUNCH_OPTIONS.protein}
                values={current.protein}
                onChange={(protein) => patch({ protein })}
              />
            </div>

            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] font-medium text-[#4B5B70] shrink-0 w-[52px]">蛋白量</span>
              <PillGroup
                className="flex-1"
                options={LUNCH_OPTIONS.proteinG}
                value={current.protein_g}
                onChange={(protein_g) => patch({ protein_g })}
              />
            </div>

            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] font-medium text-[#4B5B70] shrink-0 w-[52px]">主食</span>
              <PillGroup
                className="flex-1"
                options={LUNCH_OPTIONS.staple}
                value={current.staple}
                onChange={(staple) => patch({ staple })}
              />
            </div>

            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] font-medium text-[#4B5B70] shrink-0 w-[52px]">碳水</span>
              <PillGroup
                className="flex-1"
                options={LUNCH_OPTIONS.carbG}
                value={current.carb_g}
                onChange={(carb_g) => patch({ carb_g })}
              />
            </div>

            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] font-medium text-[#4B5B70] shrink-0 w-[52px]">烹饪</span>
              <PillGroup
                className="flex-1"
                options={LUNCH_OPTIONS.cooking}
                value={current.cooking}
                onChange={(cooking) => patch({ cooking })}
              />
            </div>
          </>
        )}

        <div class="mt-1 pt-2 border-t border-[#EDF2F7] text-[10px] text-[#8494A7] font-mono truncate">
          昨天：{yesterdaySummary}
        </div>
      </div>
    </CollapsibleCard>
  );
}
