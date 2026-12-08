import { useEffect, useRef } from 'preact/hooks';

let defaultsApplied = false;

function ensureChartDefaults() {
  if (defaultsApplied || typeof Chart === 'undefined' || !Chart.defaults) return;
  defaultsApplied = true;
  Chart.defaults.font.family = "'JetBrains Mono', 'Cascadia Code', monospace";
  Chart.defaults.font.size = 10;
  Chart.defaults.color = '#8494A7';
  const tip = Chart.defaults.plugins?.tooltip;
  if (tip) {
    tip.backgroundColor = '#162032';
    tip.titleColor = '#FFFFFF';
    tip.bodyColor = '#D6E1EE';
    tip.borderColor = 'rgba(187, 209, 234, 0.25)';
    tip.borderWidth = 1;
    tip.padding = 10;
    tip.cornerRadius = 8;
    tip.titleFont = { family: "'JetBrains Mono', monospace", weight: '600', size: 11 };
    tip.bodyFont = { family: "'JetBrains Mono', monospace", size: 10 };
  }
}

/**
 * 构造纵向渐变填充色
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} rgbaTop
 * @param {number} [height]
 */
export function createAreaGradient(ctx, rgbaTop, height = 160) {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  const zeroAlpha = rgbaTop.replace(/[\d.]+\)$/, '0)');
  grad.addColorStop(0, rgbaTop);
  grad.addColorStop(1, zeroAlpha);
  return grad;
}

/**
 * 统一 Chart.js Preact 封装：自动销毁旧实例与响应式重建
 * @param {{
 *   buildConfig: (ctx: CanvasRenderingContext2D) => any,
 *   deps: any[],
 *   className?: string,
 *   style?: any,
 *   onChartInstance?: (chart: any) => void,
 * }} props
 */
export function ChartCanvas({ buildConfig, deps, className = '', style, onChartInstance }) {
  /** @type {{ current: HTMLCanvasElement | null }} */
  const canvasRef = useRef(null);
  /** @type {{ current: any }} */
  const chartRef = useRef(null);
  const buildRef = useRef(buildConfig);
  const instanceCbRef = useRef(onChartInstance);
  buildRef.current = buildConfig;
  instanceCbRef.current = onChartInstance;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof Chart === 'undefined') return undefined;

    ensureChartDefaults();

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }
    const existing = Chart.getChart ? Chart.getChart(canvas) : null;
    if (existing) existing.destroy();

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const cfg = buildRef.current(ctx);
    if (!cfg) return undefined;

    const instance = new Chart(ctx, cfg);
    chartRef.current = instance;
    instanceCbRef.current?.(instance);

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
      instanceCbRef.current?.(null);
    };
  }, deps);

  return <canvas ref={canvasRef} class={className} style={style} />;
}
