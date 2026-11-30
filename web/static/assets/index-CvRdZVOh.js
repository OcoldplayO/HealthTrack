(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))a(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&a(r)}).observe(document,{childList:!0,subtree:!0});function n(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function a(s){if(s.ep)return;s.ep=!0;const o=n(s);fetch(s.href,o)}})();function Rs(){let t=document.getElementById("toast");t||(t=document.createElement("div"),t.id="toast",t.className="fixed top-5 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 opacity-0 pointer-events-none -translate-y-4",t.innerHTML=`
      <div id="toast-body" class="bg-neutral-900/90 backdrop-blur-md text-white px-4 py-2 rounded-lg shadow-md flex items-center space-x-2 text-xs font-mono font-medium">
        <span id="toast-icon">✓</span>
        <span id="toast-msg">操作成功</span>
      </div>
    `,document.body.appendChild(t))}function $(t,e=!0){const n=document.getElementById("toast"),a=document.getElementById("toast-icon"),s=document.getElementById("toast-msg");!n||!a||!s||(a.innerText=e?"✓":"✕",s.innerText=t,n.classList.remove("opacity-0","-translate-y-4","pointer-events-none"),n.classList.add("opacity-100","translate-y-0"),setTimeout(()=>{n.classList.remove("opacity-100","translate-y-0"),n.classList.add("opacity-0","-translate-y-4","pointer-events-none")},2200))}const Ps="";class Le extends Error{constructor(e,n=0,a=0){super(e),this.name="ApiError",this.status=n,this.code=a}}async function O(t,e={}){const n=`${Ps}${t}`,a=typeof FormData<"u"&&e.body instanceof FormData,s=typeof Blob<"u"&&e.body instanceof Blob,o={};e.headers&&typeof e.headers=="object"&&!Array.isArray(e.headers)&&Object.assign(o,e.headers);const r=Object.keys(o).some(u=>u.toLowerCase()==="content-type");!a&&!s&&!r&&e.body!==void 0&&(o["Content-Type"]="application/json");const i=await fetch(n,{...e,headers:o}),c=(i.headers.get("content-type")||"").includes("application/json");if(!i.ok){let u=`HTTP Error ${i.status}`,x=0;if(c)try{const h=await i.json();u=h.message||h.error||u,typeof h.code=="number"&&(x=h.code)}catch{}throw new Le(u,i.status,x)}if(c){const u=await i.json();if(u&&typeof u=="object"&&typeof u.code=="number"&&u.code!==200)throw new Le(u.message||"请求失败",i.status,u.code);return u}return await i.text()}const M={getHistoryRecords:(t,e)=>O(`/api/v1/records/history?start_date=${encodeURIComponent(t)}&end_date=${encodeURIComponent(e)}`),saveRecord:t=>O("/api/v1/records",{method:"POST",body:JSON.stringify(t)}),getConfig:()=>O("/api/config"),saveConfig:t=>O("/api/config",{method:"POST",body:JSON.stringify(t)}),testAIConfig:t=>O("/api/config/test",{method:"POST",body:JSON.stringify(t)}),saveSleepThresholds:t=>O("/api/config/sleep",{method:"POST",body:JSON.stringify(t)}),saveSummaryScoreBands:t=>O("/api/config/summary",{method:"POST",body:JSON.stringify({score_bands:t})}),checkInsightPeriod:(t,e,n=-new Date().getTimezoneOffset())=>O(`/api/v1/insights/period?range_days=${t}&end_date=${encodeURIComponent(e)}&tz_offset=${n}`),getInsightHistory:(t={})=>{const e=new URLSearchParams(t).toString();return O(`/api/v1/insights${e?"?"+e:""}`)},getInsightDetail:t=>O(`/api/v1/insights/${encodeURIComponent(String(t))}`),deleteInsight:t=>O(`/api/v1/insights/${encodeURIComponent(String(t))}`,{method:"DELETE"}),batchDeleteInsights:t=>O("/api/v1/insights/batch-delete",{method:"POST",body:JSON.stringify({ids:t})}),checkComparePeriod:(t,e,n=-new Date().getTimezoneOffset())=>O(`/api/v1/insights/compare/period?month_a=${encodeURIComponent(t)}&month_b=${encodeURIComponent(e)}&tz_offset=${n}`),getEveningSummary:t=>O(`/api/v1/evening/summary?date=${encodeURIComponent(t)}`),getEveningSummaries:()=>O("/api/v1/evening/summaries"),saveEveningSummary:t=>O("/api/v1/evening/summary",{method:"POST",body:JSON.stringify(t)}),deleteEveningSummary:t=>O(`/api/v1/evening/summary/${encodeURIComponent(t)}`,{method:"DELETE"}),uploadEveningPhoto:(t,e)=>O(`/api/v1/evening/photo?date=${encodeURIComponent(t)}`,{method:"POST",headers:{"Content-Type":(e==null?void 0:e.type)||"image/jpeg"},body:e}),deletePhoto:t=>O(`/api/v1/evening/photo/${encodeURIComponent(String(t))}`,{method:"DELETE"}),getEveningInsight:t=>O(`/api/v1/evening/insight?date=${encodeURIComponent(t)}`),deleteEveningInsight:t=>O(`/api/v1/evening/insight?date=${encodeURIComponent(t)}`,{method:"DELETE"}),previewImportFile:t=>O("/api/v1/import/preview",{method:"POST",body:t}),previewImportMemo:(t,e)=>O("/api/v1/import/preview",{method:"POST",body:JSON.stringify({memo:t,year_base:e})}),confirmImport:t=>O("/api/v1/import/confirm",{method:"POST",body:JSON.stringify(t)}),getImportBatches:(t=20)=>O(`/api/v1/import/batches?limit=${encodeURIComponent(String(t))}`),getImportBatchDetail:t=>O(`/api/v1/import/batches/${encodeURIComponent(String(t))}`),retryImportBatch:t=>O(`/api/v1/import/batches/${encodeURIComponent(String(t))}/retry`,{method:"POST"}),fetchBlob:async t=>{const e=await fetch(t);if(!e.ok)throw new Le(`HTTP ${e.status}`,e.status);return await e.blob()},probeContentLength:async t=>{try{const e=await fetch(t,{method:"HEAD"});if(!e.ok)return null;const n=Number(e.headers.get("Content-Length"));return Number.isFinite(n)&&n>0?n:null}catch{return null}}};function l(t){return document.getElementById(t)}function b(t){const e=document.getElementById(t);return e instanceof HTMLInputElement?e:null}function ce(t){const e=document.getElementById(t);return e instanceof HTMLTextAreaElement?e:null}function _a(t){const e=document.getElementById(t);return e instanceof HTMLSelectElement?e:null}function nt(t){const e=document.getElementById(t);return e instanceof HTMLButtonElement?e:null}function Kt(t){const e=document.getElementById(t);return e instanceof HTMLCanvasElement?e:null}function Vt(t){const e=document.getElementById(t);return e instanceof HTMLImageElement?e:null}function A(t,e){if(!(t instanceof Element))return null;const n=t.closest(e);return n instanceof HTMLElement?n:null}function Os(t){var o,r,i;t.insertAdjacentHTML("beforeend",`
    <!-- AI 配置与熬夜阈值弹窗 -->
    <div id="settings-modal" class="hidden fixed inset-0 z-[60] bg-neutral-950/40 backdrop-blur-sm p-4 flex items-center justify-center">
      <section class="w-full max-w-sm bg-white rounded-xl border border-neutral-200 shadow-lg overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <div class="flex items-center justify-between px-5 py-4 border-b border-neutral-100">
          <div>
            <h2 id="settings-title" class="font-bold text-neutral-900 text-sm">AI 服务设置</h2>
            <p class="text-[11px] font-mono text-neutral-400 mt-0.5">配置仅保存在本机私有目录</p>
          </div>
          <button id="btn-close-settings" aria-label="关闭设置" class="w-8 h-8 rounded-lg hover:bg-neutral-100 text-neutral-500 transition-colors flex items-center justify-center font-mono">✕</button>
        </div>
        <div class="p-5 space-y-3.5">
          <div>
            <label for="setting-base-url" class="block text-xs font-mono font-medium text-neutral-600 mb-1">API Base URL</label>
            <input id="setting-base-url" type="url" placeholder="https://api.deepseek.com/v1" class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs font-mono outline-none focus:border-neutral-800 transition-colors">
          </div>
          <div>
            <label for="setting-model" class="block text-xs font-mono font-medium text-neutral-600 mb-1">模型名称</label>
            <input id="setting-model" type="text" placeholder="deepseek-chat" class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs font-mono outline-none focus:border-neutral-800 transition-colors">
          </div>
          <div>
            <div class="flex justify-between items-center mb-1">
              <label for="setting-api-key" class="block text-xs font-mono font-medium text-neutral-600">API Key</label>
              <button type="button" id="toggle-api-key" class="text-xs font-mono text-neutral-500 hover:text-neutral-900">显示</button>
            </div>
            <input id="setting-api-key" type="password" autocomplete="off" placeholder="留空则保留当前 API Key" class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-xs font-mono outline-none focus:border-neutral-800 transition-colors">
            <p id="api-key-status" class="text-[10px] font-mono text-neutral-400 mt-1">正在读取配置…</p>
          </div>
          <div class="pt-2 border-t border-neutral-100">
            <div class="flex items-center justify-between mb-1.5">
              <label class="block text-xs font-mono font-medium text-neutral-700">熬夜判定阈值</label>
              <span class="text-[10px] font-mono text-neutral-400">午夜 0 点填 00:00</span>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label for="setting-sleep-green" class="block text-[10px] font-mono text-neutral-500 mb-1">不熬夜截止线</label>
                <input id="setting-sleep-green" type="time" class="w-full border border-neutral-200 rounded-lg px-2.5 py-1.5 text-xs font-mono outline-none focus:border-neutral-800 transition-colors">
              </div>
              <div>
                <label for="setting-sleep-yellow" class="block text-[10px] font-mono text-neutral-500 mb-1">轻度熬夜截止线</label>
                <input id="setting-sleep-yellow" type="time" class="w-full border border-neutral-200 rounded-lg px-2.5 py-1.5 text-xs font-mono outline-none focus:border-neutral-800 transition-colors">
              </div>
            </div>
            <button id="save-sleep-btn" type="button" class="mt-2.5 w-full py-2 rounded-lg bg-neutral-900 text-white font-mono font-medium text-xs hover:bg-neutral-800 transition-colors">保存熬夜阈值</button>
          </div>
          <p id="settings-feedback" class="hidden text-xs font-mono rounded-lg px-3 py-2"></p>
          <div class="grid grid-cols-2 gap-2.5 pt-1">
            <button id="test-config-btn" type="button" class="py-2 rounded-lg border border-neutral-200 text-neutral-700 font-mono font-medium text-xs hover:border-neutral-400 transition-colors">测试连接</button>
            <button id="save-config-btn" type="button" class="py-2 rounded-lg bg-neutral-900 text-white font-mono font-medium text-xs hover:bg-neutral-800 transition-colors">保存配置</button>
          </div>
        </div>
      </section>
    </div>
  `);const n=document.getElementById("settings-modal"),a=document.getElementById("btn-close-settings"),s=document.getElementById("toggle-api-key");document.getElementById("setting-api-key"),n==null||n.addEventListener("click",d=>{d.target===n&&Xe()}),a==null||a.addEventListener("click",Xe),s==null||s.addEventListener("click",()=>{const d=b("setting-api-key");d&&(d.type==="password"?(d.type="text",s.innerText="隐藏"):(d.type="password",s.innerText="显示"))}),(o=document.getElementById("save-config-btn"))==null||o.addEventListener("click",qs),(r=document.getElementById("test-config-btn"))==null||r.addEventListener("click",Us),(i=document.getElementById("save-sleep-btn"))==null||i.addEventListener("click",Ws)}function zs(){const t=document.getElementById("settings-modal");t&&(t.classList.remove("hidden"),Fs())}function Xe(){const t=document.getElementById("settings-modal");t==null||t.classList.add("hidden")}async function Fs(){try{const t=await M.getConfig(),e=t&&t.data?t.data:t||{},n=b("setting-base-url"),a=b("setting-model"),s=l("api-key-status");n&&(n.value=e.base_url||""),a&&(a.value=e.model||""),s&&(s.innerText=e.api_key_configured?`当前 Key: ${e.api_key_masked}（留空可保留）`:"尚未配置 API Key");const o=b("setting-sleep-green"),r=b("setting-sleep-yellow");o&&(o.value=e.sleep_green_before||"23:30"),r&&(r.value=e.sleep_yellow_before||"01:00")}catch(t){const e=t instanceof Error?t.message:String(t);$("读取设置失败: "+e,!1)}}async function qs(){const t=b("setting-base-url"),e=b("setting-model"),n=b("setting-api-key"),a={base_url:(t==null?void 0:t.value.trim())||"",model:(e==null?void 0:e.value.trim())||""};n&&n.value.trim()&&(a.api_key=n.value.trim());try{await M.saveConfig(a),$("AI 配置已更新"),Xe()}catch(s){const o=s instanceof Error?s.message:String(s);$("保存失败: "+o,!1)}}async function Us(){const t=b("setting-base-url"),e=b("setting-model"),n=b("setting-api-key"),a=l("settings-feedback"),s={base_url:(t==null?void 0:t.value.trim())||"",model:(e==null?void 0:e.value.trim())||""};n&&n.value.trim()&&(s.api_key=n.value.trim()),a&&(a.className="text-xs font-mono rounded-lg px-3 py-2 bg-neutral-100 text-neutral-600 block",a.innerText="正在测试连接中…");try{await M.testAIConfig(s),a&&(a.className="text-xs font-mono rounded-lg px-3 py-2 bg-neutral-900 text-white block",a.innerText="✓ 测试连接成功！")}catch(o){const r=o instanceof Error?o.message:String(o);a&&(a.className="text-xs font-mono rounded-lg px-3 py-2 bg-neutral-100 border border-neutral-300 text-neutral-800 block",a.innerText="✕ 测试连接失败: "+r)}}async function Ws(){const t=b("setting-sleep-green"),e=b("setting-sleep-yellow"),n=(t==null?void 0:t.value)||"23:30",a=(e==null?void 0:e.value)||"01:00";try{await M.saveSleepThresholds({green_before:n,yellow_before:a}),window.dispatchEvent(new CustomEvent("sleep-thresholds-updated",{detail:{green:n,yellow:a}})),$("熬夜阈值已保存并立即生效")}catch(s){const o=s instanceof Error?s.message:String(s);$("保存阈值失败: "+o,!1)}}function tt(t,e){const n=e||{};return new Promise(a=>{const s=document.getElementById("app-confirm-modal"),o=document.getElementById("app-confirm-title"),r=document.getElementById("app-confirm-msg"),i=document.getElementById("app-confirm-ok"),d=document.getElementById("app-confirm-cancel");if(!s){a(!1);return}o.innerText=n.title||"请确认",r.innerText=t||"",i.innerText=n.confirmText||"确定",n.danger===!1?i.className="flex-1 py-2.5 rounded-xl bg-neutral-900 text-white font-mono font-semibold text-sm hover:bg-neutral-800 transition-colors":i.className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white font-mono font-semibold text-sm hover:bg-rose-700 transition-colors";const c=()=>{s.classList.add("hidden"),i.onclick=null,d.onclick=null,s.onclick=null};i.onclick=()=>{c(),a(!0)},d.onclick=()=>{c(),a(!1)},s.onclick=u=>{u.target===s&&(c(),a(!1))},s.classList.remove("hidden")})}async function Vs(t){if(window.HealthTrack&&typeof window.HealthTrack.copyText=="function")try{return window.HealthTrack.copyText(t),!0}catch{}try{if(navigator.clipboard&&window.isSecureContext)return await navigator.clipboard.writeText(t),!0}catch{}try{const e=document.createElement("textarea");e.value=t,e.setAttribute("readonly",""),e.style.position="fixed",e.style.top="-2000px",e.style.opacity="0",document.body.appendChild(e),e.select(),e.setSelectionRange(0,t.length);const n=document.execCommand("copy");return document.body.removeChild(e),n}catch{return!1}}let hn=null;function q(t){const e=document.getElementById("app-toast");e?(e.innerText=t||"",e.classList.remove("hidden"),hn&&clearTimeout(hn),hn=setTimeout(()=>e.classList.add("hidden"),2600)):$(t,!0)}const Ys=`    <!-- 导出数据弹窗：Excel 表格与 JSON 完整备份两种方式 -->
    <div id="export-modal" class="hidden fixed inset-0 z-[60] bg-slate-950/40 backdrop-blur-sm p-4 flex items-center justify-center">
      <section class="w-full max-w-sm bg-white rounded-xl border border-neutral-200 shadow-lg overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="export-title">
        <div class="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <h2 id="export-title" class="font-bold text-slate-900">导出数据</h2>
            <p id="export-subtitle" class="text-xs text-slate-400 mt-0.5">导出为 CSV，可用 Excel / WPS 打开</p>
          </div>
          <button type="button" data-action="export-close" aria-label="关闭导出" class="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500">✕</button>
        </div>
        <div class="p-5 space-y-4">
          <div class="grid grid-cols-3 gap-2" id="export-type-pills">
            <button type="button" data-action="export-type" data-type="excel" class="py-2 rounded-lg text-xs font-mono font-semibold bg-neutral-900 text-white transition-all">Excel</button>
            <button type="button" data-action="export-type" data-type="json" class="py-2 rounded-lg text-xs font-mono font-medium bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-all">JSON</button>
            <button type="button" data-action="export-type" data-type="archive" class="py-2 rounded-lg text-xs font-mono font-medium bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-all">图文归档</button>
          </div>
          <div id="export-range-panel">
            <label class="block text-xs font-mono font-medium text-neutral-600 mb-2">导出范围</label>
            <div class="grid grid-cols-3 gap-2" id="export-range-pills">
              <button type="button" data-action="export-range" data-range="7" class="py-2 rounded-lg text-xs font-mono font-medium bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-all">最近7天</button>
              <button type="button" data-action="export-range" data-range="30" class="py-2 rounded-lg text-xs font-mono font-medium bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-all">最近30天</button>
              <button type="button" data-action="export-range" data-range="all" class="py-2 rounded-lg text-xs font-mono font-semibold bg-neutral-900 text-white transition-all">全部</button>
            </div>
          </div>
          <div id="export-json-panel" class="hidden">
            <div class="rounded-xl bg-amber-50 border border-amber-200/70 px-3.5 py-3 text-[11px] leading-relaxed text-amber-800">
              <p class="font-bold text-xs mb-1.5">这是完整备份，不是筛选导出</p>
              <ul class="space-y-1 list-disc list-inside">
                <li>包含全部健康记录与睡前小结，不受时间范围限制</li>
                <li>不包含小结照片与 AI 洞察</li>
                <li>之后可在「导入数据」中原样回灌，用于换机或重装恢复</li>
              </ul>
            </div>
          </div>
          <div id="export-archive-panel" class="hidden">
            <div class="rounded-xl bg-neutral-50 border border-neutral-200 px-3.5 py-3 text-[11px] leading-relaxed text-neutral-700">
              <p class="font-bold text-xs mb-1.5">图文小结归档（ZIP）</p>
              <ul class="space-y-1 list-disc list-inside">
                <li>包含所选范围内的小结表格与全部难忘图片</li>
                <li>解压后：summaries.csv + photos/ 日期.jpg + manifest.json</li>
                <li>图片为应用内保存的压缩版，不包含手机相册原文件</li>
              </ul>
            </div>
          </div>
          <div id="export-result" class="hidden text-xs rounded-xl px-3 py-2.5"></div>
          <button id="export-start-btn" type="button" data-action="export-run" class="w-full py-2.5 rounded-xl bg-neutral-900 text-white font-mono font-semibold text-xs hover:bg-neutral-800 transition-colors">开始导出</button>
          <button id="export-json-btn" type="button" data-action="export-run" class="hidden w-full py-2.5 rounded-xl bg-neutral-900 text-white font-mono font-semibold text-xs hover:bg-neutral-800 transition-colors">导出 JSON 备份</button>
          <button id="export-archive-btn" type="button" data-action="export-run" class="hidden w-full py-2.5 rounded-xl bg-neutral-900 text-white font-mono font-semibold text-xs hover:bg-neutral-800 transition-colors">导出图文归档</button>
        </div>
      </section>
    </div>

    <!-- 导入数据弹窗：选择文件 → 预检预览 → 确认写入 -->
    <div id="import-modal" class="hidden fixed inset-0 z-[60] bg-slate-950/40 backdrop-blur-sm p-4 flex items-center justify-center">
      <section class="w-full max-w-md sm:max-w-lg bg-white rounded-xl border border-neutral-200 shadow-lg overflow-hidden flex flex-col max-h-[88vh]" role="dialog" aria-modal="true" aria-labelledby="import-title">
        <div class="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
          <div>
            <h2 id="import-title" class="font-bold text-slate-900">导入数据</h2>
            <p id="import-subtitle" class="text-xs text-slate-400 mt-0.5">预检不写入数据，确认后才会导入</p>
          </div>
          <button type="button" data-action="import-close" aria-label="关闭导入" class="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500">✕</button>
        </div>
        <div class="p-5 space-y-4 overflow-y-auto no-scrollbar">
          <div id="import-step-pick">
            <!-- 安卓文件选择器对 text/csv 等 MIME 支持不一致，这里放开选择范围，由服务端校验文件类型 -->
            <input id="import-file-input" type="file" accept="*/*" class="hidden">
            <button id="import-pick-btn" type="button" data-action="imp-pick" class="w-full py-2.5 rounded-xl bg-neutral-900 text-white font-mono font-semibold text-xs hover:bg-neutral-800 transition-colors">选择文件</button>
            <p class="text-[11px] text-neutral-400 mt-2 leading-relaxed">支持 CSV 模板与 HealthTrack JSON 备份，单次最多 5000 行 / 5 MB。手机端请先把文件保存到「下载」目录，xlsx 需另存为 CSV。</p>
          </div>

          <div id="import-step-preview" class="hidden space-y-3">
            <div class="rounded-xl bg-neutral-50 border border-neutral-200/70 px-3.5 py-3">
              <p id="import-file-meta" class="text-[11px] text-neutral-500 break-all"></p>
              <div class="grid grid-cols-5 gap-1.5 mt-2.5 text-center font-mono">
                <div><p class="text-[10px] text-neutral-400">总行数</p><p id="imp-stat-total" class="text-sm font-bold text-neutral-800 tabular-nums">0</p></div>
                <div><p class="text-[10px] text-neutral-400">新增</p><p id="imp-stat-inserted" class="text-sm font-bold text-emerald-600 tabular-nums">0</p></div>
                <div><p class="text-[10px] text-neutral-400">更新</p><p id="imp-stat-updated" class="text-sm font-bold text-neutral-900 tabular-nums">0</p></div>
                <div><p class="text-[10px] text-neutral-400">警告</p><p id="imp-stat-warnings" class="text-sm font-bold text-amber-600 tabular-nums">0</p></div>
                <div><p class="text-[10px] text-neutral-400">错误</p><p id="imp-stat-errors" class="text-sm font-bold text-rose-600 tabular-nums">0</p></div>
              </div>
            </div>
            <div id="import-dup-tip" class="hidden rounded-xl bg-amber-50 border border-amber-100 px-3 py-2.5 text-[11px] leading-relaxed text-amber-800"></div>
            <div id="import-fatal" class="hidden rounded-xl bg-rose-50 border border-rose-100 px-3 py-2.5 text-[11px] leading-relaxed text-rose-700"></div>
            <div id="import-issue-wrap" class="hidden">
              <p class="text-xs font-bold text-slate-600 mb-1.5">需要关注的行 <span id="import-issue-count" class="text-slate-400 font-normal"></span></p>
              <div id="import-issue-list" class="space-y-1 max-h-36 overflow-y-auto no-scrollbar"></div>
            </div>
            <div id="import-diff-wrap" class="hidden">
              <p class="text-xs font-bold text-slate-600 mb-1.5">将要写入的日期 <span id="import-diff-count" class="text-slate-400 font-normal"></span></p>
              <div id="import-diff-list" class="space-y-1 max-h-36 overflow-y-auto no-scrollbar"></div>
            </div>
          </div>

          <div id="import-step-options" class="hidden space-y-3">
            <div>
              <p class="text-xs font-bold text-slate-600 mb-1.5">同一天已有数据时</p>
              <div class="space-y-2">
                <button type="button" data-action="imp-mode" data-mode="merge" class="w-full text-left px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white transition-all">
                  <span class="block text-xs font-bold text-slate-800">合并（推荐）</span>
                  <span class="block text-[11px] text-slate-400 mt-0.5">只覆盖文件中填写了值的字段，空单元格保留旧数据</span>
                </button>
                <button type="button" data-action="imp-mode" data-mode="overwrite" class="w-full text-left px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white transition-all">
                  <span class="block text-xs font-bold text-slate-800">替换</span>
                  <span class="block text-[11px] text-slate-400 mt-0.5">整行覆盖，文件中的空值会清空原有数据</span>
                </button>
              </div>
            </div>
            <label id="import-skip-wrap" class="hidden flex items-start space-x-2 rounded-xl bg-amber-50 border border-amber-100 px-3 py-2.5">
              <input id="import-skip-errors" type="checkbox" class="mt-0.5 accent-amber-600">
              <span class="text-[11px] leading-relaxed text-amber-800">跳过错误行，只导入正常行。失败行可在「导入记录」中导出修正后补导。</span>
            </label>
          </div>

          <div id="import-result" class="hidden text-xs rounded-xl px-3 py-2.5"></div>
        </div>
        <div class="px-5 py-4 border-t border-neutral-100 shrink-0 flex gap-2">
          <button type="button" data-action="import-close" class="flex-1 py-2.5 rounded-xl bg-neutral-100 text-neutral-600 font-mono font-medium text-xs hover:bg-neutral-200 transition-colors">取消</button>
          <button id="import-confirm-btn" type="button" data-action="imp-confirm" disabled class="flex-1 py-2.5 rounded-xl bg-neutral-900 text-white font-mono font-semibold text-xs transition-colors opacity-50">确认导入</button>
        </div>
      </section>
    </div>

    <!-- 备忘录粘贴导入 -->
    <div id="memo-import-modal" class="hidden fixed inset-0 z-[60] bg-slate-950/40 backdrop-blur-sm p-4 flex items-center justify-center">
      <section class="w-full max-w-md sm:max-w-lg bg-white rounded-xl border border-neutral-200 shadow-lg overflow-hidden flex flex-col max-h-[88vh]" role="dialog" aria-modal="true" aria-labelledby="memo-import-title">
        <div class="flex items-center justify-between px-5 py-4 border-b border-neutral-100 shrink-0">
          <div>
            <h2 id="memo-import-title" class="font-bold text-neutral-900">从备忘录导入</h2>
            <p class="text-xs text-neutral-400 mt-0.5">粘贴后先预检，确认无误再写入</p>
          </div>
          <button type="button" data-action="memo-close" aria-label="关闭备忘录导入" class="w-8 h-8 rounded-lg hover:bg-neutral-100 text-neutral-500">✕</button>
        </div>
        <div class="p-5 space-y-3 overflow-y-auto no-scrollbar">
          <textarea id="memo-import-text" rows="10" placeholder="例如：&#10;10-01 76.9 78.2 腰78 睡23:30-7:00&#10;10-02 76.8 早上有点累" class="w-full border border-neutral-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-neutral-800 resize-y font-mono"></textarea>
          <div class="flex items-center justify-between">
            <label for="memo-year-base" class="text-xs font-mono font-medium text-neutral-600">年份基准</label>
            <select id="memo-year-base" class="border border-neutral-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-semibold text-neutral-700 outline-none focus:border-neutral-800"></select>
          </div>
          <p class="text-[11px] text-neutral-400 leading-relaxed">未写年份时按年份基准推断，晚于今天的日期归到上一年。</p>
        </div>
        <div class="px-5 py-4 border-t border-neutral-100 shrink-0 flex gap-2">
          <button type="button" data-action="memo-close" class="flex-1 py-2.5 rounded-xl bg-neutral-100 text-neutral-600 font-mono font-medium text-xs hover:bg-neutral-200 transition-colors">取消</button>
          <button id="memo-preview-btn" type="button" data-action="memo-preview" class="flex-1 py-2.5 rounded-xl bg-neutral-900 text-white font-mono font-semibold text-xs hover:bg-neutral-800 transition-colors">预检</button>
        </div>
      </section>
    </div>

    <!-- 导入批次历史 -->
    <div id="import-batches-modal" class="hidden fixed inset-0 z-[60] bg-slate-950/40 backdrop-blur-sm p-4 flex items-center justify-center">
      <section class="w-full max-w-md sm:max-w-lg bg-white rounded-xl border border-neutral-200 shadow-lg overflow-hidden flex flex-col max-h-[88vh]" role="dialog" aria-modal="true" aria-labelledby="batches-title">
        <div class="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
          <div>
            <h2 id="batches-title" class="font-bold text-slate-900">导入记录</h2>
            <p class="text-xs text-slate-400 mt-0.5">失败批次可重试或导出失败行</p>
          </div>
          <button type="button" data-action="batches-close" aria-label="关闭导入记录" class="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500">✕</button>
        </div>
        <div id="batches-list" class="p-4 space-y-2.5 overflow-y-auto no-scrollbar">
          <p class="text-xs text-slate-400 text-center py-8">加载中…</p>
        </div>
        <div class="px-5 py-4 border-t border-slate-100 shrink-0">
          <button type="button" data-action="batches-close" class="w-full py-2.5 rounded-xl bg-slate-100 text-slate-600 font-bold text-sm hover:bg-slate-200 transition-colors">关闭</button>
        </div>
      </section>
    </div>

    <!-- 通用确认弹窗（替代原生 confirm，兼容安卓 WebView 与内嵌浏览器） -->
    <div id="app-confirm-modal" class="hidden fixed inset-0 z-[70] bg-slate-950/40 backdrop-blur-sm p-4 flex items-center justify-center">
      <section class="w-full max-w-xs bg-white rounded-xl border border-neutral-200 shadow-lg overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="app-confirm-title">
        <div class="px-5 pt-5">
          <h2 id="app-confirm-title" class="font-bold text-slate-900 text-base">请确认</h2>
          <p id="app-confirm-msg" class="text-sm text-slate-500 mt-2 leading-relaxed"></p>
        </div>
        <div class="p-5 flex gap-2">
          <button id="app-confirm-cancel" type="button" class="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-600 font-bold text-sm hover:bg-slate-200 transition-colors">取消</button>
          <button id="app-confirm-ok" type="button" class="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-bold text-sm hover:bg-red-600 transition-colors">确定删除</button>
        </div>
      </section>
    </div>

    <!-- 轻量错误提示条（替代原生 alert） -->
    <div id="app-toast" class="hidden fixed left-1/2 -translate-x-1/2 bottom-24 z-[80] max-w-[90%] px-4 py-2 rounded-xl bg-neutral-900/95 text-white text-xs font-mono shadow-lg"></div>

    <!-- 小结图片全屏查看 -->
    <div id="ev-photo-viewer" class="hidden fixed inset-0 z-[85] bg-slate-950/95 flex items-center justify-center" role="dialog" aria-modal="true" aria-label="查看小结图片">
      <img id="ev-photo-viewer-img" src="" alt="" class="w-full h-full object-contain p-4 select-none">
      <button type="button" data-action="ev-close-photo" aria-label="关闭图片" class="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/15 text-white text-lg leading-none flex items-center justify-center backdrop-blur active:scale-95 transition-transform">✕</button>
      <p class="absolute bottom-6 inset-x-0 text-center text-[11px] text-white/60">点击任意处关闭</p>
    </div>

    <!-- 核心内容切换区 -->
`;function E(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function _t(t){return t.replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>").replace(/`([^`]+)`/g,'<code class="bg-neutral-100 px-1 py-0.5 rounded text-[11px] font-mono text-neutral-800">$1</code>')}function Gs(t){return/^\s*\|[\s:|\-]+\|\s*$/.test(t)&&t.includes("-")}function Gn(t){return t.trim().replace(/^\|/,"").replace(/\|$/,"").split("|").map(n=>_t(n.trim()))}function Ae(t){if(!t)return"";const n=E(t).replace(/\r\n?/g,`
`).split(`
`);let a="",s=null;const o=()=>{s&&(a+=`</${s}>`,s=null)};for(let r=0;r<n.length;r++){const i=n[r],d=i.trim();if(/^\|.*\|$/.test(d)&&r+1<n.length&&Gs(n[r+1])){o();const D=Gn(d);r+=1;const S=[];for(;r+1<n.length&&/^\|.*\|$/.test(n[r+1].trim());)r+=1,S.push(Gn(n[r].trim()));const I=D.map(_=>`<th class="text-left font-semibold text-neutral-700 px-2 py-1.5 border-b border-neutral-200 bg-neutral-50 whitespace-nowrap">${_}</th>`).join(""),v=S.map(_=>`<tr>${D.map((J,X)=>`<td class="px-2 py-1.5 border-b border-neutral-100 text-neutral-700 align-top">${_[X]??""}</td>`).join("")}</tr>`).join("");a+=`<div class="overflow-x-auto my-2 rounded-lg border border-neutral-200"><table class="w-full text-[11px] font-mono border-collapse"><thead><tr>${I}</tr></thead><tbody>${v}</tbody></table></div>`;continue}if(/^---+$/.test(d)){o(),a+='<hr class="my-3 border-neutral-200">';continue}const c=i.match(/^###\s+(.*)$/);if(c){o(),a+=`<h3 class="font-bold text-neutral-800 text-sm mt-3 mb-1.5 pb-1 border-b border-neutral-100">${_t(c[1])}</h3>`;continue}const u=i.match(/^##\s+(.*)$/);if(u){o(),a+=`<h2 class="font-bold text-neutral-900 text-base mt-4 mb-2">${_t(u[1])}</h2>`;continue}const x=i.match(/^#\s+(.*)$/);if(x){o(),a+=`<h1 class="font-bold text-neutral-900 text-lg mt-4 mb-2">${_t(x[1])}</h1>`;continue}const h=i.match(/^&gt;\s?(.*)$/);if(h){o(),a+=`<blockquote class="border-l-2 border-neutral-300 pl-2.5 my-2 text-xs text-neutral-500 leading-relaxed">${_t(h[1])}</blockquote>`;continue}const y=i.match(/^[*-]\s+(.*)$/);if(y){s!=="ul"&&(o(),a+='<ul class="list-disc pl-5 my-1.5 space-y-1 text-neutral-700 text-xs leading-relaxed">',s="ul"),a+=`<li>${_t(y[1])}</li>`;continue}const T=i.match(/^\d+\.\s+(.*)$/);if(T){s!=="ol"&&(o(),a+='<ol class="list-decimal pl-5 my-1.5 space-y-1 text-neutral-700 text-xs leading-relaxed">',s="ol"),a+=`<li>${_t(T[1])}</li>`;continue}o(),d&&(a+=`<p class="my-1.5 text-xs text-neutral-700 leading-relaxed">${_t(i)}</p>`)}return o(),a}let wt="all",kt="excel",Se=0,Jn=!1,rn=!1,Fe=null;function Js(){if(Jn)return;const t=l("export-modal");t&&(Jn=!0,t.addEventListener("click",e=>{var s,o;if(e.target===t){wn();return}const n=A(e.target,"[data-action]");if(!n)return;const a=n.dataset.action;a==="export-close"?wn():a==="export-type"?$a(n):a==="export-range"?Ma(n):a==="export-run"?Xs():a==="open-downloads"&&((o=(s=window.HealthTrack)==null?void 0:s.openDownloads)==null||o.call(s))}))}function Ks(){var n;(n=l("export-modal"))==null||n.classList.remove("hidden");const t=document.querySelector('#export-type-pills button[data-type="excel"]'),e=document.querySelector('#export-range-pills button[data-range="all"]');t instanceof HTMLElement&&$a(t),e instanceof HTMLElement&&Ma(e)}function wn(){var t;(t=l("export-modal"))==null||t.classList.add("hidden")}function $a(t){var s,o,r,i,d,c;if(!t)return;kt=t.getAttribute("data-type")||"excel",document.querySelectorAll("#export-type-pills button").forEach(u=>{const x=u===t;u.className=x?"py-2 rounded-lg text-xs font-mono font-semibold bg-neutral-900 text-white transition-all":"py-2 rounded-lg text-xs font-mono font-medium bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-all"});const e=kt==="json",n=kt==="archive";(s=l("export-range-panel"))==null||s.classList.toggle("hidden",e),(o=l("export-json-panel"))==null||o.classList.toggle("hidden",!e),(r=l("export-archive-panel"))==null||r.classList.toggle("hidden",!n),(i=l("export-start-btn"))==null||i.classList.toggle("hidden",e||n),(d=l("export-json-btn"))==null||d.classList.toggle("hidden",!e),(c=l("export-archive-btn"))==null||c.classList.toggle("hidden",!n);const a=l("export-subtitle");a&&(a.textContent=e?"全量备份，包含健康记录与睡前小结":n?"小结表格 + 难忘图片，打包为 ZIP":"导出为 CSV，可用 Excel / WPS 打开"),Ca()}function Ma(t){wt=t.getAttribute("data-range")||"all",document.querySelectorAll("#export-range-pills button").forEach(e=>{const n=e===t;e.className=n?"py-2 rounded-lg text-xs font-mono font-semibold bg-neutral-900 text-white transition-all":"py-2 rounded-lg text-xs font-mono font-medium bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-all"}),Ca()}function Ca(){const t=l("export-result");t&&(t.classList.add("hidden"),t.textContent="")}function Xs(){return kt==="json"?eo():kt==="archive"?ao():Qs()}function Ia(t){return t==="7"?"最近 7 天":t==="30"?"最近 30 天":"全部记录"}function Zs(t){const e=t==="7"?"7d":t==="30"?"30d":"all",n=new Date,a=""+n.getFullYear()+String(n.getMonth()+1).padStart(2,"0")+String(n.getDate()).padStart(2,"0");return`HealthTrack_export_${e}_${a}.csv`}function ln(t,e){const n=document.createElement("a"),a=URL.createObjectURL(t);n.href=a,n.download=e,document.body.appendChild(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(a),2e3)}async function Qs(){if(rn)return;const t=Zs(wt);if(!await tt(`将导出「${Ia(wt)}」的健康记录为 CSV 表格（${t}），可用 Excel / WPS 打开。`,{title:"确认导出 Excel 表格？",confirmText:"确认导出",danger:!1}))return;const n=-new Date().getTimezoneOffset(),a=new URLSearchParams({tz_offset:String(n)});wt!=="all"&&a.set("range",wt);const s=`/api/v1/export?${a.toString()}`;if(window.HealthTrack){Se=await M.probeContentLength(s),ct(!0),window.location.href=s;return}ct(!0);try{const o=await M.fetchBlob(s);ln(o,t),Dt(!0,{filename:t,size:o.size,location:"浏览器默认下载目录"}),$("导出成功",!0)}catch(o){const r=o instanceof Error?o.message:"网络错误";Dt(!1,{message:"导出失败："+r}),$("导出失败",!1)}finally{ct(!1)}}function to(){const t=new Date;return`HealthTrack_backup_v2_${""+t.getFullYear()+String(t.getMonth()+1).padStart(2,"0")+String(t.getDate()).padStart(2,"0")}.json`}async function eo(){if(rn||!await tt("将导出全部健康记录与睡前小结为一个 JSON 文件（不含小结照片与 AI 洞察），不受时间范围限制。导出后可原样回灌到本应用。",{title:"导出完整备份？",confirmText:"确认导出",danger:!1}))return;const e="/api/v1/export/json";if(window.HealthTrack){Se=await M.probeContentLength(e),ct(!0),window.location.href=e;return}ct(!0);try{const n=await M.fetchBlob(e),a=to();ln(n,a),Dt(!0,{filename:a,size:n.size,location:"浏览器默认下载目录"}),$("备份已导出",!0)}catch(n){const a=n instanceof Error?n.message:"网络错误";Dt(!1,{message:"导出失败："+a}),$("导出失败",!1)}finally{ct(!1)}}function no(t){const e=t==="7"?"7d":t==="30"?"30d":"all",n=new Date,a=""+n.getFullYear()+String(n.getMonth()+1).padStart(2,"0")+String(n.getDate()).padStart(2,"0");return`HealthTrack_summaries_${e}_${a}.zip`}async function ao(){if(rn)return;const t=no(wt);if(!await tt(`将打包导出「${Ia(wt)}」的睡前小结表格与难忘图片（${t}）。`,{title:"确认导出图文归档？",confirmText:"确认导出",danger:!1}))return;const n=-new Date().getTimezoneOffset(),a=new URLSearchParams({tz_offset:String(n)});wt!=="all"&&a.set("range",wt);const s=`/api/v1/export/summaries.zip?${a.toString()}`;if(window.HealthTrack){Se=await M.probeContentLength(s),ct(!0),window.location.href=s;return}ct(!0);try{const o=await M.fetchBlob(s);ln(o,t),Dt(!0,{filename:t,size:o.size,location:"浏览器默认下载目录"}),$("导出成功",!0)}catch(o){const r=o instanceof Error?o.message:"网络错误";Dt(!1,{message:"导出失败："+r}),$("导出失败",!1)}finally{ct(!1)}}function ct(t){rn=t,Fe&&(clearTimeout(Fe),Fe=null),t&&window.HealthTrack&&(Fe=setTimeout(()=>{ct(!1)},15e3));const n=nt(kt==="json"?"export-json-btn":kt==="archive"?"export-archive-btn":"export-start-btn");n&&(n.disabled=t,n.classList.toggle("opacity-50",t),n.textContent=t?"导出中…":kt==="json"?"导出 JSON 备份":kt==="archive"?"导出图文归档":"开始导出")}function Dt(t,e){const n=l("export-result");if(n)if(n.classList.remove("hidden"),t){const a=e.size!=null?`（${Da(e.size)}）`:"",s=window.HealthTrack?'<button type="button" data-action="open-downloads" class="mt-1.5 text-emerald-700 underline underline-offset-2 font-bold">打开下载目录</button>':'<button type="button" data-action="export-run" class="mt-1.5 text-emerald-700 underline underline-offset-2 font-bold">重新下载</button>';n.className="text-xs rounded-xl px-3 py-2.5 bg-emerald-50 text-emerald-700",n.innerHTML=`文件已保存：<span class="font-bold break-all">${E(e.filename)}</span>${a}<br>位置：${E(e.location)}<div>${s}</div>`}else n.className="text-xs rounded-xl px-3 py-2.5 bg-red-50 text-red-600",n.textContent=e.message}function Da(t){return t<1024?t+" B":t<1024*1024?(t/1024).toFixed(1)+" KB":(t/1024/1024).toFixed(2)+" MB"}async function Ha(t,e,n){if(window.HealthTrack){window.location.href=t,$("已开始下载",!0);return}try{const a=await M.fetchBlob(t);ln(a,e),$(n||"文件已下载",!0)}catch(a){const s=a instanceof Error?a.message:"网络错误";$("下载失败："+s,!1)}}window.onExportResult=function(t){ct(!1);const e=t&&t.size!=null?t.size:Se;Se=null;const n=l("export-modal"),a=!!(n&&!n.classList.contains("hidden"));if(t&&t.ok)a&&Dt(!0,{filename:t.filename,size:e,location:t.location||"下载目录 Download/"}),$(t.filename?"已保存："+t.filename:"导出成功",!0);else{const s=t&&t.message||"未知错误";a&&Dt(!1,{message:"导出失败："+s}),$("导出失败："+s,!1)}};let Ba=()=>{};function so(t){Ba=typeof t=="function"?t:()=>{}}function Tt(t){Ba(t)}function N(t){const e=t instanceof Date?t:new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`}function Pt(t,e){const[n,a,s]=t.split("-").map(Number),o=new Date(n,a-1,s);return o.setDate(o.getDate()+e),N(o)}function ja(t){return Pt(t,-1)}class oo{constructor(){this._state={currentTab:"log",currentDate:N(new Date),isDirty:!1,hasSavedRecord:!1,dashRange:7,sleepThresholds:{green:"23:30",yellow:"01:00"}},this._listeners=new Set}get state(){return this._state}set(e){const n={...this._state};this._state={...this._state,...e},this._notify(this._state,n)}subscribe(e){return this._listeners.add(e),()=>this._listeners.delete(e)}_notify(e,n){this._listeners.forEach(a=>{try{a(e,n)}catch(s){console.error("State subscriber error:",s)}})}}const et=new oo,ro=`<!-- 1. 记一笔 (Log View) 模块模板 -->
<section id="view-log" class="fade-in space-y-2.5">
  <!-- 日期切换行：单线药丸样式，日期数字 font-mono -->
  <div class="flex justify-between items-center">
    <div class="flex items-center gap-2">
      <input type="date" id="input-date" class="bg-white border border-neutral-200 text-neutral-800 text-xs font-mono font-medium rounded-lg px-3 py-1.5 w-[138px] outline-none focus:border-neutral-700 transition-colors">
      <span class="text-[10px] font-mono text-neutral-400">已记 <span id="log-count" class="text-neutral-600">0/6</span></span>
    </div>
    <button id="btn-today-date" class="text-[11px] font-medium text-neutral-600 bg-white border border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50 px-3 py-1.5 rounded-lg transition-all active:scale-95 font-mono">今日</button>
  </div>

  <!-- 昨晚睡眠 + 晨光合并卡：同属晨起节律，减少首屏占用 -->
  <div class="ht-card">
    <div class="flex justify-between items-center mb-2.5">
      <div class="flex items-center gap-2">
        <div class="w-7 h-7 rounded-lg border border-neutral-200 flex items-center justify-center shrink-0 text-neutral-500">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        </div>
        <p class="text-xs font-medium text-neutral-800">昨晚睡眠</p>
      </div>
      <span id="sleepTagBadge" class="badge-green text-[9px] px-1.5 py-0.5">● 未熬夜</span>
    </div>
    <div class="flex items-center gap-4">
      <div class="flex items-baseline gap-1 shrink-0">
        <input type="number" step="0.1" id="sleepDuration" value="6.8" class="text-3xl font-bold font-mono text-neutral-900 w-[72px] outline-none bg-transparent border-b border-neutral-200 focus:border-neutral-800 pb-0.5 transition-colors tabular-nums">
        <span class="text-sm font-mono font-medium text-neutral-400">h</span>
      </div>
      <div class="flex-1 min-w-0 flex flex-col gap-1.5">
        <label class="flex items-center gap-2 text-[10px] font-mono text-neutral-400">
          <span class="shrink-0 w-7">入睡</span>
          <input type="time" id="sleepBedTime" value="00:30" class="flex-1 min-w-0 w-0 border-b border-neutral-200 focus:border-neutral-800 py-0.5 text-[11px] font-mono font-medium text-neutral-700 outline-none bg-transparent transition-colors">
        </label>
        <label class="flex items-center gap-2 text-[10px] font-mono text-neutral-400">
          <span class="shrink-0 w-7">起床</span>
          <input type="time" id="sleepWakeTime" value="07:15" class="flex-1 min-w-0 w-0 border-b border-neutral-200 focus:border-neutral-800 py-0.5 text-[11px] font-mono font-medium text-neutral-700 outline-none bg-transparent transition-colors">
        </label>
      </div>
    </div>
    <div class="mt-2.5 pt-2 border-t border-neutral-100 flex items-center justify-between gap-2">
      <div id="diff-sleep" class="min-w-0 truncate text-[9px] text-neutral-400 font-mono font-medium">
        <span>较昨 --</span>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <span class="text-[10px] font-mono text-neutral-500" title="起床后 1h 内户外采光">晨光</span>
        <div class="flex gap-1 shrink-0" id="morningLightPills">
          <button type="button" class="ht-seg-btn !px-2 !py-0.5" data-val="yes">YES</button>
          <button type="button" class="ht-seg-btn !px-2 !py-0.5" data-val="no">NO</button>
        </div>
      </div>
    </div>
  </div>

  <!-- 体征三联卡：睡前体重 + 空腹体重 + 腰围 -->
  <div class="ht-card">
    <div class="flex items-center justify-between mb-2.5">
      <div class="flex items-center gap-2">
        <div class="w-7 h-7 rounded-lg border border-neutral-200 flex items-center justify-center shrink-0 text-neutral-500">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="4.22" y1="4.22" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.78" y2="19.78"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/><line x1="4.22" y1="19.78" x2="6.34" y2="17.66"/><line x1="17.66" y1="6.34" x2="19.78" y2="4.22"/></svg>
        </div>
        <p class="text-xs font-medium text-neutral-800">体征测量</p>
      </div>
      <span class="text-[10px] font-mono text-neutral-400">睡前 · 空腹 · 腰围</span>
    </div>
    <div class="grid grid-cols-3 gap-2.5 divide-x divide-neutral-100">
      <!-- 睡前体重 -->
      <div class="min-w-0">
        <p class="text-[10px] font-mono text-neutral-400 tracking-wider mb-1.5 truncate">睡前体重</p>
        <div class="flex items-baseline gap-1">
          <input type="number" step="0.1" id="input-weight-pm" placeholder="--" class="text-xl font-bold font-mono text-neutral-900 w-full min-w-0 outline-none bg-transparent placeholder-neutral-200 border-b border-neutral-200 focus:border-neutral-800 pb-0.5 transition-colors tabular-nums">
          <span class="text-[10px] font-mono font-medium text-neutral-400 shrink-0 pb-0.5">kg</span>
        </div>
        <div id="diff-weight-pm" class="mt-1.5 text-[9px] text-neutral-400 font-mono font-medium flex items-center justify-between gap-1">
          <span>待称</span><span class="text-neutral-300">--:--</span>
        </div>
      </div>
      <!-- 晨起空腹体重 -->
      <div class="min-w-0 pl-2.5">
        <p class="text-[10px] font-mono text-neutral-400 tracking-wider mb-1.5 truncate">空腹体重</p>
        <div class="flex items-baseline gap-1">
          <input type="number" step="0.1" id="input-weight-am" placeholder="--" class="text-xl font-bold font-mono text-neutral-900 w-full min-w-0 outline-none bg-transparent placeholder-neutral-200 border-b border-neutral-200 focus:border-neutral-800 pb-0.5 transition-colors tabular-nums">
          <span class="text-[10px] font-mono font-medium text-neutral-400 shrink-0 pb-0.5">kg</span>
        </div>
        <div id="diff-weight-am" class="mt-1.5 text-[9px] text-neutral-400 font-mono font-medium flex items-center justify-between gap-1">
          <span>昨 --</span><span class="text-neutral-300">晨测</span>
        </div>
      </div>
      <!-- 晨起腰围 -->
      <div class="min-w-0 pl-2.5">
        <p class="text-[10px] font-mono text-neutral-400 tracking-wider mb-1.5 truncate">腰围</p>
        <div class="flex items-baseline gap-1">
          <input type="number" step="0.1" id="input-waist" placeholder="--" class="text-xl font-bold font-mono text-neutral-900 w-full min-w-0 outline-none bg-transparent placeholder-neutral-200 border-b border-neutral-200 focus:border-neutral-800 pb-0.5 transition-colors tabular-nums">
          <span class="text-[10px] font-mono font-medium text-neutral-400 shrink-0 pb-0.5">cm</span>
        </div>
        <div id="diff-waist" class="mt-1.5 text-[9px] text-neutral-400 font-mono font-medium flex items-center justify-between gap-1">
          <span>昨 --</span><span class="text-neutral-300">标准</span>
        </div>
      </div>
    </div>
  </div>

  <!-- 步数：极客风卡，1.5px 步行 SVG，巨大等宽数字，极细滑轨 -->
  <div class="ht-card space-y-2">
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2 min-w-0">
        <div class="w-7 h-7 rounded-lg border border-neutral-200 flex items-center justify-center shrink-0 text-neutral-500">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="1.5"/><path d="M9 12l2 2 4-4"/><path d="M14 8l-2 4-3 2-2 4"/><path d="M10 8l3 1 2-2"/></svg>
        </div>
        <div class="flex items-center gap-1.5 min-w-0">
          <p class="text-xs font-medium text-neutral-800">步数</p>
          <span id="steps-source-badge" class="hidden text-[10px] font-mono px-1.5 py-0.5 rounded border border-neutral-200 text-neutral-500 bg-neutral-50 leading-none">手机计步</span>
        </div>
      </div>
      <div class="flex items-baseline gap-1 shrink-0">
        <span id="steps-value" class="text-xl font-bold text-neutral-900 leading-none font-mono tracking-tighter tabular-nums">--</span>
        <span class="text-[10px] font-medium text-neutral-400 font-mono">步</span>
      </div>
    </div>
    <input type="range" id="input-steps" min="0" max="20000" step="500" value="0" class="ht-range w-full cursor-pointer">
    <div class="pt-1.5 border-t border-neutral-100 flex items-center justify-between text-xs">
      <span id="steps-meta" class="text-[11px] font-mono text-neutral-500 truncate">昨 -- · 7日均 -- 步</span>
      <div class="flex items-center gap-1.5 shrink-0 ml-2">
        <button type="button" id="btn-sync-steps" class="hidden text-[10px] font-mono text-neutral-500 hover:text-neutral-800 hover:bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200 transition-colors">同步</button>
        <button type="button" id="btn-clear-steps" class="text-[10px] font-mono text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 px-2.5 py-0.5 rounded border border-neutral-200 transition-colors">留空</button>
      </div>
    </div>
  </div>

  <!-- 午餐：折叠卡 -->
  <div class="apple-card rounded-xl overflow-hidden">
    <div class="px-3.5 py-2.5 flex items-center justify-between cursor-pointer select-none" id="lunch-toggle">
      <div class="flex items-center gap-2 min-w-0">
        <div class="w-7 h-7 rounded-lg border border-neutral-200 flex items-center justify-center shrink-0 text-neutral-500">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/></svg>
        </div>
        <div class="min-w-0">
          <p class="text-xs font-medium text-neutral-800">午餐</p>
          <p id="lunch-summary" class="text-[10px] text-neutral-400 truncate font-mono">今天还没记午餐</p>
        </div>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <button type="button" id="btn-lunch-template" class="text-[10px] font-medium text-neutral-600 bg-neutral-100 border border-neutral-200 px-2.5 py-1 rounded-full active:scale-95">沿用昨天</button>
        <span id="lunch-icon" class="text-xs text-neutral-400 transform transition-transform">▼</span>
      </div>
    </div>

    <div id="lunch-body" class="hidden px-3.5 pb-3.5 pt-2.5 border-t border-neutral-100 space-y-2">
      <p class="text-[10px] text-neutral-400 font-mono">只记午饭 · 用于观察 13:00–15:00 状态，不必逐餐记账</p>
      <div class="flex items-center justify-between gap-2">
        <span class="text-[10px] font-medium text-neutral-500 shrink-0 w-[52px]">吃了吗</span>
        <div class="flex flex-1 flex-wrap gap-1.5 justify-start" id="lunch-eaten">
          <button type="button" class="pill-sm-btn" data-val="eaten">吃了</button>
          <button type="button" class="pill-sm-btn" data-val="skipped">跳过</button>
        </div>
      </div>
      <div class="flex items-start justify-between gap-2" id="lunch-protein-row">
        <span class="text-[10px] font-medium text-neutral-500 shrink-0 w-[52px] pt-1">蛋白来源</span>
        <div class="flex flex-1 flex-wrap gap-1.5 justify-start" id="lunch-protein">
          <span class="chip" data-val="chicken">鸡胸</span>
          <span class="chip" data-val="egg">蛋</span>
          <span class="chip" data-val="fish">鱼</span>
          <span class="chip" data-val="beef">牛肉</span>
          <span class="chip" data-val="soy">豆制品</span>
          <span class="chip" data-val="yogurt">酸奶</span>
          <span class="chip" data-val="other">其他</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2" id="lunch-protein-g-row">
        <span class="text-[10px] font-medium text-neutral-500 shrink-0 w-[52px]">蛋白量</span>
        <div class="flex flex-1 flex-wrap gap-1.5 justify-start" id="lunch-protein-g">
          <button type="button" class="pill-sm-btn" data-val="10">&lt;15g</button>
          <button type="button" class="pill-sm-btn" data-val="15">约15g</button>
          <button type="button" class="pill-sm-btn" data-val="25">约25g</button>
          <button type="button" class="pill-sm-btn" data-val="35">约35g</button>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2" id="lunch-staple-row">
        <span class="text-[10px] font-medium text-neutral-500 shrink-0 w-[52px]">主食</span>
        <div class="flex flex-1 flex-wrap gap-1.5 justify-start" id="lunch-staple">
          <button type="button" class="pill-sm-btn" data-val="rice">白米饭</button>
          <button type="button" class="pill-sm-btn" data-val="noodle">面条</button>
          <button type="button" class="pill-sm-btn" data-val="grains">杂粮</button>
          <button type="button" class="pill-sm-btn" data-val="potato">薯类</button>
          <button type="button" class="pill-sm-btn" data-val="none">无主食</button>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2" id="lunch-carb-row">
        <span class="text-[10px] font-medium text-neutral-500 shrink-0 w-[52px]">碳水</span>
        <div class="flex flex-1 flex-wrap gap-1.5 justify-start" id="lunch-carb">
          <button type="button" class="pill-sm-btn" data-val="lt20">&lt;20g</button>
          <button type="button" class="pill-sm-btn" data-val="20_35">20–35g</button>
          <button type="button" class="pill-sm-btn" data-val="35_50">35–50g</button>
          <button type="button" class="pill-sm-btn" data-val="gt50">&gt;50g</button>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2" id="lunch-cook-row">
        <span class="text-[10px] font-medium text-neutral-500 shrink-0 w-[52px]">烹饪</span>
        <div class="flex flex-1 flex-wrap gap-1.5 justify-start" id="lunch-cook">
          <button type="button" class="pill-sm-btn" data-val="steam">蒸煮</button>
          <button type="button" class="pill-sm-btn" data-val="stir_fry">炒</button>
          <button type="button" class="pill-sm-btn" data-val="fry">煎炸</button>
          <button type="button" class="pill-sm-btn" data-val="raw">生食</button>
          <button type="button" class="pill-sm-btn" data-val="takeout">外卖</button>
        </div>
      </div>
      <div id="lunch-yesterday" class="mt-1 pt-2 border-t border-neutral-100 text-[10px] text-neutral-400 font-mono truncate">昨天：--</div>
    </div>
  </div>

  <!-- 专项生理打卡折叠面板 -->
  <div class="apple-card rounded-xl overflow-hidden transition-all">
    <div class="px-3.5 py-2.5 flex items-center justify-between cursor-pointer hover:bg-neutral-50/80 transition-colors" id="biohack-toggle">
      <span class="text-xs font-medium text-neutral-800 flex items-center space-x-2">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-neutral-500 shrink-0"><path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4m0 0h18"/></svg>
        <span>专项生理打卡（运动 · 专注达 · 冷水澡）</span>
      </span>
      <div class="flex items-center gap-2 shrink-0">
        <span id="accordionIcon" class="text-xs text-neutral-400 transform transition-transform">▼</span>
      </div>
    </div>
    <div id="biohackBody" class="p-4 pt-1 space-y-4 border-t border-neutral-100 hidden">
      <!-- 1. 运动模块 -->
      <div class="space-y-2.5 pb-3 border-b border-neutral-100">
        <span class="text-xs font-medium text-neutral-700 block">运动训练</span>
        <div class="flex space-x-2" id="exerciseTypePills">
          <button type="button" class="pill-btn active" data-val="none">无运动</button>
          <button type="button" class="pill-btn" data-val="cardio">有氧运动</button>
          <button type="button" class="pill-btn" data-val="strength">力量抗阻</button>
        </div>
        <p class="text-[10px] text-neutral-400 font-mono">有氧与力量可同时选中；点「无运动」清空其他选择</p>
        <div id="exerciseSubForm" class="space-y-2 pt-1 hidden">
          <div class="flex items-center justify-between text-xs text-neutral-500">
            <span>强度:</span>
            <div class="flex space-x-1.5" id="exerciseIntensityPills">
              <button type="button" class="pill-sm-btn active" data-val="light">轻松</button>
              <button type="button" class="pill-sm-btn" data-val="medium">中等</button>
              <button type="button" class="pill-sm-btn" data-val="failure">力竭/过载</button>
            </div>
          </div>
          <div class="flex space-x-2 text-xs">
            <div class="flex items-center space-x-1">
              <input type="number" id="exerciseDuration" placeholder="40" class="w-16 border border-neutral-200 bg-neutral-50 focus:bg-white rounded-lg px-2.5 py-1.5 outline-none font-bold font-mono text-center text-neutral-800 focus:border-neutral-800 transition-colors" value="40">
              <span class="text-xs text-neutral-400 font-mono">分</span>
            </div>
            <input type="text" id="exerciseItems" placeholder="备注，如 骑行3km / 腿部深蹲" class="flex-1 border border-neutral-200 bg-neutral-50 focus:bg-white rounded-lg px-2.5 py-1.5 outline-none font-mono text-xs placeholder-neutral-400 text-neutral-800 focus:border-neutral-800 transition-colors">
          </div>
        </div>
      </div>
      <!-- 2. 专注达模块 -->
      <div class="space-y-2.5 pb-3 border-b border-neutral-100">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-neutral-700">专注达服药追踪</span>
          <label class="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" id="concertaEnabled" class="sr-only peer">
            <div class="w-8 h-4 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-3 after:w-3.5 after:transition-all peer-checked:bg-neutral-900"></div>
          </label>
        </div>
        <div id="concertaSubForm" class="space-y-2.5 pt-1 hidden">
          <div class="grid grid-cols-2 gap-2 text-xs font-mono">
            <div class="flex items-center space-x-1.5">
              <span class="text-neutral-500 shrink-0">时间:</span>
              <input type="time" id="concertaTime" value="08:00" class="border border-neutral-200 bg-neutral-50 focus:bg-white rounded-lg px-2.5 py-1.5 outline-none focus:border-neutral-800 text-xs font-mono text-neutral-800 w-full transition-colors">
            </div>
            <div class="flex items-center space-x-1.5">
              <span class="text-neutral-500 shrink-0">剂量:</span>
              <select id="concertaDose" class="border border-neutral-200 bg-neutral-50 focus:bg-white rounded-lg px-2.5 py-1.5 outline-none focus:border-neutral-800 text-xs font-mono text-neutral-800 w-full transition-colors">
                <option value="18">18mg</option>
                <option value="36" selected>36mg</option>
                <option value="54">54mg</option>
              </select>
            </div>
          </div>
          <div class="space-y-1">
            <div class="flex justify-between text-xs text-neutral-600 font-mono">
              <span>工作启动力:</span>
              <span id="focusWorkText" class="font-bold text-neutral-900">4分</span>
            </div>
            <input type="range" id="focusWork" min="1" max="5" value="4" class="ht-range w-full cursor-pointer">
          </div>
          <div class="space-y-1">
            <span class="text-[10px] text-neutral-400 font-mono block">副作用表现:</span>
            <div class="flex flex-wrap gap-1.5" id="concertaSideEffects">
              <span class="chip" data-key="appetite_loss">食欲抑制</span>
              <span class="chip" data-key="thirst">口干</span>
              <span class="chip" data-key="crash">晚间疲劳Crash</span>
            </div>
          </div>
          <div class="space-y-1">
            <span class="text-[10px] text-neutral-400 font-mono block">晚间代偿手段:</span>
            <div class="flex flex-wrap gap-1.5" id="concertaCompensations">
              <span class="chip chip-warn" data-key="monster_energy">魔爪/高咖啡因</span>
              <span class="chip chip-warn" data-key="sugar_craving">高糖暴食冲动</span>
            </div>
          </div>
        </div>
      </div>
      <!-- 3. 冷水澡模块 -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-neutral-700">冷水澡刺激</span>
          <label class="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" id="coldShowerEnabled" class="sr-only peer">
            <div class="w-8 h-4 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-3 after:w-3.5 after:transition-all peer-checked:bg-neutral-900"></div>
          </label>
        </div>
        <div id="coldShowerSubForm" class="space-y-2.5 pt-1 hidden font-mono">
          <!-- 时段：时间框 + 快捷胶囊 -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs text-neutral-600">
              <span class="text-neutral-500">时段:</span>
              <input type="time" id="coldShowerTime" value="07:30" class="border border-neutral-200 bg-neutral-50 focus:bg-white rounded-lg px-2.5 py-1 text-xs font-mono font-medium outline-none focus:border-neutral-800 transition-colors">
            </div>
            <div class="flex flex-wrap gap-1.5 justify-end" id="csQuickTimingPills">
              <button type="button" class="pill-sm-btn active" data-time="07:30">晨起 07:30</button>
              <button type="button" class="pill-sm-btn" data-time="14:00">午后 14:00</button>
              <button type="button" class="pill-sm-btn" data-time="18:30">训练后 18:30</button>
              <button type="button" class="pill-sm-btn" data-time="22:30">睡前 22:30</button>
            </div>
          </div>
          <!-- 时长：秒为单位 + 快捷阶梯 -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs text-neutral-600">
              <span class="text-neutral-500">时长:</span>
              <div class="flex items-center space-x-1">
                <input type="number" id="coldShowerDuration" value="60" min="5" max="900" step="5" class="w-16 border border-neutral-200 bg-neutral-50 focus:bg-white rounded-lg px-2 py-1 text-center font-bold text-neutral-800 outline-none focus:border-neutral-800 transition-colors">
                <span class="text-xs text-neutral-400 font-mono">秒</span>
              </div>
            </div>
            <div class="flex flex-wrap gap-1.5 justify-end" id="csQuickDurationPills">
              <button type="button" class="pill-sm-btn" data-sec="30">30s</button>
              <button type="button" class="pill-sm-btn active" data-sec="60">60s</button>
              <button type="button" class="pill-sm-btn" data-sec="90">90s</button>
              <button type="button" class="pill-sm-btn" data-sec="120">120s</button>
            </div>
          </div>
          <!-- 水温 -->
          <div class="flex items-center justify-between text-xs text-neutral-600">
            <span class="text-neutral-500">水温(估):</span>
            <div class="flex items-center space-x-1">
              <input type="number" id="coldShowerWaterTemp" step="0.5" min="0" max="40" placeholder="--" class="w-16 border border-neutral-200 bg-neutral-50 focus:bg-white rounded-lg px-2 py-1 text-center font-bold text-neutral-800 outline-none focus:border-neutral-800 transition-colors">
              <span class="text-xs text-neutral-400 font-mono">℃</span>
            </div>
          </div>
          <!-- 即刻体感 -->
          <div class="space-y-1">
            <span class="text-[10px] text-neutral-400 font-mono block">即刻体感:</span>
            <div class="flex flex-wrap gap-1.5" id="csFeelingPills">
              <button type="button" class="pill-sm-btn active" data-val="refreshed">神清气爽</button>
              <button type="button" class="pill-sm-btn" data-val="neutral">无明显感觉</button>
              <button type="button" class="pill-sm-btn" data-val="shivering">寒冷困倦</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 身体感受自由记录：置于底部以免挤占首屏高频体征 -->
  <div class="space-y-1.5" id="journal-section">
    <div class="flex justify-between items-center text-xs">
      <span class="font-medium text-neutral-800">身体感受与自由记录</span>
      <div class="flex items-center gap-2">
        <button type="button" id="btn-clear-journal" class="text-[10px] font-mono text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200 transition-colors hidden" title="清空内容">清空</button>
        <span class="text-[10px] font-mono text-neutral-500 bg-neutral-100 border border-neutral-200 px-2 py-0.5 rounded">饮食已结构化</span>
      </div>
    </div>
    <div class="relative">
      <textarea id="input-journal" rows="2" class="w-full ht-card text-xs text-neutral-800 placeholder-neutral-400 outline-none focus:border-neutral-700 transition-all resize-none leading-relaxed" placeholder="如：今天状态还行，下午 3 点有点困，喝了杯水走动一下缓过来了…"></textarea>
    </div>
  </div>
</section>

<!-- 吸底保存条：单线极简风格 -->
<div id="save-bar" class="shrink-0 px-4 py-2 bg-white/95 backdrop-blur-md border-t border-neutral-200/80">
  <div class="flex items-center justify-between gap-3">
    <div class="min-w-0 flex-1">
      <div id="save-status" class="flex items-center gap-1.5 text-xs text-neutral-500 font-mono">
        <span id="save-dot" class="w-2 h-2 rounded-full bg-neutral-300"></span>
        <span id="save-text" class="truncate">未修改</span>
      </div>
    </div>
    <div class="flex items-center gap-2 shrink-0 font-mono">
      <button type="button" id="btn-reset-log" class="text-xs px-3 py-1.5 rounded-lg border border-neutral-200 hover:border-neutral-400 text-neutral-600 transition-colors">重置</button>
      <button type="button" id="btn-save-log" class="text-xs px-4 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white font-medium transition-colors">保存</button>
    </div>
  </div>
</div>
`;function Aa(t){const e=document.getElementById(t);return e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement||e instanceof HTMLSelectElement?e:null}function Xt(t){var e;return((e=Aa(t))==null?void 0:e.value)||""}let st=N(new Date),Ot=!1,he=!1,Ze="",Cn=!1,pt=null,Y=null,zt=null,F={value:null,prefilled:null,autoDetected:!1},te=null,we=!1,Bt=null,Yt={touched:!1},ft={types:[],intensity:"light"},Qe={timing:"07:30",feeling:"refreshed"},se={green:"23:30",yellow:"01:00"};const Kn=["cardio","strength"],Mt={protein:{chicken:"鸡胸",egg:"蛋",fish:"鱼",beef:"牛肉",soy:"豆制品",yogurt:"酸奶",other:"其他"},staple:{rice:"白米饭",noodle:"面条",grains:"杂粮",potato:"薯类",none:"无主食"},carb:{lt20:"<20g","20_35":"20–35g","35_50":"35–50g",gt50:">50g"},cook:{steam:"蒸煮",stir_fry:"炒",fry:"煎炸",raw:"生食",takeout:"外卖"}};async function io(t){t.insertAdjacentHTML("beforeend",ro),Mo(),Co(),await lo(),await Ne(st)}async function lo(){try{const t=await M.getConfig(),e=t.data||t;e.sleep_green_before&&(se.green=e.sleep_green_before),e.sleep_yellow_before&&(se.yellow=e.sleep_yellow_before),dn()}catch{}}window.addEventListener("sleep-thresholds-updated",t=>{t instanceof CustomEvent&&t.detail&&(t.detail.green&&(se.green=t.detail.green),t.detail.yellow&&(se.yellow=t.detail.yellow),dn())});async function Ne(t){st=t,he=!0;const e=b("input-date");e&&(e.value=t);let n=null;try{const a=Pt(t,-6),s=await M.getHistoryRecords(a,t),o=s&&Array.isArray(s.data)?s.data:Array.isArray(s)?s:[];Y=o.find(r=>r.record_date===ja(t))||null,n=o.find(r=>r.record_date===t)||null,Xn(n),bo(o,t),Ct(),ko(),Cn=!!n,Ze=n?co(n):""}catch(a){console.error("加载单日记录失败:",a)}finally{Ot=!1,he=!1,Dn(),ee(),tn();const a=_o(t);a&&(he=!0,Xn(a),Ct(),he=!1,Ot=!0,ee(),tn(),$("已恢复上次未保存的草稿"));const s=t===N(new Date);if(s&&F.value===null&&In()&&typeof window.HealthTrack.hasStepPermission=="function"&&window.HealthTrack.hasStepPermission()){const o=window.HealthTrack.getTodaySteps();o>0&&(F.value=Math.max(0,Math.min(3e4,Math.round(o))),F.autoDetected=!0,Ct(),ee())}oe(s)}}function co(t){if(!t||!t.updated_at)return"";const e=new Date(t.updated_at);return isNaN(e.getTime())||e.getFullYear()<2e3?"":e.toLocaleTimeString("zh-CN",{hour:"2-digit",minute:"2-digit",hour12:!1})}function Xn(t){t=t||{};const e=(T,D)=>{const S=Aa(T);S&&(S.value=D==null?"":String(D))};if(e("input-weight-am",t.weight_am),e("input-weight-pm",t.weight_pm),e("input-waist",t.waist_size),e("input-journal",t.journal_text||t.journal||""),En(),Tn(),e("sleepBedTime",t.sleep_start_time||t.sleep_bed_time||"00:30"),e("sleepWakeTime",t.sleep_end_time||t.sleep_wake_time||"07:15"),dn(),t.sleep_hours!==null&&t.sleep_hours!==void 0){const T=b("sleepDuration");T&&(T.value=String(t.sleep_hours))}const n=t.exercise||{},a=Array.isArray(n.types)?n.types.slice():n.type&&n.type!=="none"?[n.type]:[];Ua(a),a.length>0?(Va(n.intensity||"light"),e("exerciseDuration",n.duration||40),e("exerciseItems",n.items||"")):(e("exerciseDuration",40),e("exerciseItems",""));const s=t.concerta,o=!!(s&&s.taken),r=b("concertaEnabled");if(r&&(r.checked=o),Ya(o),o){e("concertaTime",s.time||"08:00"),e("concertaDose",String(s.dose||36)),e("focusWork",s.focus_work||4);const T=l("focusWorkText");T&&(T.innerText=(s.focus_work||4)+"分")}const i=s&&s.side_effects||[];document.querySelectorAll("#concertaSideEffects .chip").forEach(T=>{T.classList.toggle("active",i.includes(T.getAttribute("data-key")))});const d=s&&s.compensations||[];document.querySelectorAll("#concertaCompensations .chip").forEach(T=>{T.classList.toggle("active",d.includes(T.getAttribute("data-key")))});const c=t.cold_shower,u=!!(c&&c.enabled),x=b("coldShowerEnabled");x&&(x.checked=u),Ga(u);let h=c&&c.timing||"07:30";h==="morning"?h="07:30":h==="post_workout"?h="18:30":h==="evening"&&(h="22:30"),Ln(h),Xa(c&&c.feeling||"refreshed");let y=(c&&c.duration)!==void 0&&c.duration!==null?Number(c.duration):60;y>0&&y<=10&&(y=y*60),Ka(y),e("coldShowerWaterTemp",c&&c.water_temp!==null&&c.water_temp!==void 0?c.water_temp:""),zt=t.morning_light===!0?"yes":t.morning_light===!1?"no":null,Ra(),F.value=t.steps===null||t.steps===void 0?null:Number(t.steps),F.autoDetected=!1,Ct(),qa(t.lunch||null)}function Na(){var d,c,u;const t=st||((d=b("input-date"))==null?void 0:d.value)||N(new Date),e=Xt,n=x=>x===""||x===null||x===void 0||isNaN(parseFloat(x))?null:parseFloat(x),a=[];document.querySelectorAll("#concertaSideEffects .chip.active").forEach(x=>{const h=x.getAttribute("data-key");h&&a.push(h)});const s=[];document.querySelectorAll("#concertaCompensations .chip.active").forEach(x=>{const h=x.getAttribute("data-key");h&&s.push(h)});const r=!!((c=b("concertaEnabled"))!=null&&c.checked)?{taken:!0,time:e("concertaTime")||"08:00",dose:parseInt(e("concertaDose"),10)||36,focus_work:parseInt(e("focusWork"),10)||4,focus_study:4,daily_tasks:4,social:4,gaming:4,crash_time:"18:00",side_effects:a,compensations:s}:{taken:!1},i=e("coldShowerWaterTemp");return{record_date:t,weight_am:n(e("input-weight-am")),weight_pm:n(e("input-weight-pm")),waist_size:n(e("input-waist")),sleep_hours:n(e("sleepDuration")),sleep_start_time:e("sleepBedTime")||null,sleep_end_time:e("sleepWakeTime")||null,journal_text:e("input-journal")||"",exercise:{types:ft.types.slice(),type:ft.types[0]||"none",duration:parseInt(e("exerciseDuration"),10)||0,intensity:ft.intensity,items:e("exerciseItems")||""},cold_shower:{enabled:!!((u=b("coldShowerEnabled"))!=null&&u.checked),timing:e("coldShowerTime")||Qe.timing||"07:30",duration:parseInt(e("coldShowerDuration"),10)||60,water_temp:i===""?null:parseFloat(i),feeling:Qe.feeling},concerta:r,morning_light:zt==="yes"?!0:zt==="no"?!1:null,steps:F.value,lunch:yo()}}async function uo(){const t=Na(),e=t.record_date,n=nt("btn-save-log");n&&(n.disabled=!0);try{const a=await M.saveRecord(t);a&&(a.code===200||a.status===200||!a.code)?(Ot=!1,Cn=!0,Ze=new Date().toLocaleTimeString("zh-CN",{hour:"2-digit",minute:"2-digit",hour12:!1}),pt&&(clearTimeout(pt),pt=null),$o(e),tn(),$("✓ 保存成功"),Ne(e)):$(a&&a.message||"保存失败",!1)}catch(a){const s=a instanceof Error?a.message:String(a);$("保存失败: "+s,!1)}finally{n&&(n.disabled=!1)}}function po(t){zt=zt===t?null:t,Ra(),K()}function Ra(){document.querySelectorAll("#morningLightPills button").forEach(t=>{t.classList.toggle("active",t.getAttribute("data-val")===zt)})}function In(){return!!(window.HealthTrack&&typeof window.HealthTrack.isStepSensorAvailable=="function"&&window.HealthTrack.isStepSensorAvailable())}function oe(t){const e=document.getElementById("steps-source-badge"),n=document.getElementById("btn-sync-steps");if(!t||!In()){e&&e.classList.add("hidden"),n&&n.classList.add("hidden");return}const a=typeof window.HealthTrack.hasStepPermission=="function"&&window.HealthTrack.hasStepPermission();n&&(n.classList.remove("hidden"),n.innerText=a?"同步":"授权",n.title=a?"同步手机硬件计步器步数":"申请手机计步权限"),e&&(a&&F.autoDetected?e.classList.remove("hidden"):e.classList.add("hidden"))}function kn(t,e){if(typeof t!="number"||t<0){e&&$("未读取到有效步数");return}const n=Math.max(0,Math.min(3e4,Math.round(t)));F.value=n,F.autoDetected=!0,Ct(),oe(!0),ee(),K(),e&&$(`已同步手机计步 ${n.toLocaleString("en-US")} 步`)}function Zn(t=!1){if(!In()){t&&$("当前环境未检测到计步传感器");return}if(!(st===N(new Date))){t&&$("仅支持同步当天的实时步数");return}if(!(typeof window.HealthTrack.hasStepPermission=="function"&&window.HealthTrack.hasStepPermission())){typeof window.HealthTrack.requestStepPermission=="function"&&(window.HealthTrack.requestStepPermission(),t&&$("正在请求手机计步权限…"));return}if(t&&typeof window.HealthTrack.refreshSteps=="function"){we=!0,Bt&&clearTimeout(Bt),Bt=setTimeout(()=>{if(!we)return;we=!1,Bt=null;const s=typeof window.HealthTrack.getTodaySteps=="function"?window.HealthTrack.getTodaySteps():-1;kn(s,!0)},1500),window.HealthTrack.refreshSteps();return}const a=window.HealthTrack.getTodaySteps();kn(a,t)}function fo(t){const e=Number(t);F.value=isNaN(e)?null:Math.max(0,Math.min(2e4,Math.round(e/500)*500)),F.autoDetected=!1,Ct(),oe(st===N(new Date)),K()}function mo(){F.value=null,F.autoDetected=!1,Ct(),oe(st===N(new Date)),K()}function Ct(){const t=b("input-steps");if(!t)return;F.prefilled=F.value===null?te:null;const e=F.value===null?te===null?0:te:F.value;t.value=String(Math.max(0,Math.min(2e4,Math.round(e/500)*500))),xo()}function xo(){const t=F.value,e=document.getElementById("steps-value");e&&(e.innerText=t===null?"--":t.toLocaleString("en-US"));const n=document.getElementById("steps-hint");n&&(t===null&&F.prefilled!==null?n.innerText=`拖动滑块记录 · 已预置昨天 ${F.prefilled.toLocaleString("en-US")} 步`:n.innerText="留空表示当天未记录 · 图表断点")}function bo(t,e){const n=t.find(r=>r.record_date===ja(e));te=n&&n.steps!==null&&n.steps!==void 0?Number(n.steps):null;const a=t.filter(r=>r.record_date!==e&&r.steps!==null&&r.steps!==void 0).map(r=>Number(r.steps)),s=a.length?Math.round(a.reduce((r,i)=>r+i,0)/a.length):null,o=document.getElementById("steps-meta");if(o){const r=te===null?"--":te.toLocaleString("en-US"),i=s===null?"--":s.toLocaleString("en-US");o.innerHTML=`昨 <span class="font-medium text-neutral-700">${r}</span> · 7日均 <span class="font-medium text-neutral-700">${i}</span> 步`}}function go(){const t=document.getElementById("lunch-body"),e=document.getElementById("lunch-icon");if(!t)return;const n=t.classList.toggle("hidden");e&&(e.style.transform=n?"rotate(0deg)":"rotate(180deg)")}function Qn(t){t.parentElement.querySelectorAll(".pill-sm-btn").forEach(e=>e.classList.remove("active")),t.classList.add("active"),Yt.touched=!0,Pa()}function ho(t){t.classList.toggle("active"),Yt.touched=!0,Pa()}function Pa(){Oa(),Fa(),K()}function Oa(){const t=dt("lunch-eaten")==="skipped";["lunch-protein-row","lunch-protein-g-row","lunch-staple-row","lunch-carb-row","lunch-cook-row"].forEach(e=>{const n=document.getElementById(e);n&&n.classList.toggle("hidden",t)})}function dt(t){const e=document.querySelector(`#${t} .pill-sm-btn.active`);return e?e.getAttribute("data-val"):""}function za(t){const e=Number(t);return!t||isNaN(e)||e<=0?"":e<15?"<15g":`约${e}g`}function Fa(){const t=document.getElementById("lunch-summary");if(!t)return;if(!Yt.touched){t.innerText="今天还没记午餐";return}if(dt("lunch-eaten")==="skipped"){t.innerText="今天跳过午餐";return}const e=Array.from(document.querySelectorAll("#lunch-protein .chip.active")).map(s=>Mt.protein[s.getAttribute("data-val")]||""),n=dt("lunch-protein-g"),a=[e.length?e.join("、"):"未选蛋白",za(n),Mt.staple[dt("lunch-staple")]||"",Mt.carb[dt("lunch-carb")]||"",Mt.cook[dt("lunch-cook")]||""].filter(Boolean);t.innerText=a.join(" · ")||"已记午餐（明细空白）"}function vo(t){return t?t.eaten==="skipped"?"跳过":[(t.protein||[]).map(n=>Mt.protein[n]||n).join("、"),za(t.protein_g),Mt.staple[t.staple]||"",Mt.carb[t.carb_g]||"",Mt.cook[t.cooking]||""].filter(Boolean).join(" · "):""}function yo(){if(!Yt.touched)return null;const t=Array.from(document.querySelectorAll("#lunch-protein .chip.active")).map(e=>e.getAttribute("data-val"));return{eaten:dt("lunch-eaten")||"eaten",protein:t,protein_g:parseInt(dt("lunch-protein-g"),10)||0,staple:dt("lunch-staple"),carb_g:dt("lunch-carb"),cooking:dt("lunch-cook")}}function qa(t){if(document.querySelectorAll("#lunch-eaten .pill-sm-btn, #lunch-protein-g .pill-sm-btn, #lunch-staple .pill-sm-btn, #lunch-carb .pill-sm-btn, #lunch-cook .pill-sm-btn").forEach(e=>e.classList.remove("active")),document.querySelectorAll("#lunch-protein .chip").forEach(e=>e.classList.remove("active")),Yt.touched=!!t,t){const e=(n,a)=>{const s=document.querySelector(`#${n} [data-val="${a}"]`);s&&s.classList.add("active")};e("lunch-eaten",t.eaten||"eaten"),(t.protein||[]).forEach(n=>e("lunch-protein",n)),t.protein_g&&e("lunch-protein-g",String(t.protein_g)),t.staple&&e("lunch-staple",t.staple),t.carb_g&&e("lunch-carb",t.carb_g),t.cooking&&e("lunch-cook",t.cooking)}Oa(),Fa()}function wo(){const t=Y&&Y.lunch;if(!t){$("昨天没有午餐记录，先手动记一次",!1);return}qa(t),Yt.touched=!0,K(),$("已沿用昨天的午餐")}function ko(){const t=document.getElementById("lunch-yesterday");if(!t)return;const e=Y&&Y.lunch;t.innerText="昨天："+(e?vo(e):"--")}function Tn(){const t=ce("input-journal"),e=l("btn-clear-journal");!t||!e||(t.value&&t.value.trim().length>0?e.classList.remove("hidden"):e.classList.add("hidden"))}function En(){const t=document.getElementById("input-journal");if(!t)return;t.style.height="auto";const e=Math.min(Math.max(t.scrollHeight,52),240);t.style.height=`${e}px`}function vn(t){if(!t)return NaN;const e=t.trim().split(":");if(e.length!==2)return NaN;const n=parseInt(e[0],10),a=parseInt(e[1],10);if(isNaN(n)||isNaN(a))return NaN;let s=n*60+a;return n>=0&&n<=6&&(s+=24*60),s}function To(t,e,n){const a=vn(t);if(isNaN(a))return"GREEN";let s=vn(e),o=vn(n);return isNaN(s)&&(s=23*60+30),isNaN(o)&&(o=25*60),a<s?"GREEN":a<o?"YELLOW":"RED"}function dn(){var x,h;const t=(x=b("sleepBedTime"))==null?void 0:x.value,e=(h=b("sleepWakeTime"))==null?void 0:h.value;if(!t||!e)return;const[n,a]=t.split(":").map(Number),[s,o]=e.split(":").map(Number);let r=n*60+a,i=s*60+o;i<=r&&(i+=1440);const d=((i-r)/60).toFixed(1),c=b("sleepDuration");c&&(c.value=d);const u=document.getElementById("sleepTagBadge");if(u){const y=To(t,se.green,se.yellow);u.classList.remove("badge-green","badge-yellow","badge-red"),y==="YELLOW"?(u.classList.add("badge-yellow"),u.innerText="● 轻度熬夜"):y==="RED"?(u.classList.add("badge-red"),u.innerText="● 重度熬夜"):(u.classList.add("badge-green"),u.innerText="● 未熬夜")}Dn()}function Eo(){const t=document.getElementById("biohackBody"),e=document.getElementById("accordionIcon");if(!t)return;const n=t.classList.toggle("hidden");e&&(e.style.transform=n?"rotate(0deg)":"rotate(180deg)")}function Ua(t){ft.types=(t||[]).filter(e=>e&&e!=="none"),Wa()}function Lo(t){if(t==="none"){Ua([]);return}const e=ft.types.indexOf(t);e>=0?ft.types.splice(e,1):(ft.types.push(t),ft.types.sort((n,a)=>Kn.indexOf(n)-Kn.indexOf(a))),Wa()}function Wa(){const t=ft.types;document.querySelectorAll("#exerciseTypePills .pill-btn").forEach(n=>{const a=n.getAttribute("data-val");n.classList.toggle("active",a==="none"?t.length===0:t.includes(a))});const e=document.getElementById("exerciseSubForm");e&&e.classList.toggle("hidden",t.length===0)}function Va(t){ft.intensity=t,document.querySelectorAll("#exerciseIntensityPills .pill-sm-btn").forEach(e=>{e.classList.toggle("active",e.getAttribute("data-val")===t)})}function Ya(t){const e=document.getElementById("concertaSubForm");e&&e.classList.toggle("hidden",!t)}function Ga(t){const e=document.getElementById("coldShowerSubForm");e&&e.classList.toggle("hidden",!t)}function Ln(t){Qe.timing=t;const e=b("coldShowerTime");e&&e.value!==t&&(e.value=t),document.querySelectorAll("#csQuickTimingPills .pill-sm-btn").forEach(n=>{n.classList.toggle("active",n.getAttribute("data-time")===t)})}function Ja(t){document.querySelectorAll("#csQuickDurationPills .pill-sm-btn").forEach(e=>{e.classList.toggle("active",Number(e.getAttribute("data-sec"))===Number(t))})}function Ka(t){const e=b("coldShowerDuration");e&&(e.value=String(t)),Ja(t)}function Xa(t){Qe.feeling=t,document.querySelectorAll("#csFeelingPills .pill-sm-btn").forEach(e=>{e.classList.toggle("active",e.getAttribute("data-val")===t)})}function Dn(){const t=parseFloat(Xt("input-weight-am")),e=document.getElementById("diff-weight-am");if(e)if(!isNaN(t)&&Y&&Y.weight_am!==null&&Y.weight_am!==void 0){const d=Math.round((t-Y.weight_am)*10)/10;d<0?e.innerHTML=`<span class="text-emerald-600 font-bold">↓ ${d.toFixed(1)}</span><span class="text-slate-300">晨测</span>`:d>0?e.innerHTML=`<span class="text-rose-500 font-bold">↑ +${d.toFixed(1)}</span><span class="text-slate-300">晨测</span>`:e.innerHTML='<span class="text-neutral-800 font-mono font-semibold">持平</span><span class="text-neutral-300 font-mono">晨测</span>'}else e.innerHTML='<span>昨 --</span><span class="text-slate-300">晨测</span>';const n=parseFloat(Xt("input-weight-pm")),a=document.getElementById("diff-weight-pm");if(a)if(isNaN(n))a.innerHTML='<span>待称</span><span class="text-slate-300">--:--</span>';else if(Y&&Y.weight_pm!==null&&Y.weight_pm!==void 0){const d=Math.round((n-Y.weight_pm)*10)/10;d<0?a.innerHTML=`<span class="text-emerald-600 font-bold">↓ ${d.toFixed(1)}</span><span class="text-slate-300">晚测</span>`:d>0?a.innerHTML=`<span class="text-rose-500 font-bold">↑ +${d.toFixed(1)}</span><span class="text-slate-300">晚测</span>`:a.innerHTML='<span class="text-neutral-800 font-mono font-semibold">持平</span><span class="text-neutral-300 font-mono">晚测</span>'}else a.innerHTML='<span>已记</span><span class="text-slate-300">晚测</span>';const s=parseFloat(Xt("input-waist")),o=document.getElementById("diff-waist");if(o)if(!isNaN(s)&&Y&&Y.waist_size!==null&&Y.waist_size!==void 0){const d=Math.round((s-Y.waist_size)*10)/10;d<0?o.innerHTML=`<span class="text-indigo-600 font-bold">↓ ${d.toFixed(1)}</span><span class="text-slate-300">紧实</span>`:d>0?o.innerHTML=`<span class="text-amber-600 font-bold">↑ +${d.toFixed(1)}</span><span class="text-slate-300">略增</span>`:o.innerHTML='<span class="text-neutral-800 font-mono font-semibold">持平</span><span class="text-neutral-300 font-mono">稳定</span>'}else o.innerHTML='<span>平稳</span><span class="text-slate-300">标准</span>';const r=parseFloat(Xt("sleepDuration")),i=document.getElementById("diff-sleep");if(i)if(!isNaN(r)&&Y&&Y.sleep_hours!==null&&Y.sleep_hours!==void 0){const d=Math.round((r-Y.sleep_hours)*10)/10;d<0?i.innerHTML=`<span class="text-amber-600 font-bold">较前 ${d.toFixed(1)}h · 偏短</span>`:d>0?i.innerHTML=`<span class="text-emerald-600 font-bold">较前 +${d.toFixed(1)}h · 充足</span>`:i.innerHTML='<span class="text-neutral-800 font-mono font-semibold">较前 持平 · 规律</span>'}else i.innerHTML="<span>较昨 -- · 节律</span>"}function ee(){const t=a=>Xt(a).trim()!=="";let e=0;(t("input-weight-am")||t("input-weight-pm"))&&e++,t("input-waist")&&e++,t("sleepDuration")&&e++,zt!==null&&e++,F.value!==null&&e++,Yt.touched&&e++;const n=document.getElementById("log-count");n&&(n.innerText=`${e}/6`,n.className=e>=6?"text-emerald-600":"text-slate-600")}function K(){if(he)return;Ot=!0,ee(),tn(),pt&&clearTimeout(pt);const t=st;pt=setTimeout(()=>{pt=null,Za(t)},400)}function So(){pt&&(clearTimeout(pt),pt=null),Ot&&Za(st)}function tn(){const t=document.getElementById("save-text"),e=document.getElementById("save-dot");!t||!e||(Ot?(e.className="w-2 h-2 rounded-full bg-amber-400 animate-pulse",t.innerText="未保存"):Cn?(e.className="w-2 h-2 rounded-full bg-emerald-500",t.innerText=`已同步落库${Ze?" ("+Ze+")":""}`):(e.className="w-2 h-2 rounded-full bg-neutral-300",t.innerText="未修改"))}function Hn(t){return`ht_log_draft_${t}`}function Za(t){if(t=t||st,!!t)try{localStorage.setItem(Hn(t),JSON.stringify(Na()))}catch{}}function _o(t){try{const e=localStorage.getItem(Hn(t));if(!e)return null;const n=JSON.parse(e);return n&&n.record_date===t?n:null}catch{return null}}function $o(t){try{localStorage.removeItem(Hn(t))}catch{}}function Mo(t=14){try{const e=Pt(N(new Date),-t),n=[];for(let a=0;a<localStorage.length;a++){const s=localStorage.key(a);if(!s)continue;const o=/^ht_log_draft_(\d{4}-\d{2}-\d{2})$/.exec(s);o&&o[1]<e&&n.push(s)}n.forEach(a=>localStorage.removeItem(a))}catch{}}async function ta(t){if(t&&t!==st){if(Ot){if(!await tt(`当前日期还有未保存的改动（草稿已自动保存），确定切换到 ${t}？`,{title:"未保存改动",confirmText:"仍然切换",danger:!1})){const n=b("input-date");n&&(n.value=st);return}So()}await Ne(t)}}function Co(){var s,o,r,i,d,c,u,x,h,y,T,D,S,I,v,_,C,J,X,ht,vt,Et,Ht;const t=b("input-date");t&&t.addEventListener("change",g=>{g.currentTarget instanceof HTMLInputElement&&ta(g.currentTarget.value)}),(s=l("btn-today-date"))==null||s.addEventListener("click",()=>{const g=N(new Date);ta(g)}),(o=l("morningLightPills"))==null||o.addEventListener("click",g=>{const f=A(g.target,"button[data-val]");f&&po(f.getAttribute("data-val"))}),(r=b("input-steps"))==null||r.addEventListener("input",g=>{g.currentTarget instanceof HTMLInputElement&&fo(g.currentTarget.value)}),(i=l("btn-clear-steps"))==null||i.addEventListener("click",mo),(d=l("btn-sync-steps"))==null||d.addEventListener("click",()=>Zn(!0)),window.onStepPermissionResult=g=>{g?($("已授权手机计步"),Zn(!1)):$("未获得计步权限"),oe(st===N(new Date))},window.onNativeStepsUpdated=g=>{const f=st===N(new Date);if(we){if(we=!1,Bt&&(clearTimeout(Bt),Bt=null),!f)return;kn(g,!0);return}if(!f||typeof g!="number"||g<=0||F.value!==null&&!F.autoDetected)return;const L=Math.max(0,Math.min(3e4,Math.round(g)));F.value!==L&&(F.value=L,F.autoDetected=!0,Ct(),oe(!0),ee())},["input-weight-am","input-weight-pm","input-waist","sleepBedTime","sleepWakeTime","sleepDuration","input-journal","exerciseDuration","exerciseItems","concertaTime","concertaDose","focusWork","coldShowerTime","coldShowerDuration","coldShowerWaterTemp"].forEach(g=>{const f=document.getElementById(g);f&&f.addEventListener("input",()=>{g==="sleepBedTime"||g==="sleepWakeTime"?dn():Dn(),K()})});const n=document.getElementById("input-journal"),a=document.getElementById("main-content");n&&(n.addEventListener("focus",()=>{a&&(a.style.paddingBottom="96px"),setTimeout(()=>{n.scrollIntoView({behavior:"smooth",block:"center"})},120)}),n.addEventListener("blur",()=>{a&&(a.style.paddingBottom="")}),n.addEventListener("input",()=>{En(),Tn()})),(c=document.getElementById("btn-clear-journal"))==null||c.addEventListener("click",async()=>{const g=ce("input-journal");if(!g||!g.value)return;await tt("确定清空自由记录吗？",{title:"清空自由记录",confirmText:"清空",danger:!0})&&(g.value="",En(),Tn(),K())}),(u=l("lunch-toggle"))==null||u.addEventListener("click",g=>{A(g.target,"#btn-lunch-template")||go()}),(x=l("btn-lunch-template"))==null||x.addEventListener("click",g=>{g.stopPropagation(),wo()}),(h=l("lunch-eaten"))==null||h.addEventListener("click",g=>{const f=A(g.target,".pill-sm-btn");f&&Qn(f)}),(y=l("lunch-protein"))==null||y.addEventListener("click",g=>{const f=A(g.target,".chip");f&&ho(f)}),["lunch-protein-g","lunch-staple","lunch-carb","lunch-cook"].forEach(g=>{var f;(f=l(g))==null||f.addEventListener("click",L=>{const V=A(L.target,".pill-sm-btn");V&&Qn(V)})}),(T=l("biohack-toggle"))==null||T.addEventListener("click",Eo),(D=l("exerciseTypePills"))==null||D.addEventListener("click",g=>{const f=A(g.target,".pill-btn");f&&(Lo(f.getAttribute("data-val")),K())}),(S=l("exerciseIntensityPills"))==null||S.addEventListener("click",g=>{const f=A(g.target,".pill-sm-btn");f&&(Va(f.getAttribute("data-val")),K())}),(I=b("concertaEnabled"))==null||I.addEventListener("change",g=>{g.currentTarget instanceof HTMLInputElement&&(Ya(g.currentTarget.checked),K())}),(v=b("focusWork"))==null||v.addEventListener("input",g=>{const f=l("focusWorkText");g.currentTarget instanceof HTMLInputElement&&f&&(f.innerText=g.currentTarget.value+"分"),K()}),["concertaSideEffects","concertaCompensations"].forEach(g=>{var f;(f=l(g))==null||f.addEventListener("click",L=>{const V=A(L.target,".chip");V&&(V.classList.toggle("active"),K())})}),(_=b("coldShowerEnabled"))==null||_.addEventListener("change",g=>{g.currentTarget instanceof HTMLInputElement&&(Ga(g.currentTarget.checked),K())}),(C=b("coldShowerTime"))==null||C.addEventListener("change",g=>{g.currentTarget instanceof HTMLInputElement&&(Ln(g.currentTarget.value),K())}),(J=l("csQuickTimingPills"))==null||J.addEventListener("click",g=>{const f=A(g.target,".pill-sm-btn");f&&(Ln(f.getAttribute("data-time")),K())}),(X=b("coldShowerDuration"))==null||X.addEventListener("input",g=>{g.currentTarget instanceof HTMLInputElement&&(Ja(g.currentTarget.value),K())}),(ht=l("csQuickDurationPills"))==null||ht.addEventListener("click",g=>{const f=A(g.target,".pill-sm-btn");f&&(Ka(Number(f.getAttribute("data-sec"))),K())}),(vt=l("csFeelingPills"))==null||vt.addEventListener("click",g=>{const f=A(g.target,".pill-sm-btn");f&&(Xa(f.getAttribute("data-val")),K())}),(Et=document.getElementById("btn-save-log"))==null||Et.addEventListener("click",uo),(Ht=document.getElementById("btn-reset-log"))==null||Ht.addEventListener("click",()=>Ne(st))}const P={token:null,preview:null,mode:"merge",skipErrors:!1,busy:!1};let ea=!1;function Io(){if(ea)return;const t=l("import-modal"),e=l("memo-import-modal");if(!t&&!e)return;ea=!0,t==null||t.addEventListener("click",s=>{if(s.target===t){Sn();return}const o=A(s.target,"[data-action]");if(!o)return;const r=o.dataset.action;r==="import-close"?Sn():r==="imp-pick"?Bo():r==="imp-reselect"?cn():r==="imp-mode"?Qa(o):r==="imp-confirm"&&Oo()});const n=b("import-file-input");n==null||n.addEventListener("change",s=>{s.currentTarget instanceof HTMLInputElement&&jo(s.currentTarget)});const a=b("import-skip-errors");a==null||a.addEventListener("change",s=>{s.currentTarget instanceof HTMLInputElement&&Po(s.currentTarget)}),e==null||e.addEventListener("click",s=>{if(s.target===e){nn();return}const o=A(s.target,"[data-action]");if(!o)return;const r=o.dataset.action;r==="memo-close"?nn():r==="memo-preview"&&qo()})}function W(t,e){var n;(n=l(t))==null||n.classList.toggle("hidden",!e)}function cn(){P.token=null,P.preview=null,P.mode="merge",P.skipErrors=!1,P.busy=!1;const t=b("import-file-input");t&&(t.value=""),W("import-step-pick",!0),W("import-step-preview",!1),W("import-step-options",!1),W("import-fatal",!1),W("import-dup-tip",!1),W("import-issue-wrap",!1),W("import-diff-wrap",!1),W("import-result",!1),W("import-skip-wrap",!1),W("import-pick-btn",!0);const e=b("import-skip-errors");e&&(e.checked=!1);const n=l("import-result");n&&(n.textContent="");const a=l("import-subtitle");a&&(a.textContent="预检不写入数据，确认后才会导入"),_e(!1),Ft(!1);const s=document.querySelector('#import-step-options button[data-mode="merge"]');s instanceof HTMLElement&&Qa(s)}function Ft(t){P.busy=t;const e=nt("import-pick-btn");e&&(e.disabled=t,e.classList.toggle("opacity-50",t),e.textContent=t?"预检中…":"选择文件");const n=nt("memo-preview-btn");n&&(n.disabled=t,n.classList.toggle("opacity-50",t),n.textContent=t?"预检中…":"预检");const a=nt("import-confirm-btn");a&&t&&(a.disabled=!0,a.classList.add("opacity-50"))}function _e(t,e){const n=nt("import-confirm-btn");n&&(n.disabled=!t,n.classList.toggle("opacity-50",!t),n.textContent=e||(P.preview&&P.preview.errors>0&&P.skipErrors?"跳过错误行并导入":"确认导入"))}function Do(){var t;cn(),(t=l("import-modal"))==null||t.classList.remove("hidden")}function Sn(){var t;(t=l("import-modal"))==null||t.classList.add("hidden")}function Ho(t){var e;cn(),(e=l("import-modal"))==null||e.classList.remove("hidden"),Bn(t)}function Bo(){var t;P.busy||(t=b("import-file-input"))==null||t.click()}function jo(t){const e=t.files&&t.files[0];if(e){if(e.size>5*1024*1024){$("文件超过 5 MB，请按年份拆分后导入",!1),t.value="";return}Ao(e)}}async function Ao(t){Ft(!0);try{const e=new FormData;e.append("file",t),e.append("file_name",t.name||"");const n=await M.previewImportFile(e);if(!n||!n.data){en("预检失败：服务端返回异常");return}Bn(n.data)}catch(e){const n=e instanceof Error?e.message:"网络错误";en("预检失败："+n)}finally{Ft(!1)}}function en(t){W("import-step-pick",!0),W("import-step-preview",!1),W("import-result",!0);const e=l("import-result");e&&(e.className="text-xs rounded-xl px-3 py-2.5 bg-rose-50 text-rose-600",e.textContent=t)}function Bn(t){P.preview=t,P.token=t.token||null,P.skipErrors=!1,W("import-step-pick",!1),W("import-step-preview",!0),W("import-step-options",!0),W("import-result",!1);const e=t.source_type==="json"?"JSON 备份":t.source_type==="memo"?"备忘录粘贴":"CSV 文件",n=t.file_size?Da(t.file_size):"",a=t.source_type==="memo"?"":' · <button type="button" data-action="imp-reselect" class="text-neutral-900 font-semibold underline underline-offset-2">重新选择</button>',s=l("import-file-meta");s&&(s.innerHTML=`<span class="font-bold text-slate-700">${E(t.file_name||e)}</span> · ${e}${n?" · "+n:""} · 编码 ${E(t.encoding||"—")}${a}`);const o=l("imp-stat-total"),r=l("imp-stat-inserted"),i=l("imp-stat-updated"),d=l("imp-stat-warnings"),c=l("imp-stat-errors");o&&(o.textContent=String(t.total_rows||0)),r&&(r.textContent=String(t.inserted||0)),i&&(i.textContent=String(t.updated||0)),d&&(d.textContent=String(t.warnings||0)),c&&(c.textContent=String(t.errors||0));const u=l("import-dup-tip");u&&(t.duplicate?(u.classList.remove("hidden"),u.innerHTML=`这个文件在 ${E((t.duplicate.created_at||"").slice(0,10))} 已导入过一次（新增 ${t.duplicate.inserted} / 更新 ${t.duplicate.updated}），请确认不是重复操作。`):u.classList.add("hidden"));const x=l("import-fatal");x&&(t.fatal?(x.classList.remove("hidden"),x.textContent=t.fatal):x.classList.add("hidden")),No(t),Ro(t);const h=(t.errors||0)>0;W("import-skip-wrap",h&&!t.fatal);const y=b("import-skip-errors");y&&(y.checked=!1),_e(!!t.token&&!t.fatal&&(!h||P.skipErrors))}function No(t){const e=l("import-issue-wrap"),n=l("import-issue-list"),a=l("import-issue-count");if(!e||!n)return;const s=(t.issues||[]).filter(o=>o.level==="error"||o.level==="warning");if(!s.length){e.classList.add("hidden");return}e.classList.remove("hidden"),a&&(a.textContent=`共 ${t.errors||0} 条错误 / ${t.warnings||0} 条警告`+(t.issues_truncated?"（仅显示前 500 条）":"")),n.innerHTML=s.slice(0,50).map(o=>{const r=o.level==="error";return`<div class="flex items-start space-x-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5">
      <span class="text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 ${r?"bg-rose-100 text-rose-600":"bg-amber-100 text-amber-700"}">${r?"错误":"警告"}</span>
      <span class="text-[11px] text-slate-600 leading-snug break-all">第 ${o.line} 行${o.date?" · "+E(o.date):""}：${E(o.message)}</span>
    </div>`}).join("")}function Ro(t){const e=l("import-diff-wrap"),n=l("import-diff-list"),a=l("import-diff-count");if(!e||!n)return;const s=t.row_diffs||[];if(!s.length){e.classList.add("hidden");return}e.classList.remove("hidden"),a&&(a.textContent=`前 ${s.length} 条`+(t.diffs_truncated?"（还有更多）":"")),n.innerHTML=s.slice(0,30).map(o=>{const r=o.action==="insert",i=(o.changes||[]).slice(0,4).map(d=>{const c=d.old===""?"空":d.old,u=d.new===""?"空":d.new;return`${d.label} ${c}→${u}`}).join("，");return`<div class="rounded-lg bg-white border border-slate-100 px-2.5 py-1.5">
      <div class="flex items-center justify-between text-[11px]">
        <span class="font-bold text-slate-700">${E(o.date)}</span>
        <span class="${r?"text-emerald-600":"text-neutral-900 font-semibold"}">${r?"新增":"更新"}</span>
      </div>
      ${i?`<p class="text-[10px] text-slate-400 mt-0.5 break-all">${E(i)}</p>`:""}
    </div>`}).join("")}function Qa(t){t&&(P.mode=t.getAttribute("data-mode")||"merge",document.querySelectorAll("#import-step-options button[data-mode]").forEach(e=>{const n=e===t;e.className=n?"w-full text-left px-3.5 py-2.5 rounded-xl border border-neutral-900 ring-1 ring-neutral-900 bg-neutral-50 transition-all":"w-full text-left px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white transition-all"}))}function Po(t){P.skipErrors=!!(t&&t.checked);const e=P.preview,n=!!(e&&(e.errors||0)>0);_e(!!(e&&e.token&&!e.fatal&&(!n||P.skipErrors)))}async function Oo(){if(P.busy)return;if(!P.token){$("预检已失效，请重新选择文件",!1);return}const t=P.preview||{};if((t.errors||0)>0&&!P.skipErrors){$("存在错误行：请勾选「跳过错误行」，或修正文件后重新导入",!1);return}const e=P.mode==="overwrite"?"替换（空值会清空旧数据）":"合并（空单元格保留旧值）";if(!await tt(`将写入 ${t.inserted||0} 条新增记录、更新 ${t.updated||0} 条已有记录，冲突处理方式：${e}${P.skipErrors?"，并跳过 "+(t.errors||0)+" 条错误行":""}。写入过程为单个事务，失败会整体回滚。`,{title:"确认导入？",confirmText:"开始导入",danger:!1}))return;Ft(!0);const a=l("import-result");try{const s=await M.confirmImport({token:P.token,conflict_mode:P.mode,skip_errors:P.skipErrors}),o=s&&s.data;if(!o)throw new Error("导入失败：返回数据异常");a&&(a.classList.remove("hidden"),a.className="text-xs rounded-xl px-3 py-2.5 bg-emerald-50 text-emerald-700",a.innerHTML=`<span class="font-bold">导入完成</span><br>新增 ${o.inserted||0} 条 · 更新 ${o.updated||0} 条${o.skipped?" · 跳过 "+o.skipped+" 行":""}<br>可在「导入记录」中查看本次明细。`),W("import-step-options",!1),W("import-skip-wrap",!1),P.token=null,_e(!1,"已完成"),$("导入完成",!0),zo()}catch(s){if(a){a.classList.remove("hidden"),a.className="text-xs rounded-xl px-3 py-2.5 bg-rose-50 text-rose-600";const o=s instanceof Le&&s.status===409?"预检已过期，请重新选择文件：":"导入失败：";a.textContent=o+(s instanceof Error?s.message:"网络错误")}s instanceof Le&&s.status&&_e(!1),$("导入失败",!1)}finally{Ft(!1)}}function zo(){var e;const t=et.state.currentTab||"log";if(t==="log"){const n=(e=b("input-date"))==null?void 0:e.value;n&&Ne(n)}else Tt(t)}function Fo(){var e;const t=_a("memo-year-base");if(t){const n=new Date().getFullYear();t.innerHTML=[n,n-1,n-2].map(a=>`<option value="${a}">${a} 年</option>`).join("")}(e=l("memo-import-modal"))==null||e.classList.remove("hidden")}function nn(){var t;(t=l("memo-import-modal"))==null||t.classList.add("hidden")}async function qo(){var a,s,o;const t=((a=ce("memo-import-text"))==null?void 0:a.value)||"";if(!t.trim()){$("请先粘贴备忘录内容",!1);return}const e=Number((s=_a("memo-year-base"))==null?void 0:s.value)||new Date().getFullYear();nn(),cn(),(o=l("import-modal"))==null||o.classList.remove("hidden"),W("import-step-pick",!1);const n=l("import-subtitle");n&&(n.textContent="正在预检粘贴内容…"),Ft(!0);try{const r=await M.previewImportMemo(t,e);if(n&&(n.textContent="预检不写入数据，确认后才会导入"),!r||!r.data){W("import-step-pick",!0);const i=l("import-pick-btn");i&&(i.textContent="选择文件"),en("预检失败：服务端返回异常")}else Bn(r.data)}catch(r){n&&(n.textContent="预检不写入数据，确认后才会导入"),W("import-step-pick",!0);const i=l("import-pick-btn");i&&(i.textContent="选择文件");const d=r instanceof Error?r.message:"网络错误";en("预检失败："+d)}finally{Ft(!1)}}const Uo={success:{label:"成功",cls:"bg-emerald-50 text-emerald-600"},partial:{label:"部分成功",cls:"bg-amber-50 text-amber-700"},failed:{label:"失败",cls:"bg-rose-50 text-rose-600"},interrupted:{label:"中断",cls:"bg-rose-50 text-rose-600"},pending:{label:"进行中",cls:"bg-slate-100 text-slate-500"}};let na=!1;function Wo(){if(na)return;const t=l("import-batches-modal");t&&(na=!0,t.addEventListener("click",e=>{if(e.target===t){$e();return}const n=A(e.target,"[data-action]");if(!n)return;const a=n.dataset.action;if(a==="batches-close"){$e();return}const s=Number(n.dataset.id);s&&(a==="batch-detail"?Jo(s):a==="batch-failed"?Xo(s):a==="batch-retry"&&Ko(s))}))}function Vo(){var t;(t=l("import-batches-modal"))==null||t.classList.remove("hidden"),Yo()}function $e(){var t;(t=l("import-batches-modal"))==null||t.classList.add("hidden")}async function Yo(){const t=l("batches-list");if(t){t.innerHTML='<p class="text-xs text-slate-400 text-center py-8">加载中…</p>';try{const e=await M.getImportBatches(20),n=e&&Array.isArray(e.data)?e.data:[];Go(n)}catch(e){const n=e instanceof Error?e.message:"网络错误";t.innerHTML=`<p class="text-xs text-rose-500 text-center py-8">加载失败：${E(n)}</p>`}}}function Go(t){const e=l("batches-list");if(e){if(!t.length){e.innerHTML='<p class="text-xs text-slate-400 text-center py-8">还没有导入记录</p>';return}e.innerHTML=t.map(n=>{const a=Uo[n.status]||{label:n.status,cls:"bg-slate-100 text-slate-500"},s=n.source_type==="json"?"JSON 备份":n.source_type==="memo"?"备忘录":"CSV",o=String(n.created_at||"").replace("T"," ").slice(0,16),r=[];return r.push(`<button type="button" data-action="batch-detail" data-id="${n.id}" class="px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-bold text-slate-600 hover:bg-slate-200">详情</button>`),n.has_cache&&n.errors>0&&r.push(`<button type="button" data-action="batch-failed" data-id="${n.id}" class="px-2.5 py-1 rounded-lg bg-amber-100 text-[11px] font-bold text-amber-700 hover:bg-amber-200">失败行</button>`),n.retryable&&r.push(`<button type="button" data-action="batch-retry" data-id="${n.id}" class="px-2.5 py-1 rounded-lg bg-neutral-900 text-[11px] font-mono font-medium text-white hover:bg-neutral-800">重试</button>`),`<div class="rounded-xl border border-neutral-200 px-3.5 py-3">
      <div class="flex items-start justify-between gap-2">
        <p class="text-sm font-bold text-slate-800 truncate">${E(n.file_name||s)}</p>
        <span class="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${a.cls}">${a.label}</span>
      </div>
      <p class="text-[10px] text-slate-400 mt-0.5">${s} · ${E(o)} · 共 ${n.total_rows||0} 行${n.attempt_no>1?" · 第 "+n.attempt_no+" 次尝试":""}</p>
      <p class="text-[11px] text-slate-500 mt-1">新增 ${n.inserted||0} · 更新 ${n.updated||0} · 跳过 ${n.skipped||0} · 警告 ${n.warnings||0} · 错误 ${n.errors||0}</p>
      ${n.error_message?`<p class="text-[10px] text-rose-500 mt-1 break-all">${E(n.error_message)}</p>`:""}
      <div class="flex flex-wrap gap-1.5 mt-2">${r.join("")}</div>
      <div id="batch-issues-${n.id}" class="hidden mt-2 space-y-1"></div>
    </div>`}).join("")}}async function Jo(t){const e=l("batch-issues-"+t);if(e){if(!e.classList.contains("hidden")){e.classList.add("hidden");return}if(e.classList.remove("hidden"),e.dataset.loaded!=="1"){e.dataset.loaded="1",e.innerHTML='<p class="text-[11px] text-slate-400">加载中…</p>';try{const n=await M.getImportBatchDetail(t),a=n&&n.data&&n.data.issues?n.data.issues:[];if(!a.length){e.innerHTML='<p class="text-[11px] text-slate-400">没有行级问题</p>';return}e.innerHTML=a.slice(0,50).map(s=>{const o=s.level==="error";return`<div class="flex items-start space-x-1.5 rounded-lg bg-slate-50 px-2 py-1">
        <span class="text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 ${o?"bg-rose-100 text-rose-600":"bg-amber-100 text-amber-700"}">${o?"错误":"警告"}</span>
        <span class="text-[10px] text-slate-600 leading-snug break-all">第 ${s.line} 行${s.date?" · "+E(s.date):""}：${E(s.message)}</span>
      </div>`}).join("")}catch{e.innerHTML='<p class="text-[11px] text-rose-500">明细加载失败</p>'}}}}async function Ko(t){if(await tt("将使用该批次缓存的原文件重新执行预检，确认无误后需手动点击「确认导入」才会写入数据。",{title:"重试该批次导入？",confirmText:"重新预检",danger:!1}))try{const n=await M.retryImportBatch(t);if(!n||!n.data){$("重试失败",!1);return}$e(),Ho(n.data),$("已重新预检，请确认后写入",!0)}catch(n){const a=n instanceof Error?n.message:"网络错误";$("重试失败："+a,!1)}}async function Xo(t){await tt(`将导出批次 #${t} 中的失败行（HealthTrack_failed_rows_${t}.csv），修正后可重新导入。`,{title:"导出失败行？",confirmText:"确认下载",danger:!1})&&($e(),Ha(`/api/v1/import/batches/${t}/failed-rows`,`HealthTrack_failed_rows_${t}.csv`,"失败行已下载，可修正后重新导入"))}function Zo(t){t.insertAdjacentHTML("beforeend",Ys),Js(),Io(),Wo()}function Qo(t){var s,o,r,i,d;t.insertAdjacentHTML("beforeend",`
    <!-- 数据管理底部面板：导入与导出的统一入口 -->
    <div id="data-sheet" class="hidden fixed inset-0 z-[60] bg-neutral-950/40 backdrop-blur-sm flex items-end sm:items-center justify-center">
      <section class="w-full max-w-md sm:max-w-sm bg-white rounded-t-xl sm:rounded-xl border border-neutral-200 shadow-lg overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="data-sheet-title">
        <div class="flex items-center justify-between px-5 pt-4 pb-3 border-b border-neutral-100">
          <div>
            <h2 id="data-sheet-title" class="font-bold text-neutral-900 text-sm">数据管理</h2>
            <p class="text-[11px] font-mono text-neutral-400 mt-0.5">历史数据导入与安全备份</p>
          </div>
          <button id="btn-close-datasheet" aria-label="关闭数据管理" class="w-8 h-8 rounded-lg hover:bg-neutral-100 text-neutral-500 font-mono flex items-center justify-center">✕</button>
        </div>
        <div class="px-5 py-4 space-y-3 font-mono">
          <div>
            <p class="text-[10px] font-medium text-neutral-400 mb-1.5 uppercase tracking-wider">导入</p>
            <div class="space-y-1.5">
              <button id="btn-open-file-import" class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50 transition-all text-left">
                <span class="flex items-center space-x-2.5">
                  <svg class="w-4 h-4 text-neutral-500 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"/></svg>
                  <span>
                    <span class="block text-xs font-medium text-neutral-800">从文件导入</span>
                    <span class="block text-[10px] text-neutral-400 mt-0.5">CSV 模板 / JSON 备份</span>
                  </span>
                </span>
                <span class="text-neutral-400 text-xs">›</span>
              </button>
              <button id="btn-open-memo-import" class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50 transition-all text-left">
                <span class="flex items-center space-x-2.5">
                  <svg class="w-4 h-4 text-neutral-500 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"/></svg>
                  <span>
                    <span class="block text-xs font-medium text-neutral-800">便签文本导入</span>
                    <span class="block text-[10px] text-neutral-400 mt-0.5">多日自然语言快速解析</span>
                  </span>
                </span>
                <span class="text-neutral-400 text-xs">›</span>
              </button>
            </div>
            <div class="grid grid-cols-2 gap-2 mt-2">
              <button id="btn-open-batches" class="py-2 rounded-lg border border-neutral-200 hover:border-neutral-400 text-[11px] font-medium text-neutral-600 transition-colors">导入记录</button>
              <button id="btn-dl-template" class="py-2 rounded-lg border border-neutral-200 hover:border-neutral-400 text-[11px] font-medium text-neutral-600 transition-colors">下载模板</button>
            </div>
          </div>
          <div class="pt-2 border-t border-neutral-100">
            <p class="text-[10px] font-medium text-neutral-400 mb-1.5 uppercase tracking-wider">导出</p>
            <button id="btn-open-export" class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50 transition-all text-left">
              <span class="flex items-center space-x-2.5">
                <svg class="w-4 h-4 text-neutral-500 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"/></svg>
                <span>
                  <span class="block text-xs font-medium text-neutral-800">导出数据备份</span>
                  <span class="block text-[10px] text-neutral-400 mt-0.5">支持 Excel / JSON 完整包</span>
                </span>
              </span>
              <span class="text-neutral-400 text-xs">›</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  `);const n=document.getElementById("data-sheet"),a=document.getElementById("btn-close-datasheet");n==null||n.addEventListener("click",c=>{c.target===n&&$t()}),a==null||a.addEventListener("click",$t),(s=document.getElementById("btn-open-file-import"))==null||s.addEventListener("click",()=>{$t(),Do()}),(o=document.getElementById("btn-open-memo-import"))==null||o.addEventListener("click",()=>{$t(),Fo()}),(r=document.getElementById("btn-open-batches"))==null||r.addEventListener("click",()=>{$t(),Vo()}),(i=document.getElementById("btn-dl-template"))==null||i.addEventListener("click",async()=>{await tt("将下载 CSV 导入模板（HealthTrack_import_template.csv），用于按列填写历史健康数据。",{title:"下载导入模板？",confirmText:"确认下载",danger:!1})&&($t(),Ha("/api/v1/import/template","HealthTrack_import_template.csv","模板已下载"))}),(d=document.getElementById("btn-open-export"))==null||d.addEventListener("click",()=>{$t(),Ks()})}function tr(){var t;(t=document.getElementById("data-sheet"))==null||t.classList.remove("hidden")}function $t(){var t;(t=document.getElementById("data-sheet"))==null||t.classList.add("hidden")}function er(t){var n,a;t.insertAdjacentHTML("afterbegin",`
    <header class="pt-4 pb-3 px-5 bg-white border-b border-neutral-200/80 flex justify-between items-center shrink-0 z-10">
      <div class="flex items-center space-x-2.5">
        <!-- HT 极简黑色单线圆环标识 -->
        <div class="w-8 h-8 rounded-lg border border-neutral-900 text-neutral-900 flex items-center justify-center font-black text-[11px] tracking-tight">HT</div>
        <div>
          <h1 class="text-sm font-bold text-neutral-900 leading-none tracking-tight">HealthTrack</h1>
          <p class="text-[10px] font-medium text-neutral-400 mt-0.5 tracking-wide font-mono">HEALTH · TRACK</p>
        </div>
      </div>
      <div class="flex items-center space-x-1.5">
        <!-- 设置按钮：1.5px 极细齿轮 SVG -->
        <button id="btn-open-settings" title="AI 设置" aria-label="AI 设置" class="w-8 h-8 rounded-lg border border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50 active:scale-95 text-neutral-500 transition-all flex items-center justify-center">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        </button>
        <!-- 数据按钮：1.5px 极细盒子 SVG + 文字 -->
        <button id="btn-open-data" title="数据管理：导入与导出" class="h-8 px-2.5 border border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50 active:scale-95 text-neutral-600 rounded-lg transition-all flex items-center space-x-1.5 text-[11px] font-medium">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          <span>数据</span>
        </button>
      </div>
    </header>
  `),(n=document.getElementById("btn-open-settings"))==null||n.addEventListener("click",()=>{zs()}),(a=document.getElementById("btn-open-data"))==null||a.addEventListener("click",()=>{tr()})}function nr(t,e){t.insertAdjacentHTML("beforeend",`
    <nav class="shrink-0 flex border-t border-neutral-200/80 bg-white pb-5 pt-2 px-2 justify-between z-10" id="bottom-nav">
      <button data-tab="log" id="tab-log" class="ht-nav-btn active flex flex-col items-center flex-1 text-neutral-900 transition-all active:scale-95">
        <svg class="w-[18px] h-[18px] mb-1" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>
        <span class="text-[10px] font-medium font-mono">记一笔</span>
      </button>
      <button data-tab="dash" id="tab-dash" class="ht-nav-btn flex flex-col items-center flex-1 text-neutral-400 hover:text-neutral-700 transition-all active:scale-95">
        <svg class="w-[18px] h-[18px] mb-1" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="12" width="4" height="9"/><rect x="10" y="8" width="4" height="13"/><rect x="17" y="4" width="4" height="17"/></svg>
        <span class="text-[10px] font-medium font-mono">看板</span>
      </button>
      <button data-tab="insight" id="tab-insight" class="ht-nav-btn flex flex-col items-center flex-1 text-neutral-400 hover:text-neutral-700 transition-all active:scale-95 relative">
        <svg class="w-[18px] h-[18px] mb-1" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
        <span class="text-[10px] font-medium font-mono">洞察</span>
      </button>
      <button data-tab="evening" id="tab-evening" class="ht-nav-btn flex flex-col items-center flex-1 text-neutral-400 hover:text-neutral-700 transition-all active:scale-95">
        <svg class="w-[18px] h-[18px] mb-1" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        <span class="text-[10px] font-medium font-mono">睡前</span>
      </button>
    </nav>
  `);const a=document.getElementById("bottom-nav");a==null||a.addEventListener("click",s=>{const o=A(s.target,"button[data-tab]");if(!o)return;const r=o.getAttribute("data-tab");typeof e=="function"&&e(r)}),et.subscribe(s=>{const o=s.currentTab,r=o==="history"||o==="compare"?"insight":o==="trend"||o==="trend-detail"?"dash":o;["log","dash","insight","evening"].forEach(i=>{const d=document.getElementById(`tab-${i}`);d&&(i===r?(d.classList.add("active","text-neutral-900"),d.classList.remove("text-neutral-400")):(d.classList.remove("active","text-neutral-900"),d.classList.add("text-neutral-400")))})})}const ne="ht-date-picker-modal",ar=["周日","周一","周二","周三","周四","周五","周六"];let G=null,qt=new Date().getFullYear(),Ut=new Date().getMonth(),At=N(new Date),aa=!1;function sr(t,e){const a=new Date(t,e,1).getDay(),s=[];for(let o=0;o<42;o++){const r=new Date(t,e,1-a+o);s.push({ymd:N(r),day:r.getDate(),inMonth:r.getFullYear()===t&&r.getMonth()===e})}return s}function an(t){if(!/^\d{4}-\d{2}-\d{2}$/.test(t||""))return null;const[e,n,a]=t.split("-").map(Number),s=new Date(e,n-1,a);return s.getFullYear()!==e||s.getMonth()!==n-1||s.getDate()!==a?null:{year:e,monthIndex:n-1,day:a}}function jn(t,e,n){return!!(e&&t<e||n&&t>n)}function or(){return`
    <div id="${ne}" class="hidden fixed inset-0 z-[70] bg-neutral-950/40 backdrop-blur-[2px] p-4 flex items-center justify-center">
      <section class="w-full max-w-[320px] bg-white rounded-xl border border-neutral-200 shadow-lg overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="ht-dp-selected-label">
        <div class="bg-neutral-900 text-white px-4 py-3">
          <p id="ht-dp-selected-label" class="text-sm font-bold font-mono tracking-tight tabular-nums leading-none"></p>
        </div>

        <div class="px-3 py-2.5 flex items-center justify-between border-b border-neutral-100">
          <div class="flex items-center gap-0.5">
            <button type="button" data-action="dp-prev-year" aria-label="上一年" class="w-7 h-7 rounded-lg flex items-center justify-center text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/></svg>
            </button>
            <button type="button" data-action="dp-prev-month" aria-label="上一月" class="w-7 h-7 rounded-lg flex items-center justify-center text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
          </div>
          <span id="ht-dp-ym" class="text-xs font-mono font-semibold text-neutral-900 tabular-nums"></span>
          <div class="flex items-center gap-0.5">
            <button type="button" data-action="dp-next-month" aria-label="下一月" class="w-7 h-7 rounded-lg flex items-center justify-center text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </button>
            <button type="button" data-action="dp-next-year" aria-label="下一年" class="w-7 h-7 rounded-lg flex items-center justify-center text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 17 5-5-5-5"/><path d="m13 17 5-5-5-5"/></svg>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-7 text-center text-[10px] font-mono text-neutral-400 px-3 pt-2.5 pb-1">
          <span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span>
        </div>
        <div id="ht-dp-grid" class="grid grid-cols-7 gap-1 px-3 pb-3 font-mono text-xs tabular-nums"></div>

        <div class="px-3.5 py-3 border-t border-neutral-100 bg-neutral-50/70 flex items-center justify-between font-mono">
          <button type="button" data-action="dp-confirm" class="min-w-[80px] py-1.5 px-4 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold transition-all active:scale-95">确定</button>
          <button type="button" data-action="dp-cancel" class="min-w-[80px] py-1.5 px-4 rounded-lg bg-white border border-neutral-200 hover:bg-neutral-100 text-neutral-600 text-xs font-medium transition-all active:scale-95">取消</button>
        </div>
      </section>
    </div>
  `}function An(){const t=l("ht-dp-selected-label"),e=l("ht-dp-ym"),n=l("ht-dp-grid");if(!t||!e||!n)return;const a=an(At);if(a){const d=new Date(a.year,a.monthIndex,a.day);t.innerText=`${At} · ${ar[d.getDay()]}`}else t.innerText="选择日期";e.innerText=`${qt}年 ${String(Ut+1).padStart(2,"0")}月`;const s=N(new Date),o=(G==null?void 0:G.min)||"",r=(G==null?void 0:G.max)||"",i=sr(qt,Ut);n.innerHTML=i.map(d=>{const c=jn(d.ymd,o,r),u=d.ymd===At,x=d.ymd===s;let h="h-9 rounded-lg flex items-center justify-center transition-colors ";return c?h+="text-neutral-200 cursor-not-allowed":u?h+="bg-neutral-900 text-white font-bold":x?h+="border border-neutral-400 text-neutral-900 font-semibold hover:bg-neutral-100":d.inMonth?h+="text-neutral-800 hover:bg-neutral-100":h+="text-neutral-300 hover:bg-neutral-50",`<button type="button" data-action="dp-pick" data-ymd="${d.ymd}" class="${h}"${c?" disabled":""}>${d.day}</button>`}).join("")}function qe(t){const e=new Date(qt,Ut+t,1);qt=e.getFullYear(),Ut=e.getMonth(),An()}function rr(t){const e=(G==null?void 0:G.min)||"",n=(G==null?void 0:G.max)||"";if(jn(t,e,n))return;At=t;const a=an(t);a&&(a.year!==qt||a.monthIndex!==Ut)&&(qt=a.year,Ut=a.monthIndex),An()}function ir(){const t=(G==null?void 0:G.min)||"",e=(G==null?void 0:G.max)||"";if(jn(At,t,e))return;const n=G,a=At;if(ke(),n){const s=n.value!==a;n.value=a,s&&(n.dispatchEvent(new Event("input",{bubbles:!0})),n.dispatchEvent(new Event("change",{bubbles:!0})))}}function sa(t){const e=l(ne);if(!e)return;G=t;const n=an(t.value)||an(N(new Date));n&&(qt=n.year,Ut=n.monthIndex,At=`${n.year}-${String(n.monthIndex+1).padStart(2,"0")}-${String(n.day).padStart(2,"0")}`),An(),e.classList.remove("hidden")}function ke(){const t=l(ne);t&&t.classList.add("hidden"),G=null}function lr(t){t.querySelectorAll('input[type="date"]').forEach(e=>{e instanceof HTMLInputElement&&(e.readOnly=!0)})}function dr(t){if(!t||(l(ne)||t.insertAdjacentHTML("beforeend",or()),lr(document),aa))return;aa=!0;const e=l(ne);e==null||e.addEventListener("click",n=>{if(n.target===e){ke();return}const a=A(n.target,"[data-action]");if(!a)return;const s=a.dataset.action;if(s==="dp-prev-year")qe(-12);else if(s==="dp-prev-month")qe(-1);else if(s==="dp-next-month")qe(1);else if(s==="dp-next-year")qe(12);else if(s==="dp-cancel")ke();else if(s==="dp-confirm")ir();else if(s==="dp-pick"){const o=a.getAttribute("data-ymd");o&&rr(o)}}),document.addEventListener("click",n=>{const a=n.target;a instanceof HTMLInputElement&&a.type==="date"&&!a.disabled&&(n.preventDefault(),n.stopPropagation(),a.readOnly=!0,a.blur(),sa(a))},!0),document.addEventListener("keydown",n=>{if(n.key==="Escape"){const s=l(ne);s&&!s.classList.contains("hidden")&&ke();return}const a=n.target;a instanceof HTMLInputElement&&a.type==="date"&&!a.disabled&&(n.key==="Enter"||n.key===" ")&&(n.preventDefault(),n.stopPropagation(),a.readOnly=!0,a.blur(),sa(a))},!0)}const ae="ht-time-picker-modal",cr=[0,15,30,45];let Nn=null,re=7,It=30,oa=!1;function ur(t){if(typeof t!="string")return null;const e=t.trim();if(!/^\d{2}:\d{2}$/.test(e))return null;const[n,a]=e.split(":").map(Number);return isNaN(n)||isNaN(a)||n<0||n>23||a<0||a>59?null:{hour:n,minute:a}}function ts(t,e){const n=Math.max(0,Math.min(23,Math.trunc(Number(t)||0))),a=Math.max(0,Math.min(59,Math.trunc(Number(e)||0)));return`${String(n).padStart(2,"0")}:${String(a).padStart(2,"0")}`}function pr(){const t=Array.from({length:24},(a,s)=>{const o=String(s).padStart(2,"0");return`<button type="button" data-action="tp-hour" data-val="${o}" class="w-full h-9 rounded-lg font-mono text-xs tabular-nums flex items-center justify-center transition-colors text-neutral-700 hover:bg-neutral-100">${o}</button>`}).join(""),e=Array.from({length:60},(a,s)=>{const o=String(s).padStart(2,"0");return`<button type="button" data-action="tp-min" data-val="${o}" class="w-full h-9 rounded-lg font-mono text-xs tabular-nums flex items-center justify-center transition-colors text-neutral-700 hover:bg-neutral-100">${o}</button>`}).join(""),n=cr.map(a=>{const s=`:${String(a).padStart(2,"0")}`;return`<button type="button" data-action="tp-min-quick" data-min="${a}" class="flex-1 py-1 rounded-md font-mono text-[11px] tabular-nums border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 hover:text-neutral-900 transition-colors">${s}</button>`}).join("");return`
    <div id="${ae}" class="hidden fixed inset-0 z-[70] bg-neutral-950/40 backdrop-blur-[2px] p-4 flex items-center justify-center">
      <section class="w-full max-w-[300px] bg-white rounded-xl border border-neutral-200 shadow-lg overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="ht-tp-display">
        <div class="bg-neutral-900 text-white px-4 py-3 flex items-center justify-between">
          <span class="text-xs font-mono text-neutral-400">选择时间</span>
          <p id="ht-tp-display" class="text-lg font-bold font-mono tabular-nums tracking-tight leading-none"></p>
        </div>

        <div class="px-3 py-2 border-b border-neutral-100 bg-neutral-50/70 flex items-center gap-1.5" id="ht-tp-quick">
          ${n}
        </div>

        <div class="grid grid-cols-2 text-center text-[10px] font-mono text-neutral-400 border-b border-neutral-100 py-1.5">
          <span>时</span>
          <span>分</span>
        </div>

        <div class="grid grid-cols-2 divide-x divide-neutral-100">
          <div id="ht-tp-hours" class="h-[208px] overflow-y-auto no-scrollbar p-2 space-y-1">${t}</div>
          <div id="ht-tp-minutes" class="h-[208px] overflow-y-auto no-scrollbar p-2 space-y-1">${e}</div>
        </div>

        <div class="px-3.5 py-3 border-t border-neutral-100 bg-neutral-50/70 flex items-center justify-between font-mono">
          <button type="button" data-action="tp-confirm" class="min-w-[80px] py-1.5 px-4 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold transition-all active:scale-95">确定</button>
          <button type="button" data-action="tp-cancel" class="min-w-[80px] py-1.5 px-4 rounded-lg bg-white border border-neutral-200 hover:bg-neutral-100 text-neutral-600 text-xs font-medium transition-all active:scale-95">取消</button>
        </div>
      </section>
    </div>
  `}function Je({scroll:t=!1}={}){const e=l("ht-tp-display");e&&(e.innerText=ts(re,It));const n=String(re).padStart(2,"0"),a=String(It).padStart(2,"0"),s=l("ht-tp-hours");s&&s.querySelectorAll("button[data-val]").forEach(i=>{const d=i.getAttribute("data-val")===n;i.className=d?"w-full h-9 rounded-lg font-mono text-xs tabular-nums flex items-center justify-center transition-colors bg-neutral-900 text-white font-bold":"w-full h-9 rounded-lg font-mono text-xs tabular-nums flex items-center justify-center transition-colors text-neutral-700 hover:bg-neutral-100",t&&d&&typeof i.scrollIntoView=="function"&&i.scrollIntoView({block:"center",behavior:"instant"})});const o=l("ht-tp-minutes");o&&o.querySelectorAll("button[data-val]").forEach(i=>{const d=i.getAttribute("data-val")===a;i.className=d?"w-full h-9 rounded-lg font-mono text-xs tabular-nums flex items-center justify-center transition-colors bg-neutral-900 text-white font-bold":"w-full h-9 rounded-lg font-mono text-xs tabular-nums flex items-center justify-center transition-colors text-neutral-700 hover:bg-neutral-100",t&&d&&typeof i.scrollIntoView=="function"&&i.scrollIntoView({block:"center",behavior:"instant"})});const r=l("ht-tp-quick");r&&r.querySelectorAll("button[data-min]").forEach(i=>{const d=Number(i.getAttribute("data-min"))===It;i.className=d?"flex-1 py-1 rounded-md font-mono text-[11px] tabular-nums border border-neutral-900 bg-neutral-900 text-white font-semibold transition-colors":"flex-1 py-1 rounded-md font-mono text-[11px] tabular-nums border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 hover:text-neutral-900 transition-colors"})}function fr(){const t=Nn,e=ts(re,It);if(Te(),t){const n=t.value!==e;t.value=e,n&&(t.dispatchEvent(new Event("input",{bubbles:!0})),t.dispatchEvent(new Event("change",{bubbles:!0})))}}function ra(t){const e=l(ae);if(!e)return;Nn=t;const n=ur(t.value);if(n)re=n.hour,It=n.minute;else{const a=new Date;re=a.getHours(),It=a.getMinutes()}e.classList.remove("hidden"),Je({scroll:!0})}function Te(){const t=l(ae);t&&t.classList.add("hidden"),Nn=null}function mr(t){t.querySelectorAll('input[type="time"]').forEach(e=>{e instanceof HTMLInputElement&&(e.readOnly=!0)})}function xr(t){if(!t||(l(ae)||t.insertAdjacentHTML("beforeend",pr()),mr(document),oa))return;oa=!0;const e=l(ae);e==null||e.addEventListener("click",n=>{if(n.target===e){Te();return}const a=A(n.target,"[data-action]");if(!a)return;const s=a.dataset.action;if(s==="tp-cancel")Te();else if(s==="tp-confirm")fr();else if(s==="tp-hour"){const o=Number(a.getAttribute("data-val"));isNaN(o)||(re=Math.max(0,Math.min(23,o)),Je({scroll:!1}))}else if(s==="tp-min"){const o=Number(a.getAttribute("data-val"));isNaN(o)||(It=Math.max(0,Math.min(59,o)),Je({scroll:!1}))}else if(s==="tp-min-quick"){const o=Number(a.getAttribute("data-min"));isNaN(o)||(It=Math.max(0,Math.min(59,o)),Je({scroll:!0}))}}),document.addEventListener("click",n=>{const a=n.target;a instanceof HTMLInputElement&&a.type==="time"&&!a.disabled&&(n.preventDefault(),n.stopPropagation(),a.readOnly=!0,a.blur(),ra(a))},!0),document.addEventListener("keydown",n=>{if(n.key==="Escape"){const s=l(ae);s&&!s.classList.contains("hidden")&&Te();return}const a=n.target;a instanceof HTMLInputElement&&a.type==="time"&&!a.disabled&&(n.key==="Enter"||n.key===" ")&&(n.preventDefault(),n.stopPropagation(),a.readOnly=!0,a.blur(),ra(a))},!0)}const br=`      <section id="view-dash" class="fade-in space-y-4 hidden">
        <div class="flex justify-between items-center">
          <h2 class="text-base font-bold text-slate-900">数据趋势看板</h2>
          <div class="flex bg-slate-200/70 p-0.5 rounded-xl text-xs font-semibold">
            <button type="button" data-action="dash-range" data-days="7" id="btn-range-7" class="px-3 py-1 rounded-lg bg-white shadow-sm text-blue-600 transition-all">近7天</button>
            <button type="button" data-action="dash-range" data-days="30" id="btn-range-30" class="px-3 py-1 rounded-lg text-slate-600 transition-all">近30天</button>
            <button type="button" data-action="dash-range" data-days="60" id="btn-range-60" class="px-3 py-1 rounded-lg text-slate-600 transition-all">近60天</button>
          </div>
        </div>

        <!-- 逐日详情追踪入口（独立视图，支持 60/90/180/360 天；与周期平均趋势互补） -->
        <button type="button" data-action="open-trend-detail" class="w-full flex items-center justify-between apple-card hover:border-blue-300 rounded-2xl px-4 py-3 transition-all active:scale-[0.99]">
          <span class="flex items-center space-x-2.5 min-w-0">
            <svg class="w-4 h-4 text-neutral-500 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            <span class="text-xs font-medium text-neutral-800 shrink-0">逐日详情追踪</span>
            <span class="text-[10px] text-slate-400 truncate">60 / 90 / 180 / 360 天 · 四指标逐日</span>
          </span>
          <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
        </button>

        <!-- 周期平均趋势分析入口（独立视图，不占用底部导航） -->
        <button type="button" data-action="open-trend" class="w-full flex items-center justify-between apple-card hover:border-emerald-300 rounded-2xl px-4 py-3 transition-all active:scale-[0.99]">
          <span class="flex items-center space-x-2.5 min-w-0">
            <svg class="w-4 h-4 text-neutral-500 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            <span class="text-xs font-medium text-neutral-800 shrink-0">周期平均趋势分析</span>
            <span class="text-[10px] text-slate-400 truncate">12周 · 24周 · 1年(月均) + 区间带</span>
          </span>
          <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
        </button>

        <!-- 体重趋势图卡片 -->
        <div class="apple-card p-4 rounded-2xl space-y-3">
          <div class="flex justify-between items-center">
            <div>
              <p class="text-[10px] uppercase font-bold text-slate-400">体重变化趋势 (kg)</p>
              <p id="dash-weight-stat" class="text-xl font-black text-slate-900 tracking-tight mt-0.5">--</p>
            </div>
            <div class="flex items-center space-x-3 text-[10px] text-slate-500 font-medium">
              <span class="flex items-center gap-1 font-mono text-[9px]"><span class="w-1.5 h-1.5 rounded-full" style="background-color: #f59e0b"></span>睡前</span>
              <span class="flex items-center gap-1 font-mono text-[9px]"><span class="w-1.5 h-1.5 rounded-full" style="background-color: #1e293b"></span>晨起空腹</span>
            </div>
          </div>
          <div class="h-44 w-full">
            <canvas id="chart-weight"></canvas>
          </div>
          <p id="dash-weight-detail" class="text-[11px] text-slate-500 flex items-start space-x-1 pt-1 border-t border-slate-100">
            <span class="font-mono text-[10px] text-neutral-400">↑ 点击折线查看当日睡前重 / 晨重</span>
          </p>
        </div>

        <!-- 腰围趋势图卡片（模板同体重折线图） -->
        <div class="apple-card p-4 rounded-2xl space-y-3">
          <div class="flex justify-between items-center">
            <div>
              <p class="text-[10px] uppercase font-bold text-slate-400">腰围变化趋势 (cm)</p>
              <p id="dash-waist-stat" class="text-xl font-black text-slate-900 tracking-tight mt-0.5">--</p>
            </div>
            <div class="flex items-center space-x-3 text-[10px] text-slate-500 font-medium">
              <span class="flex items-center gap-1 font-mono text-[9px]"><span class="w-1.5 h-1.5 rounded-full" style="background-color: #7c3aed"></span>腰围</span>
            </div>
          </div>
          <div class="h-44 w-full">
            <canvas id="chart-waist"></canvas>
          </div>
          <p id="dash-waist-detail" class="text-[11px] text-slate-500 flex items-start space-x-1 pt-1 border-t border-slate-100">
            <span class="font-mono text-[10px] text-neutral-400">↑ 点击折线查看当日腰围</span>
          </p>
        </div>

        <!-- 睡眠时长与熬夜分级柱状图 -->
        <div class="apple-card p-4 rounded-2xl space-y-3">
          <div class="flex justify-between items-center">
            <div>
              <p class="text-[10px] uppercase font-bold text-slate-400">睡眠作息与质量 (小时)</p>
              <p id="dash-sleep-stat" class="text-xl font-black text-slate-900 tracking-tight mt-0.5">--</p>
            </div>
            <div class="flex items-center space-x-2 text-[10px] text-slate-500 font-medium">
              <span class="flex items-center gap-1 font-mono text-[9px]"><span class="w-1.5 h-1.5 rounded-full" style="background-color: #34c759"></span>正常</span>
              <span class="flex items-center gap-1 font-mono text-[9px]"><span class="w-1.5 h-1.5 rounded-full" style="background-color: #fbbf24"></span>轻度</span>
              <span class="flex items-center gap-1 font-mono text-[9px]"><span class="w-1.5 h-1.5 rounded-full" style="background-color: #f43f5e"></span>熬夜</span>
            </div>
          </div>
          <div class="h-36 w-full">
            <canvas id="chart-sleep"></canvas>
          </div>
          <p id="dash-sleep-detail" class="text-[11px] text-slate-500 flex items-start space-x-1 pt-1 border-t border-slate-100">
            <span class="font-mono text-[10px] text-neutral-400">↑ 点击柱图查看就寝 / 起床时间</span>
          </p>
        </div>

        <!-- 步数趋势图卡片（缺失日断点，不补 0） -->
        <div class="apple-card p-4 rounded-2xl space-y-3">
          <div class="flex justify-between items-center">
            <div>
              <p class="text-[10px] uppercase font-bold text-slate-400">步数趋势 (步)</p>
              <p id="dash-steps-stat" class="text-xl font-black text-slate-900 tracking-tight mt-0.5">--</p>
            </div>
            <div class="flex items-center space-x-3 text-[10px] text-slate-500 font-medium">
              <span class="flex items-center gap-1 font-mono text-[9px]"><span class="w-1.5 h-1.5 rounded-full" style="background-color: #ea580c"></span>每日步数</span>
            </div>
          </div>
          <div class="h-44 w-full">
            <canvas id="chart-steps"></canvas>
          </div>
          <p id="dash-steps-detail" class="text-[11px] text-slate-500 flex items-start space-x-1 pt-1 border-t border-slate-100">
            <span class="font-mono text-[10px] text-neutral-400">↑ 点击折线查看当日步数</span>
          </p>
        </div>

        <!-- 历史流水与运动标签列表 -->
        <div class="apple-card p-4 rounded-2xl space-y-3">
          <p class="text-xs font-bold text-slate-800">近期活动打卡流水</p>
          <div id="dash-activities-list" class="space-y-2 text-xs max-h-48 overflow-y-auto no-scrollbar">
            <!-- 动态注入 -->
          </div>
        </div>
      </section>

      <!-- 2.1 周期平均趋势分析（独立视图，看板入口进入，不占用底部导航） -->
      <section id="view-trend" class="fade-in space-y-4 hidden">
        <div id="trend-topbar" class="space-y-3">
          <div id="trend-header" class="flex justify-between items-center">
            <button type="button" data-action="back-dash" class="flex items-center space-x-0.5 text-slate-500 hover:text-slate-800 transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
              <span class="text-xs font-bold">返回</span>
            </button>
            <h2 class="text-sm font-bold text-neutral-900">周期平均趋势</h2>
            <span id="trend-header-spacer" class="w-12"></span>
          </div>

          <!-- 周期切换：12周 / 24周 / 1年(月均) -->
          <div id="trend-range-tabs" class="grid grid-cols-3 gap-1.5">
            <button type="button" data-action="trend-range" data-range="12w" id="trend-range-12w" class="py-1.5 rounded-lg text-[11px] font-mono font-medium bg-neutral-900 text-white transition-all">12周</button>
            <button type="button" data-action="trend-range" data-range="24w" id="trend-range-24w" class="py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all">24周</button>
            <button type="button" data-action="trend-range" data-range="12m" id="trend-range-12m" class="py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all">1年 · 月均</button>
          </div>

          <!-- 指标切换：体重 / 腰围 / 睡眠 / 步数 -->
          <div id="trend-tabs" class="flex space-x-1.5">
            <button type="button" data-action="trend-metric" data-metric="weight" id="trend-tab-weight" class="flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-neutral-900 text-white transition-all">体重</button>
            <button type="button" data-action="trend-metric" data-metric="waist" id="trend-tab-waist" class="flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all">腰围</button>
            <button type="button" data-action="trend-metric" data-metric="sleep" id="trend-tab-sleep" class="flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all">睡眠</button>
            <button type="button" data-action="trend-metric" data-metric="steps" id="trend-tab-steps" class="flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all">步数</button>
          </div>
        </div>

        <!-- 周期均值折线 + min/max 区间带 -->
        <div id="trend-card" class="apple-card p-4 rounded-2xl space-y-3">
          <div id="trend-metric-head" class="space-y-2">
            <div class="flex justify-between items-start gap-2">
              <div class="min-w-0">
                <p id="trend-metric-label" class="text-[10px] uppercase font-bold text-slate-400">体重周均值 (kg)</p>
                <p id="trend-metric-stat" class="text-xl font-black text-slate-900 tracking-tight mt-0.5 font-mono tabular-nums">--</p>
              </div>
              <div id="trend-metric-note" class="text-[10px] font-mono text-slate-500 text-right leading-relaxed shrink-0">近 12 周</div>
            </div>
            <div id="trend-delta-summary" class="flex items-center justify-between gap-2 pt-1.5 border-t border-neutral-100 text-[10px] font-mono text-neutral-500 whitespace-nowrap">
              <span>--</span><span class="text-neutral-400 shrink-0">--</span>
            </div>
          </div>
          <div id="trend-chart-box" class="h-56 w-full">
            <canvas id="chart-trend"></canvas>
          </div>
          <p id="trend-detail" class="text-[11px] text-slate-500 flex items-start space-x-1 pt-1 border-t border-slate-100">
            <span class="font-mono text-[10px] text-neutral-400">↑ 点击节点查看该周期均值与区间</span>
          </p>
        </div>

        <!-- 图例与口径说明 -->
        <div id="trend-legend-card" class="apple-card p-3.5 text-[11px] text-slate-500 leading-relaxed space-y-1.5">
          <p><span class="inline-block w-4 h-2.5 rounded bg-slate-300/70 align-middle mr-1.5"></span>区间带 = 该周期内所有日值的 min ~ max（非标准差）</p>
          <p><span class="inline-block w-2.5 h-2.5 rounded-full border-2 border-slate-400 bg-white align-middle mr-1.5"></span>空心节点 + 虚线 = 该周期样本天数偏少，均值置信偏低</p>
          <p><span class="inline-block w-4 h-0.5 bg-slate-300 align-middle mr-1.5"></span>某周期 0 天数据时折线断开、区间带留空（不按 0 计）</p>
        </div>
      </section>

      <!-- 2b. 逐日详情独立视图（60/90天横滚精查 + 180/360天整屏全貌） -->
      <section id="view-trend-detail" class="fade-in space-y-4 hidden">
        <div id="td-topbar" class="space-y-3">
          <div id="td-header" class="flex justify-between items-center">
            <button type="button" data-action="back-dash" class="flex items-center space-x-0.5 text-slate-500 hover:text-slate-800 transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
              <span class="text-xs font-bold">返回</span>
            </button>
            <h2 id="td-title" class="text-sm font-bold text-neutral-900">逐日详情</h2>
            <span id="td-header-spacer" class="w-12"></span>
          </div>

          <!-- 周期切换：60 / 90 / 180 / 360 天 -->
          <div id="td-range-tabs" class="grid grid-cols-4 gap-1.5">
            <button type="button" data-action="td-range" data-days="60" id="td-range-60" class="py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all">60天</button>
            <button type="button" data-action="td-range" data-days="90" id="td-range-90" class="py-1.5 rounded-lg text-[11px] font-mono font-medium bg-neutral-900 text-white transition-all">90天</button>
            <button type="button" data-action="td-range" data-days="180" id="td-range-180" class="py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all">180天</button>
            <button type="button" data-action="td-range" data-days="360" id="td-range-360" class="py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all">360天</button>
          </div>

          <!-- 指标切换：体重 / 腰围 / 睡眠 / 步数 -->
          <div id="td-tabs" class="flex space-x-1.5">
            <button type="button" data-action="td-metric" data-metric="weight" id="td-tab-weight" class="flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-neutral-900 text-white transition-all">体重</button>
            <button type="button" data-action="td-metric" data-metric="waist" id="td-tab-waist" class="flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all">腰围</button>
            <button type="button" data-action="td-metric" data-metric="sleep" id="td-tab-sleep" class="flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all">睡眠</button>
            <button type="button" data-action="td-metric" data-metric="steps" id="td-tab-steps" class="flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all">步数</button>
          </div>
        </div>

        <!-- 逐日折线：60/90天横滚精查 / 180/360天与横屏整屏压缩 -->
        <div id="td-card" class="apple-card p-4 rounded-2xl space-y-3">
          <div id="td-metric-head" class="flex justify-between items-start">
            <div>
              <p id="td-metric-label" class="text-[10px] uppercase font-bold text-slate-400">体重逐日 (kg)</p>
              <p id="td-metric-stat" class="text-xl font-black text-slate-900 tracking-tight mt-0.5 font-mono tabular-nums">--</p>
            </div>
            <div id="td-metric-note" class="text-[10px] font-mono text-slate-500 text-right leading-relaxed">近 90 天逐日</div>
          </div>
          <div id="td-chart-scroll" class="w-full overflow-x-auto no-scrollbar">
            <div id="td-chart-box" style="width:1620px;height:220px;">
              <canvas id="chart-trend-detail"></canvas>
            </div>
          </div>
          <p id="td-detail" class="text-[11px] text-slate-500 flex items-start space-x-1 pt-1 border-t border-slate-100">
            <span class="font-mono text-[10px] text-neutral-400">↔ 拖动看全 90 天 · 点击节点看当日详情</span>
          </p>
        </div>

        <!-- 口径说明 -->
        <div id="td-legend-card" class="apple-card p-3.5 text-[11px] text-slate-500 leading-relaxed space-y-1.5">
          <p><span class="inline-block w-4 h-0.5 bg-slate-300 align-middle mr-1.5"></span>缺失日折线断开（不按 0 计）；60/90 天支持横向拖动精查，打开自动定位到最新日期</p>
          <p><span class="inline-block w-4 h-2 bg-slate-200 align-middle mr-1.5"></span>180/360 天与横屏模式自动压缩为一屏全貌，并叠加 7 日移动平均线观察长期走向</p>
        </div>
      </section>

      <!-- 3. AI 洞察页 (Insight View) -->`,es=12,un=["12w","24w","12m"],ns="ht_trend_range",as={weight:{label:"体重均值 (kg)",field:"weight_am",unit:"kg",color:"#1e293b",band:"rgba(30, 41, 59, 0.08)"},waist:{label:"腰围均值 (cm)",field:"waist_size",unit:"cm",color:"#7c3aed",band:"rgba(124, 58, 237, 0.08)"},sleep:{label:"睡眠均值 (小时)",field:"sleep_hours",unit:"小时",color:"#4f46e5",band:"rgba(79, 70, 229, 0.12)"},steps:{label:"步数均值 (步)",field:"steps",unit:"步",color:"#ea580c",band:"rgba(234, 88, 12, 0.08)",int:!0}};function gr(){try{const t=localStorage.getItem(ns);if(t&&un.includes(t))return t}catch{}return"12w"}const ot={metric:"weight",range:gr(),records:[],buckets:[],aggs:[]};let Zt=null,ia=!1;function hr(t){const e=new Date(t.getFullYear(),t.getMonth(),t.getDate());return e.setDate(e.getDate()-(e.getDay()+6)%7),e}function la(t=new Date,e=es){const n=hr(t),a=[];for(let s=e-1;s>=0;s--){const o=new Date(n);o.setDate(n.getDate()-s*7);const r=new Date(o);r.setDate(o.getDate()+6),a.push({start:N(o),end:N(r)})}return a}function vr(t=new Date,e=12){const n=[];for(let a=e-1;a>=0;a--){const s=new Date(t.getFullYear(),t.getMonth()-a,1),o=new Date(s.getFullYear(),s.getMonth()+1,0),r=`${s.getFullYear()}-${String(s.getMonth()+1).padStart(2,"0")}`;n.push({start:N(s),end:N(o),label:r})}return n}function yr(t){let e=-1,n=-1,a=0;for(let i=0;i<t.length;i++){const d=t[i];d&&d.n>0&&d.avg!==null&&(e<0&&(e=i),n=i,a++)}if(e<0||n<0)return{firstIdx:-1,lastIdx:-1,firstAvg:null,lastAvg:null,delta:null,validCount:0};const s=t[e].avg,o=t[n].avg,r=a>=2&&s!==null&&o!==null?o-s:null;return{firstIdx:e,lastIdx:n,firstAvg:s,lastAvg:o,delta:r,validCount:a}}function wr(t,e,n){return e.map(a=>{const s=[];return t.forEach(r=>{if(r.record_date>=a.start&&r.record_date<=a.end){const i=r[n];i!=null&&i!==""&&!isNaN(Number(i))&&s.push(Number(i))}}),s.length===0?{avg:null,min:null,max:null,n:0}:{avg:s.reduce((r,i)=>r+i,0)/s.length,min:Math.min(...s),max:Math.max(...s),n:s.length}})}function Rn(){return window.matchMedia("(orientation: landscape) and (max-height: 600px)").matches}function kr(){const t=l("app-frame");t&&t.classList.toggle("frame-wide",et.state.currentTab==="trend"&&Rn())}function Tr(){const t=l("trend-chart-box");t&&(t.style.height=Rn()?"160px":"224px",Zt&&Zt.resize())}function ss(){kr(),Tr()}function Er(){const t=()=>{et.state.currentTab==="trend"&&ss()};window.addEventListener("resize",t);const e=window.matchMedia("(orientation: landscape) and (max-height: 600px)");e.addEventListener?e.addEventListener("change",t):e.addListener&&e.addListener(t)}function Lr(){if(ia)return;const t=l("view-trend");t&&(ia=!0,t.addEventListener("click",e=>{const n=A(e.target,"[data-action]");if(!n)return;const a=n.dataset.action;if(a==="back-dash")Tt("dash");else if(a==="trend-metric"){const s=n.dataset.metric;s&&os(s)}else if(a==="trend-range"){const s=n.dataset.range;s&&un.includes(s)&&_r(s)}}),Er(),pn())}function Sr(){pn(),os(ot.metric),Tt("trend")}function pn(){un.forEach(t=>{const e=l(`trend-range-${t}`);e&&(e.className=t===ot.range?"py-1.5 rounded-lg text-[11px] font-mono font-medium bg-neutral-900 text-white transition-all":"py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all")})}function _r(t){if(un.includes(t)){ot.range=t;try{localStorage.setItem(ns,t)}catch{}pn(),et.state.currentTab==="trend"&&is()}}function os(t){as[t]&&(ot.metric=t,["weight","waist","sleep","steps"].forEach(e=>{const n=l(`trend-tab-${e}`);n&&(n.className=e===t?"flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-neutral-900 text-white transition-all":"flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all")}),et.state.currentTab==="trend"&&ls())}async function $r(){pn(),await is()}function rs(t=new Date){return ot.range==="24w"?la(t,24):ot.range==="12m"?vr(t,12):la(t,es)}async function is(){const e=rs()[0].start,n=N(new Date);try{const a=await M.getHistoryRecords(e,n);ot.records=a&&a.data?a.data:Array.isArray(a)?a:[]}catch{ot.records=[]}ls()}function ls(){const t=as[ot.metric],e=ot.range,n=e==="12m",a=n?7:3,s=n?"个月":"周",o=e==="24w"?"近 24 周":n?"近 1 年":"近 12 周",r=f=>t.int?Math.round(f).toLocaleString("en-US"):f.toFixed(1),i=rs(),d=wr(ot.records,i,t.field);ot.buckets=i,ot.aggs=d;const c=i.map((f,L)=>{if(n&&f.label)return L===0||f.label.endsWith("-01")?f.label.slice(2).replace("-","/"):`${f.label.slice(5)}月`;if(e==="24w"){const V=L>0?i[L-1].start.slice(0,4):"",Z=f.start.slice(0,4);if(L===0||Z!==V)return f.start.slice(2).replace("-","/")}return f.start.slice(5)}),u=d.map(f=>f.max),x=d.map(f=>f.min),h=d.map(f=>f.avg),y=d.map(f=>f.n>=1&&f.n<=a),T=l("trend-metric-label");if(T){const f=t.label.replace("均值",n?"月均值":"周均值");T.innerText=f}const D=l("trend-metric-stat"),S=l("trend-metric-note"),I=l("trend-delta-summary"),v=yr(d);if(v.lastIdx>=0){const f=d[v.lastIdx],L=i[v.lastIdx];if(D&&f.avg!==null&&(D.innerText=`${r(f.avg)} ${t.unit}`),S){const V=n&&L.label?`${L.label} 月均值`:`${L.start.slice(5)}~${L.end.slice(5)} 周均值`;S.innerHTML=`${V}<br>${f.n} 天数据${f.n<=a?"（低置信）":""}`}if(I){let V;if(v.delta!==null){const lt=Math.abs(v.delta),p=v.delta>0?`+${r(lt)}`:v.delta<0?`-${r(lt)}`:"持平",j=v.delta===0?"":` ${t.unit}`;V=`${o}变化 ${p}${j}`}else V=`${o}变化 待积累对比`;const Z=`有效 ${v.validCount}/${i.length}${s}`;I.innerHTML=`<span class="truncate">${V}</span><span class="text-neutral-400 shrink-0">${Z}</span>`}}else D&&(D.innerText="--"),S&&(S.innerHTML=`${o}暂无数据`),I&&(I.innerHTML=`<span class="truncate">${o}暂无变化数据</span><span class="text-neutral-400 shrink-0">有效 0/${i.length}${s}</span>`);const _=l("trend-detail");_&&(_.innerHTML=v.lastIdx>=0?`<span class="font-mono text-[10px] text-neutral-400">↑ 点击节点查看该${n?"月":"周"}均值与区间</span>`:`<span class="font-mono text-[10px] text-neutral-400">${o}暂无该指标数据，记录几天后再来看看</span>`);const C=l("trend-legend-card");if(C){const f=n?"月":"周",L=n?"1~7 天":"1~3 天";C.innerHTML=`
      <p><span class="inline-block w-4 h-2.5 rounded bg-slate-300/70 align-middle mr-1.5"></span>区间带 = 该${f}内所有日值的 min ~ max（非标准差）</p>
      <p><span class="inline-block w-2.5 h-2.5 rounded-full border-2 border-slate-400 bg-white align-middle mr-1.5"></span>空心节点 + 虚线 = 该${f}仅 ${L}数据，均值置信偏低</p>
      <p><span class="inline-block w-4 h-0.5 bg-slate-300 align-middle mr-1.5"></span>某${f} 0 天数据时折线断开、区间带留空（不按 0 计）</p>
    `}const J=Kt("chart-trend");if(!J)return;Zt&&(Zt.destroy(),Zt=null);const X=typeof Chart<"u"&&Chart.getChart?Chart.getChart(J):null;X&&X.destroy();const ht=J.getContext("2d");if(!ht)return;const vt=e==="24w"?2:n?3.5:3,Et=e==="24w"?3:4,Ht=e==="24w"?1.8:2,g=n?12:e==="24w"&&Rn()?10:6;Zt=new Chart(ht,{type:"line",data:{labels:c,datasets:[{label:"区间最大",data:u,borderColor:"transparent",backgroundColor:t.band,pointRadius:0,pointHoverRadius:0,fill:{target:1},spanGaps:!1,tension:.25},{label:"区间最小",data:x,borderColor:"transparent",backgroundColor:"transparent",pointRadius:0,pointHoverRadius:0,spanGaps:!1,tension:.25},{label:n?"月均值":"周均值",data:h,borderColor:t.color,backgroundColor:t.color,borderWidth:Ht,tension:.25,spanGaps:!1,pointHitRadius:16,pointRadius:f=>y[f.dataIndex]?Et:vt,pointBackgroundColor:f=>y[f.dataIndex]?"#ffffff":t.color,pointBorderColor:t.color,pointBorderWidth:f=>y[f.dataIndex]?2:0,segment:{borderDash:f=>y[f.p1DataIndex]||y[f.p0DataIndex]?[5,4]:void 0}}]},options:{responsive:!0,maintainAspectRatio:!1,interaction:{mode:"index",intersect:!1},plugins:{legend:{display:!1},tooltip:{filter:f=>f.datasetIndex===2,displayColors:!1,callbacks:{title:f=>{const L=i[f[0].dataIndex];return n&&L.label?`${L.label} (${L.start.slice(5)} ~ ${L.end.slice(5)})`:`${L.start} ~ ${L.end}`},label:f=>{const L=d[f.dataIndex];return!L||L.n===0||L.avg===null||L.min===null||L.max===null?`该${n?"月":"周"}无数据`:[`${n?"月":"周"}均值：${r(L.avg)} ${t.unit}`,`区间：${r(L.min)} ~ ${r(L.max)}`,`样本：${L.n} 天${L.n<=a?"（低置信）":""}`]}}}},scales:{y:{beginAtZero:!1,ticks:{font:{size:10}}},x:{ticks:{font:{size:9},maxRotation:0,autoSkip:!0,maxTicksLimit:g}}},onClick:(f,L)=>{let V=-1;if((L||[]).forEach(j=>{j.datasetIndex===2&&(V=j.index)}),V<0||!_)return;const Z=d[V],lt=i[V];if(!Z||Z.n===0||Z.avg===null||Z.min===null||Z.max===null)return;const p=n&&lt.label?lt.label:`${lt.start} ~ ${lt.end}`;_.innerHTML=`<span class="font-mono text-neutral-400">·</span><span><b class="text-neutral-800 font-mono">${p}</b>　均值 ${r(Z.avg)} ${t.unit} · 区间 ${r(Z.min)}~${r(Z.max)} · ${Z.n} 天${Z.n<=a?"（低置信）":""}</span>`}}}),ss()}const fn=[60,90,180,360],ds=90,cs="ht_td_days",Pn=560,Mr={60:60*22,90:90*18},us={weight:{label:"体重逐日 (kg)",field:"weight_am",unit:"kg",color:"#1e293b",rawColor:"rgba(30, 41, 59, 0.32)"},waist:{label:"腰围逐日 (cm)",field:"waist_size",unit:"cm",color:"#7c3aed",rawColor:"rgba(124, 58, 237, 0.32)"},sleep:{label:"睡眠时长逐日 (小时)",field:"sleep_hours",unit:"小时",color:"#4f46e5",rawColor:"rgba(79, 70, 229, 0.32)",avg:!0},steps:{label:"步数逐日 (步)",field:"steps",unit:"步",color:"#ea580c",rawColor:"rgba(234, 88, 12, 0.35)",avg:!0,yMax:2e4,yStep:5e3,fmt:t=>t.toLocaleString("en-US")}};function Cr(){try{const t=Number(localStorage.getItem(cs));if(fn.includes(t))return t}catch{}return ds}const at={metric:"weight",days:Cr(),records:[]};let Qt=null,da=!1;function ps(t=new Date,e=ds){const n=[];for(let a=e-1;a>=0;a--){const s=new Date(t.getFullYear(),t.getMonth(),t.getDate());s.setDate(s.getDate()-a),n.push(N(s))}return n}function Ir(t,e=7){const n=[];for(let a=0;a<t.length;a++){const s=Math.max(0,a-e+1);let o=0,r=0;for(let i=s;i<=a;i++){const d=t[i];d!=null&&!isNaN(d)&&(o+=d,r++)}n.push(r>=2?o/r:null)}return n}function Dr(){return window.matchMedia("(orientation: landscape) and (max-height: 600px)").matches}function Hr(){const t=l("app-frame");t&&t.classList.toggle("frame-wide",et.state.currentTab==="trend-detail"&&Dr())}function Br(t,e){return t<=90&&e<Pn}function jr({scrollToEnd:t=!1}={}){const e=l("td-chart-box"),n=l("td-chart-scroll");if(!e||!n)return;const a=Br(at.days,n.clientWidth),s=Mr[at.days]||1620;e.style.width=a?`${s}px`:"100%",e.style.height=n.clientWidth>=Pn?"150px":"220px",Qt&&Qt.resize(),t&&a&&requestAnimationFrame(()=>{n.scrollLeft=n.scrollWidth})}function fs(t={}){Hr(),jr(t)}function Ar(){const t=()=>{et.state.currentTab==="trend-detail"&&fs()};window.addEventListener("resize",t);const e=window.matchMedia("(orientation: landscape) and (max-height: 600px)");e.addEventListener?e.addEventListener("change",t):e.addListener&&e.addListener(t)}function Nr(){if(da)return;const t=l("view-trend-detail");t&&(da=!0,t.addEventListener("click",e=>{const n=A(e.target,"[data-action]");if(!n)return;const a=n.dataset.action;if(a==="back-dash")Tt("dash");else if(a==="td-metric"){const s=n.dataset.metric;s&&ms(s)}else if(a==="td-range"){const s=Number(n.dataset.days);fn.includes(s)&&Pr(s)}}),Ar(),mn())}function Rr(){mn(),ms(at.metric),Tt("trend-detail")}function mn(){fn.forEach(t=>{const e=l(`td-range-${t}`);e&&(e.className=t===at.days?"py-1.5 rounded-lg text-[11px] font-mono font-medium bg-neutral-900 text-white transition-all":"py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all")})}function Pr(t){if(fn.includes(t)){at.days=t;try{localStorage.setItem(cs,String(t))}catch{}mn(),et.state.currentTab==="trend-detail"&&xs()}}function ms(t){us[t]&&(at.metric=t,["weight","waist","sleep","steps"].forEach(e=>{const n=l(`td-tab-${e}`);n&&(n.className=e===t?"flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-neutral-900 text-white transition-all":"flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-neutral-300 transition-all")}),et.state.currentTab==="trend-detail"&&bs())}async function Or(){mn(),await xs()}async function xs(){const t=ps(new Date,at.days),e=t[0],n=t[t.length-1];try{const a=await M.getHistoryRecords(e,n);at.records=a&&a.data?a.data:Array.isArray(a)?a:[]}catch{at.records=[]}bs()}function zr(t,e){if(t==="weight"){const s=d=>d==null?"--":`${d} kg`,o=e.weight_am,r=e.weight_pm;let i="";return o!=null&&r!==null&&r!==void 0&&(i=` · 夜间排水 <b class="text-slate-700">${(Math.round((r-o)*10)/10).toFixed(1)} kg</b>`),`<b class="text-slate-700">${e.record_date}</b>　睡前 ${s(r)} · 晨起 ${s(o)}${i}`}if(t==="waist"){const s=e.waist_size===null||e.waist_size===void 0?"--":`${e.waist_size} cm`;return`<b class="text-slate-700">${e.record_date}</b>　腰围 ${s}`}if(t==="steps"){const s=e.steps===null||e.steps===void 0?"--":`${Number(e.steps).toLocaleString("en-US")} 步`;return`<b class="text-slate-700">${e.record_date}</b>　步数 ${s}${e.morning_light===!0?" · 已见晨光":""}`}const n=e.sleep_tag==="RED"?"熬夜":e.sleep_tag==="YELLOW"?"轻度":"正常",a=e.sleep_hours===null||e.sleep_hours===void 0?"--":`${e.sleep_hours} 小时`;return`<b class="text-slate-700">${e.record_date}</b>　就寝 ${e.sleep_start_time||"--"} · 起床 ${e.sleep_end_time||"--"} · ${a} · ${n}`}function bs(){const t=us[at.metric],e=at.days,n=ps(new Date,e),a={};at.records.forEach(v=>{v&&v.record_date&&(a[v.record_date]=v)});const s=n.map(v=>{const _=a[v];if(!_)return null;const C=_[t.field];return C==null||C===""||isNaN(Number(C))?null:Number(C)}),o=n.map(v=>v.slice(5)),r=e>=180,i=l("td-detail");i&&(i.innerHTML=r?`<span class="font-mono text-[10px] text-neutral-400">全览近 ${e} 天（含 7 日均线）· 点击节点看当日详情</span>`:`<span class="font-mono text-[10px] text-neutral-400">↔ 左右拖动看全 ${e} 天 · 点击节点看当日详情</span>`);const d=l("td-metric-label");d&&(d.innerText=t.label);const c=l("td-metric-stat"),u=l("td-metric-note"),x=s.filter(v=>v!==null);if(x.length>0){if(c)if(t.avg){const v=x.reduce((_,C)=>_+C,0)/x.length;c.innerText=at.metric==="sleep"?`${v.toFixed(1)} 小时 (均值)`:`${Math.round(v).toLocaleString("en-US")} 步 (均值)`}else c.innerText=`${x[x.length-1]} ${t.unit}`;u&&(u.innerHTML=`近 ${e} 天逐日<br>有效 ${x.length} 天`)}else c&&(c.innerText="--"),u&&(u.innerHTML=`近 ${e} 天暂无数据`);const h=Kt("chart-trend-detail");if(!h)return;Qt&&(Qt.destroy(),Qt=null);const y=typeof Chart<"u"&&Chart.getChart?Chart.getChart(h):null;y&&y.destroy();const T=h.getContext("2d");if(!T)return;const D=r?[{label:"日值",data:s,borderColor:t.rawColor,backgroundColor:t.rawColor,borderWidth:1.2,tension:.2,spanGaps:!1,pointRadius:0,pointHoverRadius:4,pointHitRadius:12},{label:"7日均线",data:Ir(s,7),borderColor:t.color,backgroundColor:t.color,borderWidth:2,tension:.3,spanGaps:!1,pointRadius:0,pointHoverRadius:0,pointHitRadius:0}]:[{label:t.label,data:s,borderColor:t.color,backgroundColor:t.color,borderWidth:2,tension:.25,spanGaps:!1,pointHitRadius:16,pointRadius:e>=90?2.5:3,pointBackgroundColor:t.color}],S=l("td-chart-scroll"),I=!!(S&&S.clientWidth>=Pn);Qt=new Chart(T,{type:"line",data:{labels:o,datasets:D},options:{responsive:!0,maintainAspectRatio:!1,interaction:{mode:"index",intersect:!1},plugins:{legend:{display:!1},tooltip:{displayColors:!1,filter:v=>!r||v.datasetIndex===0,callbacks:{title:v=>n[v[0].dataIndex],label:v=>{const _=s[v.dataIndex];return _===null?"当日无数据":`数值：${t.fmt?t.fmt(_):_} ${t.unit}`}}}},scales:{y:t.yMax?{beginAtZero:!0,max:t.yMax,ticks:{font:{size:10},stepSize:t.yStep,callback:v=>v===0?"0":`${v/1e4}万`}}:{beginAtZero:!1,ticks:{font:{size:10}}},x:{ticks:{font:{size:9},maxRotation:0,autoSkip:!0,maxTicksLimit:r?I?12:7:20,callback:(v,_)=>{const C=n[_];if(!C)return"";if(!r)return C.slice(5);const J=C.slice(2,7).replace("-","/");return _===0||C.slice(5,7)==="01"?J:`${C.slice(5,7)}月`}}}},onClick:(v,_)=>{if(!_||!_.length||!i)return;const C=_[0].index,J=n[C],X=a[J];!X||s[C]===null||(i.innerHTML=`<span class="font-mono text-neutral-400">·</span><span>${zr(at.metric,X)}</span>`)}}}),fs({scrollToEnd:!0})}let Me=7,Ue=null,We=null,Ve=null,Ye=null;function Fr(){typeof Chart<"u"&&Chart.defaults&&(Chart.defaults.font.family="'JetBrains Mono', 'Cascadia Code', monospace",Chart.defaults.font.size=10,Chart.defaults.color="#a3a3a3",Chart.defaults.plugins.tooltip.backgroundColor="#171717",Chart.defaults.plugins.tooltip.titleColor="#ffffff",Chart.defaults.plugins.tooltip.bodyColor="#d4d4d4",Chart.defaults.plugins.tooltip.padding=10,Chart.defaults.plugins.tooltip.cornerRadius=8,Chart.defaults.plugins.tooltip.titleFont={family:"'JetBrains Mono', monospace",weight:"600",size:11},Chart.defaults.plugins.tooltip.bodyFont={family:"'JetBrains Mono', monospace",size:10})}function qr(t){if(!t)return[];let e=Array.isArray(t.types)?t.types.slice():[];return e.length===0&&t.type&&(e=[t.type]),e.filter(n=>n&&n!=="none")}function Ur(t){t.insertAdjacentHTML("beforeend",br),Fr(),Wr(),Lr(),Nr()}function Wr(){const t=l("view-dash");t&&t.addEventListener("click",e=>{const n=A(e.target,"[data-action]");if(!n)return;const a=n.dataset.action;if(a==="dash-range"){const s=Number(n.dataset.days);(s===7||s===30||s===60)&&gs(s)}else a==="open-trend-detail"?Rr():a==="open-trend"&&Sr()})}function Vr(){gs(Me)}function gs(t){Me=t,et.set({dashRange:t}),["7","30","60"].forEach(e=>{const n=l("btn-range-"+e);n&&(n.className=Number(e)===t?"px-3 py-1 rounded-md bg-white border border-neutral-200 text-neutral-900 font-mono font-medium shadow-sm transition-all":"px-3 py-1 rounded-md text-neutral-500 hover:text-neutral-900 font-mono font-medium transition-all")}),Yr(t)}async function Yr(t=Me){Me=t;const e=N(new Date),n=Pt(e,-(t-1));try{const a=await M.getHistoryRecords(n,e),s=a&&a.data?a.data:Array.isArray(a)?a:[];Gr(s,n,t)}catch(a){console.error("加载看板数据失败:",a)}}function Gr(t,e,n){const a=Object.create(null);t.forEach(p=>{p&&p.record_date&&(a[p.record_date]=p)});const s=n||Me||7,o=e||Pt(N(new Date),-(s-1)),r=[];for(let p=0;p<s;p++)r.push(Pt(o,p));const i=r.map(p=>a[p]||{record_date:p}),d=r.map(p=>p.slice(5)),c=i.map(p=>p.weight_am===null||p.weight_am===void 0?null:p.weight_am),u=i.map(p=>p.weight_pm===null||p.weight_pm===void 0?null:p.weight_pm),x=i.map(p=>p.waist_size===null||p.waist_size===void 0?null:p.waist_size),h=i.map(p=>p.sleep_hours===null||p.sleep_hours===void 0?null:p.sleep_hours),y=i.map(p=>p.sleep_hours===null||p.sleep_hours===void 0?"transparent":p.sleep_tag==="RED"?"#f43f5e":p.sleep_tag==="YELLOW"?"#fbbf24":"#34c759"),T=c.filter(p=>p!=null),D=l("dash-weight-stat");D&&(D.innerText=T.length>0?`${T[T.length-1]} kg`:"--");const S=h.filter(p=>p!=null),I=l("dash-sleep-stat");if(I)if(S.length>0){const p=(S.reduce((j,R)=>j+R,0)/S.length).toFixed(1);I.innerText=`${p} 小时 (均值)`}else I.innerText="--";const v=l("dash-weight-detail");v&&(v.innerHTML='<span class="font-mono text-[10px] text-neutral-400">↑ 点击折线查看当日睡前重 / 晨重</span>');const _=Kt("chart-weight");if(_){Ue&&(Ue.destroy(),Ue=null);const p=typeof Chart<"u"&&Chart.getChart?Chart.getChart(_):null;p&&p.destroy();const j=_.getContext("2d");if(j){const R=j.createLinearGradient(0,0,0,160);R.addColorStop(0,"rgba(245, 158, 11, 0.08)"),R.addColorStop(1,"rgba(245, 158, 11, 0.00)");const B=j.createLinearGradient(0,0,0,160);B.addColorStop(0,"rgba(30, 41, 59, 0.06)"),B.addColorStop(1,"rgba(30, 41, 59, 0.00)"),Ue=new Chart(j,{type:"line",data:{labels:d,datasets:[{label:"睡前体重",data:u,borderColor:"#f59e0b",borderWidth:2,backgroundColor:R,fill:!0,tension:.35,spanGaps:!1,pointBackgroundColor:"#ffffff",pointBorderColor:"#f59e0b",pointBorderWidth:2,pointRadius:3.5,pointHoverRadius:5.5,pointHitRadius:16},{label:"晨起体重",data:c,borderColor:"#1e293b",borderWidth:2.2,backgroundColor:B,fill:!0,tension:.35,spanGaps:!1,pointBackgroundColor:"#ffffff",pointBorderColor:"#1e293b",pointBorderWidth:2,pointRadius:3.5,pointHoverRadius:5.5,pointHitRadius:16}]},options:{responsive:!0,maintainAspectRatio:!1,interaction:{mode:"index",intersect:!1},plugins:{legend:{display:!1},tooltip:{itemSort:(H,U)=>H.datasetIndex-U.datasetIndex}},onClick:(H,U)=>{if(!U||!U.length||!v)return;const rt=i[U[0].index];if(!rt||rt.weight_am==null&&rt.weight_pm==null)return;const Pe=Lt=>Lt==null?"--":`${Lt} kg`,Oe=rt.weight_am,ze=rt.weight_pm;let Yn="";if(Oe!=null&&ze!==null&&ze!==void 0){const Lt=Math.round((ze-Oe)*10)/10;let xe;Lt<.3?xe="偏低，可能高钠储水":Lt<.4?xe="偏低":Lt<=.9?xe="正常":xe="偏高",Yn=` · 夜间排水 <b class="text-slate-700">${Lt.toFixed(1)} kg</b>（${xe}）`}v.innerHTML=`<span class="font-mono text-neutral-400">·</span><span><b class="text-neutral-800 font-mono">${rt.record_date}</b>　睡前 ${Pe(ze)} · 晨起 ${Pe(Oe)}${Yn}</span>`},scales:{y:{beginAtZero:!1,grid:{color:"#f5f5f5"},ticks:{font:{size:10},color:"#a3a3a3"}},x:{grid:{display:!1},ticks:{font:{size:10},color:"#a3a3a3"}}}}})}}const C=x.filter(p=>p!=null),J=l("dash-waist-stat");J&&(J.innerText=C.length>0?`${C[C.length-1]} cm`:"--");const X=l("dash-waist-detail");X&&(X.innerHTML='<span class="font-mono text-[10px] text-neutral-400">↑ 点击折线查看当日腰围</span>');const ht=Kt("chart-waist");if(ht){We&&(We.destroy(),We=null);const p=typeof Chart<"u"&&Chart.getChart?Chart.getChart(ht):null;p&&p.destroy();const j=ht.getContext("2d");if(j){const R=j.createLinearGradient(0,0,0,160);R.addColorStop(0,"rgba(124, 58, 237, 0.10)"),R.addColorStop(1,"rgba(124, 58, 237, 0.00)"),We=new Chart(j,{type:"line",data:{labels:d,datasets:[{label:"腰围",data:x,borderColor:"#7c3aed",borderWidth:2.2,backgroundColor:R,fill:!0,tension:.35,spanGaps:!1,pointBackgroundColor:"#ffffff",pointBorderColor:"#7c3aed",pointBorderWidth:2,pointRadius:3.5,pointHoverRadius:5.5,pointHitRadius:16}]},options:{responsive:!0,maintainAspectRatio:!1,interaction:{mode:"index",intersect:!1},plugins:{legend:{display:!1}},onClick:(B,H)=>{if(!H||!H.length||!X)return;const U=i[H[0].index];if(!U||U.waist_size==null)return;const rt=U.waist_size===null||U.waist_size===void 0?"--":`${U.waist_size} cm`;X.innerHTML=`<span class="font-mono text-neutral-400">·</span><span><b class="text-neutral-800 font-mono">${U.record_date}</b>　腰围 ${rt}</span>`},scales:{y:{beginAtZero:!1,grid:{color:"#f5f5f5"},ticks:{font:{size:10},color:"#a3a3a3"}},x:{grid:{display:!1},ticks:{font:{size:10},color:"#a3a3a3"}}}}})}}const vt=l("dash-sleep-detail");vt&&(vt.innerHTML='<span class="font-mono text-[10px] text-neutral-400">↑ 点击柱图查看就寝 / 起床时间</span>');const Et=Kt("chart-sleep");if(Et){Ve&&(Ve.destroy(),Ve=null);const p=typeof Chart<"u"&&Chart.getChart?Chart.getChart(Et):null;p&&p.destroy();const j=Et.getContext("2d");j&&(Ve=new Chart(j,{type:"bar",data:{labels:d,datasets:[{data:h,backgroundColor:y,borderRadius:8,borderSkipped:!1}]},options:{responsive:!0,maintainAspectRatio:!1,plugins:{legend:{display:!1}},onHover:(R,B)=>{R.native&&R.native.target instanceof HTMLElement&&(R.native.target.style.cursor=B.length?"pointer":"default")},onClick:(R,B)=>{if(!B||!B.length||!vt)return;const H=i[B[0].index];if(!H||H.sleep_hours==null&&!H.sleep_start_time)return;const U=H.sleep_tag==="RED"?"熬夜":H.sleep_tag==="YELLOW"?"轻度":"正常",rt=H.sleep_hours===null||H.sleep_hours===void 0?"--":`${H.sleep_hours} 小时`;vt.innerHTML=`<span class="font-mono text-neutral-400">·</span><span><b class="text-neutral-800 font-mono">${H.record_date}</b>　就寝 ${H.sleep_start_time||"--"} · 起床 ${H.sleep_end_time||"--"} · ${rt} · ${U}</span>`},scales:{y:{beginAtZero:!0,max:12,grid:{color:"#f5f5f5"},ticks:{font:{size:10},color:"#a3a3a3"}},x:{grid:{display:!1},ticks:{font:{size:10},color:"#a3a3a3"}}}}}))}const Ht=i.map(p=>p.steps===null||p.steps===void 0?null:Number(p.steps)),g=Ht.filter(p=>p!==null),f=l("dash-steps-stat");if(f)if(g.length>0){const p=Math.round(g.reduce((j,R)=>j+R,0)/g.length);f.innerText=`${p.toLocaleString("en-US")} 步 (均值)`}else f.innerText="--";const L=l("dash-steps-detail");L&&(L.innerHTML='<span class="font-mono text-[10px] text-neutral-400">↑ 点击折线查看当日步数</span>');const V=Kt("chart-steps");if(V){Ye&&(Ye.destroy(),Ye=null);const p=typeof Chart<"u"&&Chart.getChart?Chart.getChart(V):null;p&&p.destroy();const j=V.getContext("2d");if(j){const R=j.createLinearGradient(0,0,0,160);R.addColorStop(0,"rgba(234, 88, 12, 0.16)"),R.addColorStop(1,"rgba(234, 88, 12, 0.00)"),Ye=new Chart(j,{type:"line",data:{labels:d,datasets:[{label:"步数",data:Ht,borderColor:"#ea580c",borderWidth:2.2,backgroundColor:R,fill:!0,tension:.35,spanGaps:!1,pointBackgroundColor:"#ffffff",pointBorderColor:"#ea580c",pointBorderWidth:2,pointRadius:3.5,pointHoverRadius:5.5,pointHitRadius:16}]},options:{responsive:!0,maintainAspectRatio:!1,interaction:{mode:"index",intersect:!1},plugins:{legend:{display:!1}},onHover:(B,H)=>{B.native&&B.native.target instanceof HTMLElement&&(B.native.target.style.cursor=H.length?"pointer":"default")},onClick:(B,H)=>{if(!H||!H.length||!L)return;const U=i[H[0].index];if(!U||U.steps===null||U.steps===void 0)return;const rt=`${Number(U.steps).toLocaleString("en-US")} 步`,Pe=U.morning_light===!0?" · 已见晨光":"";L.innerHTML=`<span class="font-mono text-neutral-400">·</span><span><b class="text-neutral-800 font-mono">${U.record_date}</b>　步数 ${rt}${Pe}</span>`},scales:{y:{beginAtZero:!0,max:2e4,grid:{color:"#f5f5f5"},ticks:{font:{size:10},color:"#94a3b8",stepSize:5e3,callback:B=>B===0?"0":`${B/1e4}万`}},x:{grid:{display:!1},ticks:{font:{size:10},color:"#a3a3a3"}}}}})}}const Z=l("dash-activities-list");if(!Z)return;if(t.length===0){Z.innerHTML='<p class="text-slate-400 text-center py-2">暂无记录</p>';return}const lt=[];t.slice().reverse().forEach(p=>{const j=qr(p.exercise);if(p.journal_text||p.activity_tags||j.length>0||p.concerta&&p.concerta.taken||p.cold_shower&&p.cold_shower.enabled){let R="";if(p.activity_tags)try{const B=JSON.parse(p.activity_tags);Array.isArray(B)&&(R+=B.map(H=>`<span class="bg-neutral-100 text-neutral-700 border border-neutral-200 px-1.5 py-0.5 rounded text-[10px] font-medium font-mono mr-1">${E(H)}</span>`).join(""))}catch{}if(j.length>0&&(j.includes("strength")&&(R+='<span class="bg-amber-50 text-amber-700 border border-amber-200/60 px-1.5 py-0.5 rounded text-[10px] font-medium font-mono">无氧</span>'),j.includes("cardio")&&(R+='<span class="bg-sky-50 text-sky-700 border border-sky-200/60 px-1.5 py-0.5 rounded text-[10px] font-medium font-mono">有氧</span>'),j.filter(B=>B!=="strength"&&B!=="cardio").forEach(B=>{R+=`<span class="bg-slate-100 text-slate-700 border border-slate-200/60 px-1.5 py-0.5 rounded text-[10px] font-medium font-mono">${E(B)}</span>`})),p.cold_shower&&p.cold_shower.enabled){const B=p.cold_shower.water_temp===null||p.cold_shower.water_temp===void 0?"":` ${p.cold_shower.water_temp}℃`;let H=p.cold_shower.duration,U="";H!=null&&H>0&&(H<=10&&(H=H*60),U=` · ${H}s`),R+=`<span class="bg-teal-50 text-teal-700 border border-teal-200/60 px-1.5 py-0.5 rounded text-[10px] font-medium font-mono">冷水澡${E(B)}${U}</span>`}if(p.concerta&&p.concerta.taken){const B=p.concerta.dose?` ${E(p.concerta.dose)}mg`:"";R+=`<span class="bg-indigo-50 text-indigo-700 border border-indigo-200/60 px-1.5 py-0.5 rounded text-[10px] font-medium font-mono">专注达${B}</span>`}lt.push(`
        <div class="p-2.5 bg-neutral-50 rounded-xl border border-neutral-200/70">
          <div class="flex justify-between items-start gap-2 mb-1.5">
            <span class="font-bold text-neutral-800 font-mono text-xs shrink-0">${E(p.record_date||"")}</span>
            <div class="flex flex-wrap gap-1 items-center justify-end">${R}</div>
          </div>
          <p class="text-neutral-600 line-clamp-2">${E(p.journal_text||"无文字备注")}</p>
        </div>
      `)}}),Z.innerHTML=lt.length>0?lt.join(""):'<p class="text-neutral-400 text-center py-2 font-mono text-xs">暂无活动记录</p>'}const Jr=`      <!-- 3. AI 洞察页 (Insight View) -->
      <section id="view-insight" class="fade-in space-y-3.5 hidden">
        <!-- 顶部标题栏：1.5px 极细 Sparkle 图标 + 极客状态小标 + 中性功能胶囊 -->
        <div class="flex justify-between items-center gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <div class="w-8 h-8 rounded-lg border border-neutral-200 flex items-center justify-center text-neutral-700 shrink-0">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
              </svg>
            </div>
            <div class="min-w-0">
              <h2 class="text-sm font-bold text-neutral-900 leading-none truncate">AI 深度洞察</h2>
              <span class="text-[10px] font-mono text-neutral-400">CAUSAL REVIEW</span>
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0 font-mono">
            <button type="button" data-action="open-compare" class="h-8 px-2.5 bg-white border border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50 rounded-lg text-[11px] text-neutral-600 font-medium transition-all active:scale-95 flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 4v12m0 0l4-4m-4 4l-4-4"/></svg>
              <span>阶段对比</span>
            </button>
            <button type="button" data-action="open-history" class="h-8 px-2.5 bg-white border border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50 rounded-lg text-[11px] text-neutral-600 font-medium transition-all active:scale-95 flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span>历史</span>
            </button>
          </div>
        </div>

        <!-- 分析参数控制卡 (ht-card)：整合分析周期与截止日 -->
        <div class="ht-card space-y-3">
          <div class="flex justify-between items-center">
            <span class="text-[10px] font-mono uppercase tracking-wider text-neutral-400">分析周期</span>
            <div class="flex gap-1">
              <button type="button" data-action="insight-days" data-days="7" id="pill-7" class="ht-seg-btn">近7天</button>
              <button type="button" data-action="insight-days" data-days="30" id="pill-30" class="ht-seg-btn active">近30天</button>
              <button type="button" data-action="insight-days" data-days="60" id="pill-60" class="ht-seg-btn">近60天</button>
            </div>
          </div>
          <div class="pt-2.5 border-t border-neutral-100 flex items-center justify-between">
            <span class="text-[10px] font-mono uppercase tracking-wider text-neutral-400">截止日期</span>
            <div class="flex items-center gap-1.5 font-mono">
              <button type="button" data-action="insight-end-mode" data-mode="today" id="endpill-today" class="ht-seg-btn active">今日</button>
              <button type="button" data-action="insight-end-mode" data-mode="yesterday" id="endpill-yesterday" class="ht-seg-btn">昨日</button>
              <input type="date" id="insight-end-date"
                     class="bg-white border border-neutral-200 text-[11px] font-mono text-neutral-700 rounded-lg px-2 py-1 outline-none w-[138px] focus:border-neutral-800 transition-colors" />
            </div>
          </div>
        </div>

        <!-- 主操作按钮：高质感深色极客大按钮 -->
        <button type="button" data-action="insight-generate" id="btn-generate-insight" class="w-full h-11 bg-neutral-900 hover:bg-neutral-800 text-white font-mono text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99] shadow-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          <span>生成阶段深度洞察</span>
        </button>

        <!-- 洞察渲染卡片 (SSE 流式输出，纯净中性单线卡片) -->
        <div class="ht-card space-y-3 min-h-[300px]">
          <div class="flex items-center justify-between pb-2.5 border-b border-neutral-100 font-mono text-[10px]">
            <span class="text-neutral-900 font-bold flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-neutral-900"></span>
              <span>归因分析与复盘结论</span>
            </span>
            <span id="insight-status-tag" class="text-neutral-400">点击上方按钮开始</span>
          </div>

          <div id="insight-content" class="text-xs text-neutral-700 leading-relaxed markdown-body">
            <p>系统将自动提取选定周期内的晨起/睡前体重、夜间失水、熬夜红黄绿分布、运动与饮食打卡，由大模型进行深度因果归因与复盘。</p>
          </div>
        </div>
      </section>

      <!-- 4. AI 洞察历史页 (Insight History View) -->
      <section id="view-history" class="fade-in space-y-3.5 hidden">
        <div class="flex justify-between items-center">
          <button type="button" data-action="back-insight" class="flex items-center gap-1 text-neutral-500 hover:text-neutral-800 transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/></svg>
            <span class="text-xs font-mono font-medium">返回</span>
          </button>
          <h2 class="text-sm font-bold text-neutral-900 font-mono">洞察历史存档</h2>
          <button type="button" data-action="history-manage" id="history-manage-btn" class="text-xs font-mono font-medium text-neutral-700 bg-white border border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50 px-2.5 py-1 rounded-lg transition-colors">管理</button>
        </div>

        <!-- 关键词搜索 -->
        <div class="relative">
          <input id="history-search" type="text" placeholder="搜索洞察内容关键词…"
            class="w-full bg-white border border-neutral-200 rounded-xl pl-9 pr-3 py-2 text-xs font-sans text-neutral-800 placeholder-neutral-400 focus:outline-none focus:border-neutral-800 transition-colors">
          <svg class="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </div>

        <!-- 档位筛选 -->
        <div class="flex gap-1.5 font-mono">
          <button type="button" data-action="history-filter" data-days="0" id="hfilter-0" class="flex-1 py-1.5 rounded-lg text-[11px] font-medium bg-neutral-900 text-white transition-all">全部</button>
          <button type="button" data-action="history-filter" data-days="7" id="hfilter-7" class="flex-1 py-1.5 rounded-lg text-[11px] font-medium bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-all">近7天</button>
          <button type="button" data-action="history-filter" data-days="30" id="hfilter-30" class="flex-1 py-1.5 rounded-lg text-[11px] font-medium bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-all">近30天</button>
          <button type="button" data-action="history-filter" data-days="60" id="hfilter-60" class="flex-1 py-1.5 rounded-lg text-[11px] font-medium bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-all">近60天</button>
          <button type="button" data-action="history-filter-compare" id="hfilter-compare" class="flex-1 py-1.5 rounded-lg text-[11px] font-medium bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-all">对比</button>
        </div>

        <!-- 历史列表 -->
        <div id="history-list" class="space-y-2.5"></div>

        <!-- 加载更多（游标分页，每批 10 条） -->
        <button type="button" data-action="history-load-more" id="history-loadmore" class="hidden w-full py-2.5 rounded-xl ht-card text-xs font-mono font-medium text-neutral-600 hover:bg-neutral-50 transition-all">加载更多</button>

        <!-- 管理模式底部操作条 -->
        <div id="history-delete-bar" class="hidden sticky bottom-2 z-10 flex items-center justify-between bg-neutral-900/95 backdrop-blur-md text-white rounded-xl px-4 py-2.5 shadow-lg border border-neutral-800">
          <button type="button" data-action="history-select-all" id="history-selectall-btn" class="text-xs font-mono font-medium text-neutral-300 hover:text-white transition-colors">全选</button>
          <span id="history-selected-count" class="text-xs font-mono text-neutral-400">已选 0 项</span>
          <button type="button" data-action="history-delete" id="history-delete-btn" class="text-xs font-mono font-medium bg-neutral-700 text-neutral-400 px-3.5 py-1.5 rounded-lg cursor-not-allowed transition-colors" disabled>删除所选</button>
        </div>
      </section>

      <!-- 5. 阶段对比独立视图 (Compare View) -->
      <section id="view-compare" class="fade-in space-y-3.5 hidden">
        <!-- topbar -->
        <div class="flex justify-between items-center">
          <button type="button" data-action="cmp-back" class="flex items-center gap-1 text-neutral-500 hover:text-neutral-800 transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/></svg>
            <span class="text-xs font-mono font-medium">返回</span>
          </button>
          <h2 class="text-sm font-bold text-neutral-900 font-mono">阶段对比</h2>
          <span class="w-12"></span>
        </div>

        <!-- 两月选择器 (ht-card) -->
        <div class="ht-card p-3.5 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex-1 min-w-0 flex items-center justify-center space-x-1">
              <button type="button" data-action="cmp-step" data-which="a" data-delta="-1" id="cmp-a-prev" class="w-7 h-7 shrink-0 flex items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 hover:border-neutral-400 hover:bg-neutral-50 text-sm font-mono font-bold leading-none transition-colors">‹</button>
              <div class="text-center min-w-0 px-2">
                <p class="text-[9px] font-mono uppercase text-neutral-400">对比月 A</p>
                <p id="cmp-a-label" class="text-sm font-bold font-mono text-neutral-900 whitespace-nowrap tabular-nums">—</p>
              </div>
              <button type="button" data-action="cmp-step" data-which="a" data-delta="1" id="cmp-a-next" class="w-7 h-7 shrink-0 flex items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 hover:border-neutral-400 hover:bg-neutral-50 text-sm font-mono font-bold leading-none transition-colors">›</button>
            </div>
            <span class="px-2 text-[10px] font-mono font-bold text-neutral-300 shrink-0">VS</span>
            <div class="flex-1 min-w-0 flex items-center justify-center space-x-1">
              <button type="button" data-action="cmp-step" data-which="b" data-delta="-1" id="cmp-b-prev" class="w-7 h-7 shrink-0 flex items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 hover:border-neutral-400 hover:bg-neutral-50 text-sm font-mono font-bold leading-none transition-colors">‹</button>
              <div class="text-center min-w-0 px-2">
                <p class="text-[9px] font-mono uppercase text-neutral-400">对比月 B</p>
                <p id="cmp-b-label" class="text-sm font-bold font-mono text-neutral-900 whitespace-nowrap tabular-nums">—</p>
              </div>
              <button type="button" data-action="cmp-step" data-which="b" data-delta="1" id="cmp-b-next" class="w-7 h-7 shrink-0 flex items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 hover:border-neutral-400 hover:bg-neutral-50 text-sm font-mono font-bold leading-none transition-colors">›</button>
            </div>
          </div>
          <p class="text-[10px] text-neutral-400 text-center font-mono">默认「上月 vs 上上月」· 独立两月 · 支持跨年对比</p>
        </div>

        <!-- 未过完 / 数据不足 提示条 -->
        <div id="cmp-warn" class="hidden bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-3 py-2 text-[11px] font-mono leading-relaxed"></div>

        <!-- 生成按钮 -->
        <button type="button" data-action="cmp-generate" id="compare-gen-btn" class="w-full h-11 bg-neutral-900 hover:bg-neutral-800 text-white font-mono text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99] shadow-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          <span>生成阶段对比综述</span>
        </button>

        <!-- 指标对比表 (ht-card) -->
        <div class="ht-card space-y-3">
          <div class="flex items-center justify-between pb-2 border-b border-neutral-100">
            <span class="text-xs font-bold text-neutral-900 font-mono">指标对比快照</span>
            <span id="cmp-table-meta" class="text-[10px] font-mono text-neutral-400"></span>
          </div>
          <table class="w-full text-xs">
            <thead>
              <tr class="text-[10px] font-mono text-neutral-400 border-b border-neutral-100">
                <th class="text-left font-medium pb-2">指标</th>
                <th id="cmp-col-a" class="text-right font-medium pb-2">月 A</th>
                <th id="cmp-col-b" class="text-right font-medium pb-2">月 B</th>
                <th class="text-right font-medium pb-2">Δ</th>
              </tr>
            </thead>
            <tbody id="compare-table-body" class="font-mono divide-y divide-neutral-100"></tbody>
          </table>
        </div>

        <!-- AI 阶段对比综述卡片 (ht-card) -->
        <div class="ht-card space-y-3 min-h-[300px]">
          <div class="flex items-center justify-between pb-2.5 border-b border-neutral-100 font-mono text-[10px]">
            <span class="text-neutral-900 font-bold flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-neutral-900"></span>
              <span>阶段对比综述</span>
            </span>
            <span id="cmp-status-tag" class="text-neutral-400">点击上方按钮开始</span>
          </div>
          <div id="compare-insight-card" class="text-xs text-neutral-700 leading-relaxed markdown-body">
            <p>选择两个月份，点击「生成阶段对比综述」，AI 将对两期的体重、腰围、睡眠、运动与服药情况进行横向对比与综合归因。</p>
          </div>
        </div>
      </section>
`;async function On({url:t,signal:e,onUpdate:n,onDone:a,onError:s}){let o="",r="",i=!1,d=0,c=!1;const u=()=>{d=0,!c&&typeof n=="function"&&n({thinking:o,content:r,hasError:i})},x=()=>{d||(typeof requestAnimationFrame=="function"?d=requestAnimationFrame(u):u())},h=y=>{const T=y.trim();if(!T||!T.startsWith("data:"))return;const D=T.slice(5).trim();if(!(!D||D==="[DONE]"))try{const S=JSON.parse(D);if(S.error)r+=`
> **服务提示**: ${S.error}
`,i=!0,x();else if(S.choices&&S.choices.length>0){const I=S.choices[0].delta||{};let v=!1;I.reasoning_content&&(o+=I.reasoning_content,v=!0),I.content&&(r+=I.content,v=!0),v&&x()}}catch{}};try{const y=await fetch(t,{signal:e});if(!y.ok)throw new Error(`HTTP ${y.status}`);if(!y.body||typeof y.body.getReader!="function")throw new Error("当前环境不支持流式响应读取");const T=y.body.getReader(),D=new TextDecoder("utf-8");let S="";for(;;){const{done:I,value:v}=await T.read();if(I)break;S+=D.decode(v,{stream:!0});const _=S.split(`
`);S=_.pop()||"";for(const C of _)h(C)}return S.trim()&&h(S),d&&typeof cancelAnimationFrame=="function"&&(cancelAnimationFrame(d),d=0),!c&&typeof n=="function"&&n({thinking:o,content:r,hasError:i}),!c&&typeof a=="function"&&a({thinking:o,content:r,hasError:i}),{aborted:!1,thinking:o,content:r,hasError:i}}catch(y){return d&&typeof cancelAnimationFrame=="function"&&(cancelAnimationFrame(d),d=0),y&&y.name==="AbortError"?(c=!0,{aborted:!0,thinking:o,content:r,hasError:i}):(typeof s=="function"&&s(y,{thinking:o,content:r,hasError:i}),{aborted:!1,error:y,thinking:o,content:r,hasError:!0})}}function hs(t){t.innerHTML="";const e=document.createElement("div"),n=document.createElement("div");t.appendChild(e),t.appendChild(n);let a=null,s=null,o=null,r=!1,i="";return({thinking:d,content:c})=>{d&&(a||(a=document.createElement("details"),a.className="mb-4 bg-neutral-50 border border-neutral-200 rounded-lg p-3 text-xs text-neutral-500",a.open=!0,s=document.createElement("summary"),s.className="cursor-pointer font-mono font-medium text-neutral-600 select-none hover:text-neutral-900 transition-colors",o=document.createElement("div"),o.className="mt-2 whitespace-pre-wrap font-mono leading-relaxed border-t border-neutral-200 pt-2 text-neutral-600",a.appendChild(s),a.appendChild(o),e.appendChild(a)),s&&(s.textContent=`思维链推导 (${d.length} 字)`),o&&(o.textContent=d),c&&!r&&a&&(a.open=!1,r=!0)),c&&c!==i&&(i=c,n.innerHTML=Ae(c))}}function vs(t,e){let n="";const a=(e||"").trim();return a&&(n+=`
      <details class="mb-4 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-500">
        <summary class="cursor-pointer font-medium text-slate-600 select-none hover:text-slate-800 transition-colors">思维链推导 (${a.length} 字)</summary>
        <div class="mt-2 whitespace-pre-wrap font-mono leading-relaxed border-t border-slate-200 pt-2 text-slate-600">${E(a)}</div>
      </details>`),t&&t.trim()?n+=Ae(t):n+='<p class="text-slate-400 text-xs">该洞察没有正文内容。</p>',n}const w={monthA:"",monthB:"",metricsA:null,metricsB:null,generated:!1,busy:!1,loadSeq:0,returnTab:"insight"};let be=null,ca=!1;function Kr(){if(ca)return;const t=l("view-compare");t&&(ca=!0,t.addEventListener("click",e=>{const n=A(e.target,"[data-action]");if(!n)return;const a=n.dataset.action;if(a==="cmp-back")Ts();else if(a==="cmp-step"){const s=n.dataset.which,o=Number(n.dataset.delta);(s==="a"||s==="b")&&(o===-1||o===1)&&ti(s,o)}else a==="cmp-generate"&&ai()}))}function Ce(t){const e=new Date;return e.setDate(1),e.setMonth(e.getMonth()+t),`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}`}function ua(t){const[e,n]=t.split("-").map(Number);return e*12+(n-1)}function Xr(){return Ce(0)}function ys(t,e){const[n,a]=t.split("-").map(Number),s=new Date(n,a-1+e,1);return`${s.getFullYear()}-${String(s.getMonth()+1).padStart(2,"0")}`}function gt(t){if(!t)return"—";const[e,n]=t.split("-");return`${e} 年 ${parseInt(n,10)} 月`}function ws(t){return ua(t)>ua(Xr())}function ks(t,e,n){w.returnTab=n==="history"?"history":"insight",t&&e?(w.monthA=t,w.monthB=e):(w.monthA||(w.monthA=Ce(-1)),w.monthB||(w.monthB=Ce(-2))),Tt("compare")}function Zr(t,e){ks(t,e,"history")}function Ts(){Tt(w.returnTab==="history"?"history":"insight")}function Qr(){Ss()}function zn(){const t=l("cmp-a-label"),e=l("cmp-b-label");t&&(t.innerText=gt(w.monthA)),e&&(e.innerText=gt(w.monthB)),["a","b"].forEach(n=>{const a=n==="a"?w.monthA:w.monthB,s=nt(`cmp-${n}-next`);if(!s)return;const o=!a||ws(ys(a,1));s.disabled=o||w.busy,s.classList.toggle("opacity-40",o||w.busy),s.classList.toggle("cursor-not-allowed",o||w.busy)})}function pa(t){["cmp-a-prev","cmp-a-next","cmp-b-prev","cmp-b-next"].forEach(e=>{const n=nt(e);n&&(n.disabled=t,n.classList.toggle("opacity-40",t),n.classList.toggle("pointer-events-none",t),n.classList.toggle("cursor-not-allowed",t))}),t||zn()}function ti(t,e){if(w.busy)return;const n=t==="a"?w.monthA:w.monthB,a=ys(n,e);if(ws(a)){q("不能选择未来的月份"),zn();return}t==="a"?w.monthA=a:w.monthB=a,ei(),Ss()}function ei(){const t=l("compare-insight-card"),e=l("cmp-status-tag");t&&(t.innerHTML='<p class="text-slate-400 text-xs">加载该月份对的对比数据…</p>'),e&&(e.innerText="加载中…")}function Q(t,e){return t==null||t===""||isNaN(Number(t))?"—":Number(t).toFixed(e)}function ni(t,e){if(t==null||e===null||e===void 0||t===""||e==="")return null;const n=Number(t),a=Number(e);return isNaN(n)||isNaN(a)?null:n-a}function St(t,e,n,a){const s=ni(t,e);if(s===null)return'<span class="text-slate-300">—</span>';const o=(s>0?"+":"")+s.toFixed(n);let r="text-neutral-500";return a==="down"?r=s<0?"text-emerald-600":s>0?"text-red-500":"text-neutral-400":a==="up"&&(r=s>0?"text-emerald-600":s<0?"text-red-500":"text-neutral-400"),`<span class="font-bold font-mono ${r}">${o}</span>`}function yt(t,e,n,a){return`<tr class="border-b border-neutral-100 last:border-0">
    <td class="py-2 pr-2 text-neutral-500 font-sans align-top">${t}</td>
    <td class="py-2 text-right font-bold text-neutral-900 font-mono tabular-nums">${e}</td>
    <td class="py-2 text-right font-bold text-neutral-900 font-mono tabular-nums">${n}</td>
    <td class="py-2 text-right font-mono whitespace-nowrap">${a}</td>
  </tr>`}function fa(t){if(!t)return"—";const e=Q(t.green_days,0),n=Q(t.yellow_days,0),a=Q(t.red_days,0);return e==="—"&&n==="—"&&a==="—"?"—":`${e} / ${n} / ${a}`}function ma(t){if(!t)return"—";const e=Q(t.workout_days,0);if(e==="—")return"—";const n=[];return t.workout_light!==null&&t.workout_light!==void 0&&n.push(`轻 ${t.workout_light}`),t.workout_medium!==null&&t.workout_medium!==void 0&&n.push(`中 ${t.workout_medium}`),t.workout_failure!==null&&t.workout_failure!==void 0&&n.push(`力竭 ${t.workout_failure}`),n.length?`${e} <span class="text-[10px] text-slate-400 font-normal">(${n.join(" / ")})</span>`:e}function xa(){const t=l("compare-table-body");if(!t)return;const e=l("cmp-col-a"),n=l("cmp-col-b"),a=l("cmp-table-meta");e&&(e.innerText=gt(w.monthA)),n&&(n.innerText=gt(w.monthB));const s=w.metricsA,o=w.metricsB;if(!s&&!o){t.innerHTML='<tr><td colspan="4" class="py-6 text-center text-slate-400">暂无数据</td></tr>',a&&(a.innerText="");return}if(a){const d=[s,o].filter(c=>c&&c.record_days!==null&&c.record_days!==void 0).map(c=>`${c.month} ${c.record_days} 天`);a.innerText=d.join(" · ")}const r=(d,c)=>d?d[c]:null,i=[yt("体重均值 (kg)",Q(r(s,"weight_avg"),1),Q(r(o,"weight_avg"),1),St(r(s,"weight_avg"),r(o,"weight_avg"),1,"down")),yt("体重净变化 (kg)",Q(r(s,"weight_delta"),1),Q(r(o,"weight_delta"),1),St(r(s,"weight_delta"),r(o,"weight_delta"),1,"down")),yt("腰围均值 (cm)",Q(r(s,"waist_avg"),1),Q(r(o,"waist_avg"),1),St(r(s,"waist_avg"),r(o,"waist_avg"),1,"down")),yt("腰围净变化 (cm)",Q(r(s,"waist_delta"),1),Q(r(o,"waist_delta"),1),St(r(s,"waist_delta"),r(o,"waist_delta"),1,"down")),yt("平均睡眠时长 (小时)",Q(r(s,"sleep_avg_hours"),1),Q(r(o,"sleep_avg_hours"),1),St(r(s,"sleep_avg_hours"),r(o,"sleep_avg_hours"),1,"up")),yt("熬夜分布 (绿/黄/红 天数)",fa(s),fa(o),'<span class="text-slate-300">—</span>'),yt("有运动天数",ma(s),ma(o),St(r(s,"workout_days"),r(o,"workout_days"),0,"up")),yt("专注达服药天数 (天)",Q(r(s,"concerta_days"),0),Q(r(o,"concerta_days"),0),St(r(s,"concerta_days"),r(o,"concerta_days"),0,null)),yt("平均夜间排水 (kg)",Q(r(s,"night_loss_avg"),2),Q(r(o,"night_loss_avg"),2),St(r(s,"night_loss_avg"),r(o,"night_loss_avg"),2,"down"))];t.innerHTML=i.join("")}function ba(){const t=l("cmp-warn");if(!t)return;const e=[];[{ym:w.monthA,m:w.metricsA},{ym:w.monthB,m:w.metricsB}].forEach(({ym:n,m:a})=>{a&&(a.incomplete_month?e.push(`提示：${gt(n)}尚未过完，结论置信度低`):a.data_insufficient&&e.push(`提示：${gt(n)}数据不足，结论置信度低`))}),e.length?(t.innerHTML=e.join("<br>"),t.classList.remove("hidden")):(t.innerHTML="",t.classList.add("hidden"))}function Es(){w.generated=!1;const t=l("compare-insight-card"),e=l("cmp-status-tag"),n=l("compare-gen-btn");t&&(t.innerHTML="<p>选择两个月，点击「生成阶段对比综述」，AI 将对两个自然月的体重、腰围、睡眠、运动与服药情况做横向对比与归因分析。</p>"),e&&(e.innerText="点击上方按钮开始"),n&&(n.innerHTML='<span class="font-mono">生成阶段对比综述</span>')}function Ls(t,e,n){w.generated=!0;const a=l("compare-insight-card"),s=l("cmp-status-tag"),o=l("compare-gen-btn"),r=n instanceof Date?n:new Date(n),i=String(r.getHours()).padStart(2,"0"),d=String(r.getMinutes()).padStart(2,"0");a&&(a.innerHTML=vs(t,e)),s&&(s.innerText=`${gt(w.monthA)} vs ${gt(w.monthB)} · 生成于 ${i}:${d}`),o&&(o.innerHTML='<span class="font-mono">重新生成阶段对比</span>')}async function Ss(){w.monthA||(w.monthA=Ce(-1)),w.monthB||(w.monthB=Ce(-2)),zn();const t=++w.loadSeq,e=w.monthA,n=w.monthB,a=-new Date().getTimezoneOffset();try{const s=await M.checkComparePeriod(e,n,a);if(t!==w.loadSeq)return;const o=s&&s.data;if(!o)throw new Error("加载失败");w.metricsA=o.metrics_a||null,w.metricsB=o.metrics_b||null,xa(),ba(),o.exists&&o.insight?Ls(o.insight.content||"",o.insight.thinking||"",o.insight.created_at):Es()}catch(s){if(t!==w.loadSeq)return;w.metricsA=null,w.metricsB=null,xa(),ba();const o=s instanceof Error?s.message:String(s),r=l("compare-insight-card");r&&(r.innerHTML=`<p class="text-red-500 text-xs">加载对比数据失败：${E(o)}</p>`);const i=l("cmp-status-tag");i&&(i.innerText="加载失败"),q("加载对比数据失败："+o)}}async function ai(){if(be){be.abort();return}if(w.busy)return;const t=l("compare-insight-card"),e=l("cmp-status-tag"),n=l("compare-gen-btn");if(!t||!n||!e||w.generated&&!await tt(`「${gt(w.monthA)} vs ${gt(w.monthB)}」已生成过阶段对比综述，重新生成会新增一条存档并重新消耗大模型额度，确定继续吗？`,{title:"重新生成阶段对比",confirmText:"确定重新生成",danger:!1}))return;const a=n.className;w.busy=!0,n.className="w-full h-11 bg-white border border-rose-300 hover:bg-rose-50 text-rose-600 font-mono text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99]",n.innerHTML="<span>停止生成</span>",pa(!0),w.loadSeq++,t.classList.add("typing-cursor"),e.innerText="AI 正在推导两月差异...";const s=hs(t),o=-new Date().getTimezoneOffset(),r=new AbortController;be=r;let i={aborted:!1,thinking:"",content:"",hasError:!1};try{i=await On({url:`/api/v1/insights/compare/stream?month_a=${w.monthA}&month_b=${w.monthB}&tz_offset=${o}`,signal:r.signal,onUpdate:s,onDone:({thinking:d,content:c,hasError:u})=>{u?e.innerText="分析失败":c||d?Ls(c,d,new Date):(t.innerHTML='<p class="text-slate-400">未能获取到对比内容，请检查后端大模型连接。</p>',e.innerText="暂无对比内容")},onError:(d,{thinking:c,content:u})=>{if(u||c)s({thinking:c,content:u+`

> **注意**: 网络连接已完成或阶段传输结束`}),e.innerText="分析完成(部分)";else if(d instanceof TypeError)t.innerHTML=`<p class="text-red-500">无法连接本地服务（${E(location.host)}）。请确认 HealthTrack 程序正在运行，然后重试。</p>`,e.innerText="本地服务未连接";else{const x=d instanceof Error?d.message:String(d);t.innerHTML=`<p class="text-red-500">连接 AI 对比服务失败: ${E(x)}</p>`,e.innerText="生成异常"}}}),i.aborted&&(i.content||i.thinking?(s({thinking:i.thinking,content:i.content+`

> **已手动停止生成**`}),e.innerText="已手动停止"):(Es(),e.innerText="已取消生成"))}finally{be===r&&(be=null),t.classList.remove("typing-cursor"),w.busy=!1,pa(!1),n.className=a,!i.aborted&&!i.hasError&&(i.content||i.thinking)||w.generated?n.innerHTML='<span class="font-mono">重新生成阶段对比</span>':n.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg><span>生成阶段对比综述</span>'}}const m={items:[],beforeId:0,hasMore:!1,loading:!1,rangeDays:0,compareMode:!1,q:"",error:"",expanded:{},details:{},manageMode:!1,selected:{}};let _s=()=>{},Ge=null,Jt=null,sn=!1,ga=!1;function si(t={}){if(typeof t.onDeleted=="function"&&(_s=t.onDeleted),ga)return;const e=l("view-history");if(!e)return;ga=!0,e.addEventListener("click",s=>{const o=A(s.target,"[data-action]");if(!o)return;switch(o.dataset.action){case"back-insight":Tt("insight");break;case"history-manage":ci();break;case"history-filter":{const i=Number(o.dataset.days);Number.isNaN(i)||ri(i);break}case"history-filter-compare":ii();break;case"history-load-more":Re(!1);break;case"history-select-all":pi();break;case"history-delete":fi();break;case"history-item-click":{const i=Number(o.dataset.id);i>0&&di(i);break}}});const n=b("history-search");n==null||n.addEventListener("input",li);const a=l("history-list");if(a){let s=-1,o=0,r=0;const i=()=>{Jt&&(clearTimeout(Jt),Jt=null),s=-1};a.addEventListener("pointerdown",d=>{if(m.manageMode)return;const c=A(d.target,"[data-hp-id]");if(!c)return;const u=Number(c.dataset.hpId);u&&(i(),sn=!1,s=d.pointerId,o=d.clientX,r=d.clientY,Jt=setTimeout(()=>{Jt=null,sn=!0,m.manageMode=!0,m.selected={[u]:!0},bn(),xt()},500))}),a.addEventListener("pointermove",d=>{d.pointerId!==s||!Jt||Math.hypot(d.clientX-o,d.clientY-r)>10&&i()}),a.addEventListener("pointerup",i),a.addEventListener("pointercancel",i),a.addEventListener("contextmenu",d=>{A(d.target,"[data-hp-id]")&&d.preventDefault()})}}function oi(){m.rangeDays=0,m.compareMode=!1,m.q="",xn();const t=b("history-search");t&&(t.value=""),Fn(0),Tt("history"),Re(!0)}function ri(t){m.rangeDays=t,m.compareMode=!1,xn(),Fn(t),et.state.currentTab==="history"&&Re(!0)}function ii(){m.rangeDays=0,m.compareMode=!0,xn(),Fn("compare"),et.state.currentTab==="history"&&Re(!0)}function Fn(t){[0,7,30,60].forEach(n=>{const a=l(`hfilter-${n}`);a&&(a.className=n===t?"flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-neutral-900 text-white transition-all":"flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-all")});const e=l("hfilter-compare");e&&(e.className=t==="compare"?"flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-neutral-900 text-white transition-all":"flex-1 py-1.5 rounded-lg text-[11px] font-mono font-medium bg-neutral-100 text-neutral-600 hover:bg-neutral-200 transition-all")}function li(){Ge&&clearTimeout(Ge),Ge=setTimeout(()=>{var t;Ge=null,xn(),m.q=(((t=b("history-search"))==null?void 0:t.value)||"").trim(),Re(!0)},300)}async function Re(t){if(m.loading)return;m.loading=!0,t&&(m.items=[],m.beforeId=0,m.hasMore=!1,m.error="",m.expanded={},m.details={}),xt();const e={limit:"10"};m.beforeId>0&&(e.before_id=String(m.beforeId)),m.compareMode?e.scope="compare":m.rangeDays>0&&(e.range_days=String(m.rangeDays)),m.q&&(e.q=m.q);try{const n=await M.getInsightHistory(e),a=n&&n.data||{},s=a.items||[];m.items=m.items.concat(s),m.hasMore=!!a.has_more,s.length>0&&(m.beforeId=s[s.length-1].id)}catch(n){m.error=n instanceof Error?n.message:String(n)}finally{m.loading=!1,xt()}}function xt(){const t=l("history-list"),e=l("history-loadmore"),n=l("history-manage-btn");if(t){if(!m.items.length){m.loading?t.innerHTML='<p class="text-center text-xs text-slate-400 py-8">加载中…</p>':m.error?t.innerHTML=`<p class="text-center text-xs text-red-500 py-8">加载失败：${E(m.error)}</p>`:t.innerHTML='<div class="bg-white border border-dashed border-slate-200 rounded-2xl py-10 text-center text-xs text-slate-400">暂无洞察存档<br><span class="text-[11px]">在洞察页生成后会自动存档到这里</span></div>',e&&e.classList.add("hidden"),n&&n.classList.toggle("hidden",!m.manageMode),_n();return}t.innerHTML=m.items.map(a=>{const s=!!m.expanded[a.id],o=!!m.selected[a.id],r=new Date(a.created_at),i=isNaN(r.getTime())?"":`${String(r.getMonth()+1).padStart(2,"0")}-${String(r.getDate()).padStart(2,"0")} ${String(r.getHours()).padStart(2,"0")}:${String(r.getMinutes()).padStart(2,"0")}`,d=(a.content||"").replace(/[#*`>|\-]/g," ").replace(/\s+/g," ").trim().slice(0,90)||"（无正文）",c=a.scope==="compare",u=a.meta||{},x=u.month_a&&u.month_b?`${E(u.month_a)} vs ${E(u.month_b)}`:`${E(a.start_date)} ~ ${E(a.end_date)}`,h=c?x:`${E(a.start_date)} ~ ${E(a.end_date)}`,y=c?"阶段对比":`近 ${a.range_days} 天`,T=`
      <div class="flex justify-between items-center mb-1.5">
        <span class="text-xs font-bold text-neutral-900 font-mono">${h}</span>
        <span class="text-[9px] px-1.5 py-0.5 rounded border border-neutral-200 text-neutral-600 font-mono font-medium">${y}</span>
      </div>
      <p class="text-xs text-neutral-500 leading-relaxed ${s&&!m.manageMode?"":"line-clamp-2"}">${E(d)}</p>
      <div class="flex justify-between items-center mt-2.5 pt-2 border-t border-neutral-100 font-mono text-[10px]">
        <span class="text-neutral-400">${i}${a.model?" · "+E(a.model):""}</span>
        ${m.manageMode?"":c?'<span class="text-neutral-900 font-medium hover:underline">查看对比 ›</span>':`<span class="text-neutral-900 font-medium hover:underline">${s?"收起 ▴":"展开 ▾"}</span>`}
      </div>`;if(m.manageMode)return`
        <div data-hp-id="${a.id}" data-action="history-item-click" data-id="${a.id}" class="cursor-pointer select-none flex items-start space-x-3 ht-card transition-colors ${o?"border-neutral-900 ring-1 ring-neutral-900":""}">
          <div class="mt-0.5 w-4 h-4 shrink-0 rounded border flex items-center justify-center transition-colors ${o?"bg-neutral-900 border-neutral-900 text-white":"border-neutral-300 bg-white"}">
            ${o?'<svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>':""}
          </div>
          <div class="flex-1 min-w-0">${T}</div>
        </div>`;let D="";if(s){const S=m.details[a.id];if(!S)D='<p class="text-[11px] font-mono text-neutral-400 mt-2">加载全文…</p>';else{const I=(S.thinking||"").trim();D=`${I?`
          <details class="mt-2.5 bg-neutral-50 border border-neutral-200 rounded-lg p-2.5 text-xs text-neutral-600">
            <summary class="cursor-pointer font-mono font-medium text-neutral-700 select-none hover:text-neutral-900 transition-colors">思维链推导 (${I.length} 字)</summary>
            <div class="mt-2 whitespace-pre-wrap font-mono leading-relaxed border-t border-neutral-200 pt-2 text-neutral-600 text-[11px]">${E(I)}</div>
          </details>`:""}
          <div class="mt-2 text-xs text-neutral-700 leading-relaxed markdown-body">${Ae(S.content||"")}</div>`}}return`
      <div data-hp-id="${a.id}" class="ht-card">
        <div class="cursor-pointer select-none" data-action="history-item-click" data-id="${a.id}">${T}</div>
        ${D}
      </div>`}).join(""),e&&e.classList.toggle("hidden",!m.hasMore),n&&n.classList.toggle("hidden",!m.items.length&&!m.manageMode),_n()}}function di(t){if(sn){sn=!1;return}if(m.manageMode){ui(t);return}const e=m.items.find(n=>n.id===t);if(e&&e.scope==="compare"){const n=e.meta||{},a=n.month_a||(e.start_date||"").slice(0,7),s=n.month_b||(e.end_date||"").slice(0,7);if(a&&s){Zr(a,s);return}}mi(t)}function ci(){m.manageMode=!m.manageMode,m.manageMode||(m.selected={}),bn(),xt()}function xn(){m.manageMode&&(m.manageMode=!1,m.selected={},bn())}function bn(){const t=l("history-manage-btn");t&&(t.innerText=m.manageMode?"完成":"管理",t.className=m.manageMode?"text-xs font-mono font-medium text-white bg-neutral-900 hover:bg-neutral-800 px-2.5 py-1 rounded-lg transition-colors":"text-xs font-mono font-medium text-neutral-700 bg-white border border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50 px-2.5 py-1 rounded-lg transition-colors"),_n()}function ui(t){m.selected[t]?delete m.selected[t]:m.selected[t]=!0,xt()}function pi(){const t=m.items.map(n=>n.id);if(t.filter(n=>m.selected[n]).length===t.length)m.selected={};else{const n={};t.forEach(a=>{n[a]=!0}),m.selected=n}xt()}function _n(){const t=l("history-delete-bar");if(!t)return;const e=m.manageMode&&m.items.length>0;if(t.classList.toggle("hidden",!e),!e)return;const n=m.items.map(i=>i.id),a=n.filter(i=>m.selected[i]).length,s=l("history-selected-count");s&&(s.innerText=`已选 ${a} 项`);const o=l("history-selectall-btn");o&&(o.innerText=n.length>0&&a===n.length?"取消全选":"全选");const r=nt("history-delete-btn");r&&(r.disabled=a===0,r.innerText=a>0?`删除所选 (${a})`:"删除所选",r.className=a>0?"text-xs font-mono font-medium bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-1.5 rounded-lg transition-colors":"text-xs font-mono font-medium bg-neutral-700 text-neutral-400 px-3.5 py-1.5 rounded-lg cursor-not-allowed transition-colors")}async function fi(){const t=m.items.map(n=>n.id).filter(n=>m.selected[n]);if(!(!t.length||!await tt(`确定删除所选 ${t.length} 条洞察存档？删除后不可恢复。`,{title:"删除洞察存档",confirmText:"确定删除"})))try{await M.batchDeleteInsights(t),m.items=m.items.filter(n=>!m.selected[n.id]),Object.keys(m.selected).forEach(n=>{const a=Number(n);delete m.expanded[a],delete m.details[a]}),m.selected={},m.items.length||(m.manageMode=!1),bn(),xt(),_s()}catch(n){const a=n instanceof Error?n.message:String(n);q("删除失败："+a)}}async function mi(t){if(m.expanded[t]){m.expanded[t]=!1,xt();return}if(m.expanded[t]=!0,xt(),!m.details[t]){try{const e=await M.getInsightDetail(t);m.details[t]=e&&e.data?e.data:{content:"加载失败",thinking:""}}catch(e){const n=e instanceof Error?e.message:String(e);m.details[t]={content:"加载失败："+n,thinking:""}}xt()}}let ie=30,it=N(new Date),Nt="today",on=!1,$n=0,ge=null,ha=!1;const va="ht-seg-btn active",ya="ht-seg-btn",xi="<p>欢迎来到 AI 洞察页面！系统会自动提取你在选定周期内的体重走势、夜间呼吸失水、熬夜红黄绿分布、以及饮食运动日记，并由大模型进行深度因果归因与复盘。</p>";function bi(t){t.insertAdjacentHTML("beforeend",Jr),gi(),si({onDeleted:ue}),Kr()}function gi(){if(ha)return;const t=l("view-insight");if(!t)return;ha=!0,t.addEventListener("click",a=>{const s=A(a.target,"[data-action]");if(!s)return;switch(s.dataset.action){case"open-compare":ks();break;case"open-history":oi();break;case"insight-days":{const r=Number(s.dataset.days);(r===7||r===30||r===60)&&vi(r);break}case"insight-end-mode":{const r=s.dataset.mode;(r==="today"||r==="yesterday")&&yi(r);break}case"insight-generate":ki();break}});const e=b("insight-end-date");e==null||e.addEventListener("change",a=>{const s=a.currentTarget;s instanceof HTMLInputElement&&wi(s.value)});const n=()=>{document.visibilityState==="visible"&&et.state.currentTab==="insight"&&ue()};document.addEventListener("visibilitychange",n),window.addEventListener("pageshow",n)}function hi(){ue()}function vi(t){ie=t,["7","30","60"].forEach(e=>{const n=l(`pill-${e}`);n&&(n.className=parseInt(e,10)===t?"ht-seg-btn active":"ht-seg-btn")}),le(),ue()}function qn(){return Nt==="yesterday"?Pt(N(new Date),-1):Nt==="custom"&&it?it:N(new Date)}function Ie(){const t=N(new Date),e=l("endpill-today"),n=l("endpill-yesterday");e&&(e.className=Nt==="today"?va:ya),n&&(n.className=Nt==="yesterday"?va:ya);const a=b("insight-end-date");a&&(a.max=t,a.value=it||t,a.classList.toggle("border-neutral-900",Nt==="custom"))}function yi(t){Nt=t,it=qn(),Ie(),le(),ue()}function wi(t){const e=N(new Date);if(!t||t>e){Ie(),q("截止日不能晚于今天");return}Nt="custom",it=t,Ie(),le(),ue()}function wa(t){["7","30","60"].forEach(n=>{const a=nt(`pill-${n}`);a&&(a.disabled=t,a.classList.toggle("opacity-50",t),a.classList.toggle("cursor-not-allowed",t),a.classList.toggle("pointer-events-none",t))}),["endpill-today","endpill-yesterday"].forEach(n=>{const a=nt(n);a&&(a.disabled=t,a.classList.toggle("pointer-events-none",t),a.classList.toggle("opacity-50",t))});const e=b("insight-end-date");e&&(e.disabled=t,e.classList.toggle("opacity-50",t))}async function ki(){const t=l("insight-content"),e=l("insight-status-tag"),n=nt("btn-generate-insight");if(!t||!e||!n)return;if(ge){ge.abort();return}if(it=qn(),Ie(),on&&!await tt(`截至 ${it} 的近 ${ie} 天已生成过洞察，重新生成会新增一条存档并重新消耗大模型额度，确定继续吗？`,{title:"重新生成洞察",confirmText:"确定重新生成",danger:!1}))return;const a=n.className;n.className="w-full h-11 bg-white border border-rose-300 hover:bg-rose-50 text-rose-600 font-mono text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99]",n.innerHTML="<span>停止生成</span>",$n++,wa(!0),t.classList.add("typing-cursor"),e.innerText="AI 正在推导生理因果...";const s=hs(t),o=-new Date().getTimezoneOffset(),r=new AbortController;ge=r;let i={aborted:!1,thinking:"",content:"",hasError:!1};try{i=await On({url:`/api/v1/insights/stream?days=${ie}&end_date=${it}&tz_offset=${o}`,signal:r.signal,onUpdate:s,onDone:({thinking:d,content:c,hasError:u})=>{u?e.innerText="分析失败":c||d?$s(c,d,new Date):(t.innerHTML='<p class="text-slate-400">未能获取到分析内容，请检查后端大模型连接。</p>',e.innerText="暂无分析内容")},onError:(d,{thinking:c,content:u})=>{if(u||c)s({thinking:c,content:u+`

> **注意**: 网络连接已完成或阶段传输结束`}),e.innerText="分析完成(部分)";else if(d instanceof TypeError)t.innerHTML=`<p class="text-red-500">无法连接本地服务（${E(location.host)}）。请确认 HealthTrack 程序正在运行，然后重试。</p>`,e.innerText="本地服务未连接";else{const x=d instanceof Error?d.message:String(d);t.innerHTML=`<p class="text-red-500">连接 AI 洞察服务失败: ${E(x)}</p>`,e.innerText="生成异常"}}}),i.aborted&&(i.content||i.thinking?(s({thinking:i.thinking,content:i.content+`

> **已手动停止生成**`}),e.innerText="已手动停止"):(le(),e.innerText="已取消生成"))}finally{ge===r&&(ge=null),t.classList.remove("typing-cursor"),wa(!1),n.className=a,!i.aborted&&!i.hasError&&(i.content||i.thinking)||on?n.innerHTML='<span class="font-mono">重新生成</span>':n.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg><span>生成阶段深度洞察</span>'}}function le(){on=!1;const t=l("insight-content"),e=l("insight-status-tag"),n=l("btn-generate-insight");t&&(t.innerHTML=xi),e&&(e.innerText="点击上方按钮开始"),n&&(n.innerHTML='<span class="font-mono">生成阶段深度洞察</span>')}function $s(t,e,n){on=!0;const a=l("insight-content"),s=l("insight-status-tag"),o=l("btn-generate-insight"),r=n instanceof Date?n:new Date(n),i=String(r.getHours()).padStart(2,"0"),d=String(r.getMinutes()).padStart(2,"0");a&&(a.innerHTML=vs(t,e)),s&&(s.innerHTML=`近 ${ie} 天（截至 ${it}）· 生成于 ${i}:${d} · <button type="button" data-action="open-history" class="text-blue-600 cursor-pointer font-bold">点击查看</button>`),o&&(o.innerHTML='<span class="font-mono">重新生成</span>')}async function ue(){const t=l("insight-content"),e=l("insight-status-tag"),n=l("btn-generate-insight");if(!e||!n||!t)return;it=qn(),Ie();const a=ie,s=it,o=++$n,r=()=>o!==$n||a!==ie||s!==it,i=-new Date().getTimezoneOffset();try{const d=await M.checkInsightPeriod(a,s,i);if(r())return;const c=d&&d.data;if(!c||!c.exists||!c.insight){le();return}const u=c.insight;$s(u.content||"",u.thinking||"",u.created_at)}catch{if(r())return;le()}}const Ti=`      <!-- 4. 睡前小结 (Evening View) -->
      <section id="view-evening" class="fade-in space-y-3.5 hidden">
        <!-- 顶部标题栏：1.5px 极细月亮图标 + 极客状态小标 + 日期切换与今日快捷按钮 -->
        <div class="flex justify-between items-center gap-2">
          <div class="flex items-center gap-2 min-w-0">
            <div class="w-8 h-8 rounded-lg border border-neutral-200 flex items-center justify-center text-neutral-700 shrink-0">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            </div>
            <div class="min-w-0">
              <h2 class="text-sm font-bold text-neutral-900 leading-none truncate">睡前小结</h2>
              <span class="text-[10px] font-mono text-neutral-400">EVENING REVIEW</span>
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0 font-mono">
            <input type="date" id="summary-date" class="bg-white border border-neutral-200 text-neutral-800 text-xs font-mono font-medium rounded-lg px-2 py-1 w-[138px] outline-none focus:border-neutral-800 transition-colors">
            <button type="button" data-action="ev-today" class="h-8 px-2.5 bg-white border border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50 rounded-lg text-[11px] text-neutral-600 font-medium transition-all active:scale-95">今日</button>
          </div>
        </div>

        <!-- ── 主卡：今日最难忘的一张图 + 感想 ── -->
        <div class="ht-card space-y-3">
          <div class="flex items-center justify-between pb-1">
            <span class="text-xs font-bold text-neutral-900">今日最难忘的一张图</span>
            <span class="text-[9px] font-mono text-neutral-400">1 PHOTO · LOCAL ONLY</span>
          </div>

          <!-- 空态 -->
          <label id="photo-empty" for="photo-input" class="block cursor-pointer">
            <div class="border border-dashed border-neutral-300 hover:border-neutral-500 bg-neutral-50/50 hover:bg-neutral-100/60 rounded-xl py-7 flex flex-col items-center justify-center transition-all active:scale-[0.99]">
              <div class="w-10 h-10 rounded-lg border border-neutral-200 bg-white flex items-center justify-center text-neutral-600 shadow-sm mb-2">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                  <circle cx="12" cy="13" r="4"/>
                </svg>
              </div>
              <span class="text-xs font-medium text-neutral-700">选择今天的这一张</span>
              <span class="text-[10px] font-mono text-neutral-400 mt-0.5">自动压缩后仅存本机</span>
            </div>
          </label>

          <!-- 已选 -->
          <div id="photo-filled" class="hidden">
            <div class="relative rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200">
              <img id="photo-preview" alt="今日图片" data-action="ev-open-photo" class="w-full h-48 object-cover cursor-zoom-in">
              <div class="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-neutral-900/60 to-transparent"></div>
              <span class="absolute top-2 left-2 text-[10px] font-mono font-medium text-white bg-neutral-900/60 backdrop-blur px-2 py-0.5 rounded-md">TODAY PHOTO</span>
              <div class="absolute bottom-2 right-2 flex space-x-1.5 font-mono">
                <label for="photo-input" class="text-[10px] font-medium text-neutral-800 bg-white/90 hover:bg-white px-2.5 py-1 rounded-md cursor-pointer active:scale-95 transition-transform shadow-sm">替换</label>
                <button type="button" data-action="ev-remove-photo" class="text-[10px] font-medium text-rose-600 bg-white/90 hover:bg-white px-2.5 py-1 rounded-md active:scale-95 transition-transform shadow-sm">删除</button>
              </div>
            </div>
            <p id="photo-meta" class="pt-1.5 text-[10px] font-mono text-neutral-400"></p>
          </div>
          <input type="file" id="photo-input" accept="image/*" class="hidden">

          <!-- 感想 -->
          <div class="pt-2 border-t border-dashed border-neutral-200">
            <div class="flex items-center justify-between mb-1.5">
              <span class="text-[10px] font-mono uppercase tracking-wider text-neutral-400">那一刻的感想</span>
              <span class="text-[10px] font-mono text-neutral-400"><span id="note-len">0</span> 字</span>
            </div>
            <textarea id="note-text" rows="3" class="evo-selectable w-full bg-neutral-50 text-neutral-800 border border-neutral-200 rounded-lg p-2.5 text-xs outline-none focus:border-neutral-800 focus:bg-white transition-all resize-none leading-relaxed placeholder:text-neutral-400" placeholder="记录下为什么这张图值得被记住…"></textarea>
          </div>
        </div>

        <!-- ── 今日完成的三件事 ── -->
        <div class="ht-card space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-neutral-900">今日完成的三件事</span>
            <span id="done-count" class="text-[10px] font-mono font-bold text-neutral-400 tabular-nums transition-colors">0 / 3</span>
          </div>
          <div class="space-y-2">
            <div class="flex items-center space-x-2.5 bg-neutral-50 border border-neutral-200/80 rounded-lg px-2.5 py-2 focus-within:border-neutral-500 focus-within:bg-white transition-all">
              <span class="evo-seq-dot" id="seq-1">1</span>
              <input type="text" id="done-1" maxlength="200" placeholder="最有成就感的那件事" class="evo-selectable flex-1 bg-transparent text-xs text-neutral-800 outline-none placeholder:text-neutral-400">
            </div>
            <div class="flex items-center space-x-2.5 bg-neutral-50 border border-neutral-200/80 rounded-lg px-2.5 py-2 focus-within:border-neutral-500 focus-within:bg-white transition-all">
              <span class="evo-seq-dot" id="seq-2">2</span>
              <input type="text" id="done-2" maxlength="200" placeholder="其次推进的一件事" class="evo-selectable flex-1 bg-transparent text-xs text-neutral-800 outline-none placeholder:text-neutral-400">
            </div>
            <div class="flex items-center space-x-2.5 bg-neutral-50 border border-neutral-200/80 rounded-lg px-2.5 py-2 focus-within:border-neutral-500 focus-within:bg-white transition-all">
              <span class="evo-seq-dot" id="seq-3">3</span>
              <input type="text" id="done-3" maxlength="200" placeholder="哪怕很小，也算（可留空）" class="evo-selectable flex-1 bg-transparent text-xs text-neutral-800 outline-none placeholder:text-neutral-400">
            </div>
          </div>
        </div>

        <!-- ── 今日对自己的打分 ── -->
        <div class="ht-card space-y-2">
          <div class="flex items-end justify-between">
            <div class="flex items-center space-x-2">
              <span class="text-xs font-bold text-neutral-900">今日自评分</span>
              <button type="button" data-action="ev-toggle-bands" class="text-[10px] font-mono text-neutral-500 bg-neutral-100 hover:bg-neutral-200 px-2 py-0.5 rounded-md flex items-center gap-1 transition-all active:scale-95">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                <span>文案</span>
              </button>
            </div>
            <div class="flex items-baseline space-x-1 font-mono">
              <span id="score-value" class="text-3xl font-black text-neutral-900 tabular-nums leading-none">7</span>
              <span class="text-xs text-neutral-400">/ 10</span>
            </div>
          </div>
          <div class="pt-1">
            <input type="range" id="score-range" min="1" max="10" step="1" value="7" class="ht-range w-full">
            <div class="flex justify-between text-[10px] font-mono text-neutral-400 px-0.5 mt-1 tabular-nums">
              <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span><span>10</span>
            </div>
          </div>
          <div id="score-text" class="mt-2 text-center text-xs font-mono font-medium rounded-lg py-2 bg-neutral-50 border border-neutral-200/80 text-neutral-700 transition-colors">还不错，稳住了节奏</div>

          <!-- 分档文案配置 -->
          <div id="band-editor" class="evo-collapsible">
            <div class="mt-3 pt-3 border-t border-dashed border-neutral-200">
              <div class="flex items-center justify-between mb-2">
                <span class="text-[10px] font-mono uppercase tracking-wider text-neutral-400">评分文案设置</span>
                <button type="button" data-action="ev-reset-bands" class="text-[10px] font-mono text-neutral-400 hover:text-neutral-700 active:scale-95 transition-transform">恢复默认</button>
              </div>
              <div id="band-rows" class="space-y-1.5"></div>
              <div class="flex items-center justify-between mt-3">
                <p class="text-[10px] text-neutral-400 leading-relaxed font-mono">改动保存后立即生效并同步历史小结。</p>
                <button type="button" data-action="ev-save-bands" id="band-save-btn" class="shrink-0 ml-2 text-[11px] font-mono font-semibold text-white bg-neutral-900 hover:bg-neutral-800 px-3 py-1.5 rounded-lg active:scale-95 transition-all">保存设置</button>
              </div>
            </div>
          </div>
        </div>

        <!-- ── 保存按钮 ── -->
        <button type="button" data-action="ev-save" id="ev-save-btn" class="w-full h-11 bg-neutral-900 hover:bg-neutral-800 text-white font-mono text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99] shadow-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
          <span>保存今日小结</span>
        </button>

        <!-- ── 小结深度洞察 (ht-card，与「AI 洞察」页面统一风格) ── -->
        <div class="ht-card space-y-3">
          <div class="flex items-center justify-between pb-2 border-b border-neutral-100">
            <div class="flex items-center gap-2">
              <div class="w-6 h-6 rounded-md border border-neutral-200 flex items-center justify-center text-neutral-700 shrink-0">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
                </svg>
              </div>
              <div>
                <h3 class="text-xs font-bold text-neutral-900 leading-none">小结深度洞察</h3>
                <span class="text-[9px] font-mono text-neutral-400">SUMMARY INSIGHT</span>
              </div>
            </div>
            <span class="text-[10px] font-mono text-neutral-400">独立于全周期洞察</span>
          </div>

          <!-- 关联生理数据窗口：7 / 30 天 -->
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-mono uppercase tracking-wider text-neutral-400">关联生理数据</span>
            <div class="flex gap-1" id="ev-insight-range">
              <button type="button" class="ht-seg-btn active" data-action="ev-insight-range" data-val="7">近7天</button>
              <button type="button" class="ht-seg-btn" data-action="ev-insight-range" data-val="30">近30天</button>
            </div>
          </div>

          <div id="insight-empty" class="pt-1">
            <p class="text-xs text-neutral-500 leading-relaxed">从小结的<b class="text-neutral-800">自评与文字</b>出发，结合所选区间内的体重、睡眠与打卡趋势，深度解读心理状态与成就感。</p>
            <button type="button" data-action="ev-insight-generate" id="ev-insight-btn" class="mt-3 w-full h-10 bg-neutral-900 hover:bg-neutral-800 text-white font-mono text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99] shadow-sm">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              <span>生成小结深度洞察</span>
            </button>
          </div>

          <div id="insight-panel" class="hidden space-y-2.5 pt-1">
            <div class="flex items-center justify-between text-[10px] font-mono">
              <span id="insight-meta" class="text-neutral-400"></span>
              <div class="flex items-center gap-1.5">
                <button type="button" id="ev-insight-stop-btn" data-action="ev-insight-stop" class="hidden text-rose-600 hover:text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded font-mono transition-colors">停止生成</button>
                <button type="button" id="ev-insight-reset-btn" data-action="ev-insight-reset" class="text-neutral-400 hover:text-neutral-800 px-1 font-mono transition-colors">清除</button>
              </div>
            </div>

            <!-- 思维链推导折叠面板 -->
            <div class="pb-2 border-b border-neutral-100">
              <button type="button" data-action="ev-toggle-thinking" class="text-[10px] font-mono text-neutral-500 hover:text-neutral-900 flex items-center gap-1.5 transition-colors">
                <span id="think-arrow" class="inline-block transform transition-transform text-[9px]">▶</span>
                <span>思维链推导 (REASONING)</span>
              </button>
              <div id="think-body" class="evo-collapsible">
                <p id="think-text" class="mt-2 text-[11px] text-neutral-600 bg-neutral-50 border border-neutral-200 rounded-lg p-2.5 leading-relaxed font-mono whitespace-pre-line"></p>
              </div>
            </div>

            <div id="insight-body" class="markdown-body text-xs text-neutral-700 leading-relaxed"></div>
          </div>
        </div>

        <!-- ── 往期回顾 ── -->
        <div class="pt-2 space-y-3">
          <div class="flex items-center justify-between px-0.5">
            <div class="flex items-center space-x-2">
              <span class="text-xs font-bold text-neutral-900">往期回顾</span>
              <span id="ev-history-total" class="text-[10px] font-mono font-bold text-neutral-400 tabular-nums">0 篇</span>
            </div>
            <span class="text-[10px] font-mono text-neutral-400">左滑卡片可删除</span>
          </div>

          <!-- 筛选面板 -->
          <div class="ht-card p-3 space-y-2.5">
            <div class="flex items-center space-x-2">
              <span class="text-[10px] font-mono uppercase tracking-wider text-neutral-400 w-8 shrink-0">日期</span>
              <div class="flex flex-wrap gap-1.5" id="ev-filter-date">
                <button type="button" class="ht-seg-btn active" data-action="ev-filter-date" data-val="all">全部</button>
                <button type="button" class="ht-seg-btn" data-action="ev-filter-date" data-val="7">近 7 天</button>
                <button type="button" class="ht-seg-btn" data-action="ev-filter-date" data-val="30">近 30 天</button>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <span class="text-[10px] font-mono uppercase tracking-wider text-neutral-400 w-8 shrink-0">评分</span>
              <div class="flex flex-wrap gap-1.5" id="ev-filter-score">
                <button type="button" class="ht-seg-btn active" data-action="ev-filter-score" data-val="all">全部</button>
                <button type="button" class="ht-seg-btn" data-action="ev-filter-score" data-val="high">9-10</button>
                <button type="button" class="ht-seg-btn" data-action="ev-filter-score" data-val="good">7-8</button>
                <button type="button" class="ht-seg-btn" data-action="ev-filter-score" data-val="mid">5-6</button>
                <button type="button" class="ht-seg-btn" data-action="ev-filter-score" data-val="low">1-4</button>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between px-0.5 text-[10px] font-mono">
            <span class="text-neutral-400">筛选结果 <b id="ev-filter-count" class="text-neutral-800 tabular-nums">0</b> 篇</span>
            <button type="button" id="ev-filter-reset" data-action="ev-filter-reset" class="hidden text-neutral-600 hover:text-neutral-900 active:scale-95 transition-transform">清除筛选</button>
          </div>

          <div id="ev-history-list" class="space-y-0"></div>

          <div id="ev-history-empty" class="hidden ht-card p-8 text-center space-y-1">
            <p class="font-mono text-xs text-neutral-400">NO DATA</p>
            <p class="text-xs font-semibold text-neutral-700">没有符合条件的小结</p>
            <p class="text-[10px] font-mono text-neutral-400">试着放宽日期或评分范围</p>
          </div>

          <div class="pt-1 pb-3 text-center">
            <button type="button" id="ev-load-more" data-action="ev-load-more" class="hidden px-4 py-1.5 bg-white border border-neutral-200 hover:border-neutral-400 rounded-lg text-xs font-mono text-neutral-600 transition-all active:scale-95">
              加载更多（剩 <span id="ev-remain-count">0</span> 篇）
            </button>
            <p id="ev-load-done" class="hidden text-[10px] font-mono text-neutral-400">ALL SUMMARIES LOADED</p>
          </div>
        </div>
      </section>
`,pe=6,z={summaries:[],dateFilter:"all",scoreFilter:"all",visible:pe},Rt={W:84,drag:null,suppressClick:0};let bt={bandOf:()=>({range:[7,8],label:"还不错",tone:"indigo"}),toneOf:()=>({chip:"text-indigo-700 bg-indigo-50 border-indigo-200",dot:"#6366f1",band:""}),todayStr:()=>"",getCurrentDate:()=>"",onDeletedCurrentDate:()=>{},openPhoto:()=>{}},ka=!1;function Ei(t){if(bt={...bt,...t},ka)return;const e=l("ev-history-list");e&&(ka=!0,e.addEventListener("click",n=>{const a=A(n.target,"[data-action]");if(a){const u=a.dataset.action;if(u==="ev-open-photo"){n.stopPropagation(),a instanceof HTMLImageElement&&a.getAttribute("src")&&bt.openPhoto(a.src,a.dataset.alt||a.alt||"小结图片");return}if(u==="ev-delete"){n.stopPropagation();const x=a.dataset.date;x&&Ri(x);return}if(u==="ev-copy"){n.stopPropagation();const x=a.dataset.date;x&&Hi(x);return}}const s=A(n.target,".evo-entry-head");if(!s||Date.now()-Rt.suppressClick<320)return;const o=s.closest(".evo-swipe");if(o&&o.classList.contains("open")){o.classList.remove("open");return}Is();const r=s.closest(".ht-card")||s.parentElement;if(!r)return;const i=r.querySelector(".evo-collapsible"),d=s.querySelector(".evo-entry-arrow");if(!i)return;const c=!i.classList.contains("open");i.classList.toggle("open",c),d instanceof HTMLElement&&(d.style.transform=c?"rotate(180deg)":"rotate(0deg)")}))}function Ms(t){const e=["周日","周一","周二","周三","周四","周五","周六"],n=new Date(t+"T00:00:00");return isNaN(n.getTime())?"":e[n.getDay()]}function Li(t){const e=new Date(bt.todayStr()+"T00:00:00"),n=new Date(t+"T00:00:00");return Math.round((e.getTime()-n.getTime())/864e5)}function Ee(t){return t?t.slice(5):""}function Ta(t){return t?t.slice(0,7):""}function Si(t){const e=t.split("-");return e[0]+" 年 "+Number(e[1])+" 月"}async function Cs(){try{const t=await M.getEveningSummaries();z.summaries=t&&t.data&&t.data.items||[]}catch(t){const e=t instanceof Error?t.message:String(t);q("加载往期小结失败："+e),z.summaries=[]}z.visible=Math.max(z.visible,pe),fe()}function gn(){document.querySelectorAll("#ev-history-list .evo-score-chip").forEach(t=>{if(!(t instanceof HTMLElement))return;const e=Number(t.dataset.score)||7,n=bt.bandOf(e);t.className="evo-score-chip font-mono text-[10px] font-bold px-1.5 py-0.5 rounded border "+bt.toneOf(n.tone).chip})}function _i(t){document.querySelectorAll("#ev-filter-date button").forEach(e=>e.classList.remove("active")),t.classList.add("active"),z.dateFilter=t.dataset.val||"all",z.visible=pe,fe()}function $i(t){document.querySelectorAll("#ev-filter-score button").forEach(e=>e.classList.remove("active")),t.classList.add("active"),z.scoreFilter=t.dataset.val||"all",z.visible=pe,fe()}function Mi(){document.querySelectorAll("#ev-filter-date button, #ev-filter-score button").forEach(t=>{t.classList.toggle("active",t instanceof HTMLElement&&t.dataset.val==="all")}),z.dateFilter="all",z.scoreFilter="all",z.visible=pe,fe()}function Ci(){z.visible+=pe,fe()}function Ii(){return z.summaries.filter(t=>{if(z.dateFilter!=="all"&&Li(t.record_date)>Number(z.dateFilter)-1)return!1;const e=t.score||0;return!(z.scoreFilter==="high"&&e<9||z.scoreFilter==="good"&&(e<7||e>8)||z.scoreFilter==="mid"&&(e<5||e>6)||z.scoreFilter==="low"&&e>4)})}function Di(t){const e=(t.done_items||[]).filter(a=>a&&a.trim()),n=[`${t.record_date} ${Ms(t.record_date)} · ${t.score} 分`,"","【完成事项】"];return e.length?e.forEach((a,s)=>n.push(`${s+1}. ${a}`)):n.push("（未填写）"),n.push("","【当时的感想】",t.note_text&&t.note_text.trim()?t.note_text:"（未填写）"),n.join(`
`)}async function Hi(t){const e=(z.summaries||[]).find(a=>a.record_date===t);if(!e)return;const n=await Vs(Di(e));q(n?"已复制 "+Ee(t)+" 的小结":"复制失败，请长按文字手动复制")}function Bi(t,e){const n=t.score!=null&&t.score>0?t.score:7,a=bt.toneOf(bt.bandOf(n).tone),s=Ee(t.record_date),o=t.photo_id?`<img src="/api/v1/evening/photo/${t.photo_id}" alt="${E(s)}" data-action="ev-open-photo" data-alt="${E(s)} 小结图片" class="rounded-lg object-cover shrink-0 border border-neutral-200 bg-neutral-100 cursor-zoom-in" style="width:40px;height:40px;min-width:40px;min-height:40px;max-width:40px;max-height:40px;">`:'<span class="rounded-lg shrink-0 border border-dashed border-neutral-200 bg-neutral-50 flex items-center justify-center text-[10px] text-neutral-400 font-mono font-bold" style="width:40px;height:40px;min-width:40px;min-height:40px;max-width:40px;max-height:40px;">无图</span>',r=(t.done_items||[]).filter(u=>u&&u.trim()),i=r.length?r[0]:"（未填完成事项）",d=[0,1,2].map(u=>{const x=t.done_items&&t.done_items[u]||"";return x&&x.trim()?`<li class="flex items-start space-x-1.5 text-xs text-neutral-700 leading-relaxed"><span class="text-neutral-400 font-mono text-[10px] mt-0.5">${u+1}.</span><span>${E(x)}</span></li>`:`<li class="flex items-start space-x-1.5 text-xs text-neutral-300 leading-relaxed"><span class="font-mono text-[10px] mt-0.5">${u+1}.</span><span>未记录</span></li>`}).join(""),c=E(t.record_date);return`
  <div class="evo-tl-item ev-rise" style="animation-delay:${Math.min(e,7)*40}ms">
    <span class="evo-tl-node"></span><span class="evo-tl-line"></span>
    <div class="evo-swipe" data-date="${c}">
      <div class="evo-swipe-action">
        <button type="button" class="evo-swipe-del" data-action="ev-delete" data-date="${c}">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
          <span>删除</span>
        </button>
      </div>
      <div class="evo-swipe-panel">
        <div class="ht-card p-0 overflow-hidden">
          <div class="evo-entry-head p-2 px-3 flex items-center gap-2.5 cursor-pointer hover:bg-neutral-50/70 active:bg-neutral-100 transition-colors">
            ${o}
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-1.5">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="text-xs font-bold font-mono text-neutral-900 tabular-nums">${E(s)}</span>
                  <span class="text-[10px] text-neutral-400 font-mono">${Ms(t.record_date)}</span>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <span class="evo-score-chip font-mono text-[10px] font-bold px-1.5 py-0.5 rounded border ${a.chip}" data-score="${n}">${n} 分</span>
                  <span class="evo-entry-arrow text-neutral-400 transform transition-transform duration-300">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>
                  </span>
                </div>
              </div>
              <p class="text-xs text-neutral-500 truncate mt-0.5 font-sans">${E(i)}</p>
            </div>
          </div>
          <div class="evo-collapsible">
            <div class="px-3 pb-3 pt-2.5 border-t border-neutral-100 space-y-2.5">
              <div>
                <div class="flex items-center justify-between mb-1.5">
                  <p class="text-[10px] font-mono uppercase tracking-wider text-neutral-400">完成事项</p>
                  <button type="button" class="evo-copy-btn" data-action="ev-copy" data-date="${c}" aria-label="复制这天的记录">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>
                    <span>复制</span>
                  </button>
                </div>
                <ol class="space-y-1 evo-selectable">${d}</ol>
              </div>
              <div class="bg-neutral-50 border border-neutral-200/60 rounded-lg p-2.5">
                <div class="flex items-center justify-between mb-1">
                  <p class="text-[10px] font-mono uppercase tracking-wider text-neutral-400">当时的感想</p>
                  <span class="font-mono text-[10px] text-neutral-500">自评：${n} / 10 分</span>
                </div>
                <p class="text-xs text-neutral-600 leading-relaxed evo-selectable">${t.note_text?E(t.note_text):"（未填写）"}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>`}function fe(){const t=Ii(),e=t.slice(0,z.visible),n=l("ev-history-list"),a=l("ev-history-empty"),s=l("ev-load-more"),o=l("ev-load-done"),r=l("ev-filter-reset"),i=l("ev-filter-count");i&&(i.innerText=String(t.length));const d=l("ev-history-total");if(d&&(d.innerText=z.summaries.length+" 篇"),r&&r.classList.toggle("hidden",z.dateFilter==="all"&&z.scoreFilter==="all"),!n)return;if(!t.length){n.innerHTML="",a==null||a.classList.remove("hidden"),s==null||s.classList.add("hidden"),o==null||o.classList.add("hidden");return}a==null||a.classList.add("hidden");let c="",u="";e.forEach((h,y)=>{const T=Ta(h.record_date);if(T!==u){const D=t.filter(S=>Ta(S.record_date)===T).length;c+=`<div class="flex items-center space-x-2 pt-2 pb-2.5 pl-6 font-mono text-[10px]">
                 <span class="font-bold text-neutral-500 tracking-wider">${Si(T)}</span>
                 <span class="flex-1 h-px bg-neutral-200"></span>
                 <span class="text-neutral-400 tabular-nums">${D} 篇</span>
               </div>`,u=T}c+=Bi(h,y)}),n.innerHTML=c,ji();const x=t.length-e.length;if(x>0){s==null||s.classList.remove("hidden"),o==null||o.classList.add("hidden");const h=l("ev-remain-count");h&&(h.innerText=String(x))}else s==null||s.classList.add("hidden"),o==null||o.classList.remove("hidden")}function ji(){document.querySelectorAll("#ev-history-list .evo-swipe-panel").forEach(t=>{t instanceof HTMLElement&&(t.addEventListener("pointerdown",Ai),t.addEventListener("pointermove",Ni),t.addEventListener("pointerup",Ea),t.addEventListener("pointercancel",Ea))})}function Ai(t){if(!(t instanceof PointerEvent))return;const e=t.currentTarget;if(!(e instanceof HTMLElement))return;const n=e.closest(".evo-swipe");if(!(n instanceof HTMLElement)||n.classList.contains("removing")||t.pointerType==="mouse"&&t.button!==0)return;const a=window.getSelection&&window.getSelection();a&&!a.isCollapsed&&a.anchorNode&&e.contains(a.anchorNode)||(Is(n),Rt.drag={panel:e,swipe:n,id:t.pointerId,x0:t.clientX,y0:t.clientY,axis:null,base:n.classList.contains("open")?-84:0,off:0})}function Ni(t){if(!(t instanceof PointerEvent))return;const e=Rt.drag;if(!e||t.pointerId!==e.id)return;const n=t.clientX-e.x0,a=t.clientY-e.y0;if(!e.axis){if(Math.abs(n)<6&&Math.abs(a)<6)return;if(e.axis=Math.abs(n)>Math.abs(a)?"x":"y",e.axis==="x"){e.panel.classList.add("dragging");try{e.panel.setPointerCapture(t.pointerId)}catch{}}}if(e.axis!=="x")return;let s=e.base+n;s>0?s*=.28:s<-84&&(s=-84-(Math.abs(s)-Rt.W)*.25),e.off=s,e.panel.style.transform="translateX("+s+"px)",t.cancelable&&t.preventDefault()}function Ea(t){if(!(t instanceof PointerEvent))return;const e=Rt.drag;if(!e||t.pointerId!==e.id)return;const n=e.panel,a=e.swipe;n.classList.remove("dragging"),n.style.transform="",e.axis==="x"&&(a.classList.toggle("open",e.off<-42),Rt.suppressClick=Date.now()),Rt.drag=null}function Is(t){document.querySelectorAll("#ev-history-list .evo-swipe.open").forEach(e=>{e!==t&&e.classList.remove("open")})}async function Ri(t){const e=z.summaries.find(o=>o.record_date===t),n=await tt(`${Ee(t)}${e?" · "+e.score+" 分":""}，删除后不可恢复。`,{title:"删除这篇小结？",confirmText:"删除"}),a=document.querySelector(`.evo-swipe[data-date="${t}"]`);if(!n){a&&a.classList.remove("open");return}try{await M.deleteEveningSummary(t)}catch(o){const r=o instanceof Error?o.message:String(o);q("删除失败："+r),a&&a.classList.remove("open");return}const s=()=>{z.summaries=z.summaries.filter(o=>o.record_date!==t),fe(),bt.getCurrentDate()===t&&bt.onDeletedCurrentDate()};a?(a.classList.add("removing"),setTimeout(()=>{s(),q("已删除 "+Ee(t)+" 的小结")},260)):(s(),q("已删除 "+Ee(t)+" 的小结"))}const Gt=[{range:[1,2],label:"很低落",tone:"rose"},{range:[3,4],label:"有点钝",tone:"amber"},{range:[5,6],label:"平平",tone:"emerald"},{range:[7,8],label:"还不错，稳住了节奏",tone:"indigo"},{range:[9,10],label:"满分的一天",tone:"violet"}],La={rose:{dot:"#f43f5e",chip:"text-rose-700 bg-rose-50 border-rose-200",band:"bg-rose-50 text-rose-700 border border-rose-200"},amber:{dot:"#f59e0b",chip:"text-amber-700 bg-amber-50 border-amber-200",band:"bg-amber-50 text-amber-700 border border-amber-200"},emerald:{dot:"#10b981",chip:"text-emerald-700 bg-emerald-50 border-emerald-200",band:"bg-emerald-50 text-emerald-700 border border-emerald-200"},indigo:{dot:"#6366f1",chip:"text-indigo-700 bg-indigo-50 border-indigo-200",band:"bg-neutral-50 text-neutral-800 border border-neutral-200"},violet:{dot:"#8b5cf6",chip:"text-violet-700 bg-violet-50 border-violet-200",band:"bg-violet-50 text-violet-700 border border-violet-200"}},yn=["rose","amber","emerald","indigo","violet"];let mt=null;const k={date:"",photoId:null,pendingBlob:null,dirty:!1,insightBusy:!1,insightRange:7};let De=0,jt=null,de=!1,Sa=!1;function Pi(t){t.insertAdjacentHTML("beforeend",Ti),Ei({bandOf:Ds,toneOf:Un,todayStr:Wt,getCurrentDate:()=>k.date,onDeletedCurrentDate:()=>{k.dirty=!1,k.date=Wt();const e=b("summary-date");e&&(e.value=k.date),Wn()},openPhoto:As}),zi()}function Oi(){qi()}function zi(){var e,n,a,s,o,r;if(Sa)return;const t=l("view-evening");t&&(Sa=!0,t.addEventListener("click",i=>{const d=A(i.target,"[data-action]");if(!d)return;switch(d.dataset.action){case"ev-today":Wi();break;case"ev-open-photo":{if(d.id!=="photo-preview")break;const u=Vt("photo-preview"),x=u==null?void 0:u.getAttribute("src");u&&x&&As(u.src,"今日图片");break}case"ev-remove-photo":Ji();break;case"ev-toggle-bands":Ki();break;case"ev-reset-bands":Qi();break;case"ev-save-bands":tl();break;case"ev-cycle-tone":{const u=Number(d.dataset.idx);Number.isNaN(u)||Zi(u);break}case"ev-save":el();break;case"ev-insight-range":nl(d);break;case"ev-insight-generate":rl();break;case"ev-insight-stop":Be();break;case"ev-insight-reset":il();break;case"ev-toggle-thinking":ll();break;case"ev-filter-date":_i(d);break;case"ev-filter-score":$i(d);break;case"ev-filter-reset":Mi();break;case"ev-load-more":Ci();break}}),(e=b("summary-date"))==null||e.addEventListener("change",i=>{i.currentTarget instanceof HTMLInputElement&&Vi(i.currentTarget.value)}),(n=b("photo-input"))==null||n.addEventListener("change",Yi),(a=ce("note-text"))==null||a.addEventListener("input",i=>{const d=l("note-len");i.currentTarget instanceof HTMLTextAreaElement&&d&&(d.innerText=String(i.currentTarget.value.length)),k.dirty=!0}),["done-1","done-2","done-3"].forEach(i=>{var d;(d=b(i))==null||d.addEventListener("input",()=>{Bs(),k.dirty=!0})}),(s=b("score-range"))==null||s.addEventListener("input",i=>{i.currentTarget instanceof HTMLInputElement&&(Mn(i.currentTarget.value),k.dirty=!0)}),(o=l("band-rows"))==null||o.addEventListener("input",i=>{const d=A(i.target,'[data-action="ev-band-label"]');if(d instanceof HTMLInputElement){const c=Number(d.dataset.idx);Number.isNaN(c)||Xi(c,d.value)}}),(r=l("ev-photo-viewer"))==null||r.addEventListener("click",()=>{Ke()}),window.addEventListener("popstate",()=>{de&&(de=!1,Ke(!0))}),document.addEventListener("keydown",i=>{i.key==="Escape"&&Ke()}))}function Ds(t){const e=mt||Gt;return e.find(n=>t>=n.range[0]&&t<=n.range[1])||e[e.length-1]}function Un(t){return La[t]||La.indigo}function Wt(){const t=new Date,e=n=>String(n).padStart(2,"0");return t.getFullYear()+"-"+e(t.getMonth()+1)+"-"+e(t.getDate())}function ve(t){return t?t.slice(5):""}function Fi(t){return String(t??"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}async function qi(){k.date||(k.date=Wt());const t=b("summary-date");t&&(t.value=k.date),await Promise.all([Ui(),Wn()]),await Cs()}async function Ui(){var t;if(mt){He();return}try{const e=await M.getConfig(),n=e&&e.data&&e.data.summary_score_bands;Array.isArray(n)&&n.length&&(mt=n.map(a=>({range:[a.range[0],a.range[1]],label:a.label,tone:a.tone})))}catch{}mt||(mt=Gt.map(e=>({range:[e.range[0],e.range[1]],label:e.label,tone:e.tone}))),He(),me(Number((t=b("score-range"))==null?void 0:t.value)||7)}async function Wn(){const t=k.date,e=++De,n=()=>e!==De||t!==k.date;k.dirty=!1,js();try{const a=await M.getEveningSummary(t);if(n())return;const s=a?a.data:null,o=b("done-1"),r=b("done-2"),i=b("done-3"),d=ce("note-text"),c=l("note-len");s?(o&&(o.value=s.done_items&&s.done_items[0]||""),r&&(r.value=s.done_items&&s.done_items[1]||""),i&&(i.value=s.done_items&&s.done_items[2]||""),d&&(d.value=s.note_text||""),c&&(c.innerText=String((s.note_text||"").length)),Mn(s.score||7),s.photo_id&&(k.photoId=s.photo_id,Vn(`/api/v1/evening/photo/${s.photo_id}`,""))):(o&&(o.value=""),r&&(r.value=""),i&&(i.value=""),d&&(d.value=""),c&&(c.innerText="0"),Mn(7)),Bs(),k.dirty=!1}catch(a){if(n())return;const s=a instanceof Error?a.message:String(a);q("读取该日小结失败："+s)}n()||sl(t,e)}async function Hs(t){if(!t||t===k.date)return!1;if(k.dirty&&!await tt(`当前日期的小结有未保存改动，切换到 ${t} 后未保存内容将会丢失，确定切换吗？`,{title:"未保存改动",confirmText:"仍然切换",danger:!1})){const a=b("summary-date");return a&&(a.value=k.date),!1}k.date=t;const e=b("summary-date");return e&&(e.value=t),await Wn(),!0}async function Wi(){const t=Wt();if(k.date===t){q("已在今日");return}await Hs(t)&&q("已回到今日")}async function Vi(t){t&&await Hs(t)}function Bs(){let t=0;[1,2,3].forEach(n=>{const a=b("done-"+n),s=!!(a&&a.value.trim()),o=l("seq-"+n);o&&(s?(o.classList.contains("filled")||(o.classList.add("filled","ev-pop"),setTimeout(()=>o.classList.remove("ev-pop"),340)),t++):o.classList.remove("filled"))});const e=l("done-count");e&&(e.innerText=t+" / 3",e.className="font-mono text-[10px] font-bold tabular-nums transition-colors "+(t===0?"text-neutral-400":"text-neutral-900"))}function Vn(t,e){var s,o;const n=Vt("photo-preview");n&&(t?n.src=t:n.removeAttribute("src")),(s=l("photo-empty"))==null||s.classList.add("hidden"),(o=l("photo-filled"))==null||o.classList.remove("hidden");const a=l("photo-meta");a&&(a.innerText=e||"")}function js(){var a,s;k.photoId=null,k.pendingBlob=null;const t=b("photo-input");t&&(t.value="");const e=Vt("photo-preview");e&&e.removeAttribute("src"),(a=l("photo-filled"))==null||a.classList.add("hidden"),(s=l("photo-empty"))==null||s.classList.remove("hidden");const n=l("photo-meta");n&&(n.innerText="")}function As(t,e){if(!t)return;const n=l("ev-photo-viewer"),a=Vt("ev-photo-viewer-img");!n||!a||(a.src=t,a.alt=e||"小结图片",n.classList.contains("hidden")&&(n.classList.remove("hidden"),de||(history.pushState({evPhoto:1},""),de=!0)))}function Ke(t){const e=l("ev-photo-viewer"),n=Vt("ev-photo-viewer-img");!e||e.classList.contains("hidden")||(e.classList.add("hidden"),n==null||n.removeAttribute("src"),de&&!t&&(de=!1,history.back()))}async function Yi(t){var a;const e=t.target;if(!(e instanceof HTMLInputElement))return;const n=e.files&&e.files[0];if(n){if(!n.type.startsWith("image/")){q("请选择图片文件");return}try{const s=await Gi(n),o=k.pendingBlob&&((a=Vt("photo-preview"))==null?void 0:a.src);o&&o.startsWith("blob:")&&URL.revokeObjectURL(o),k.pendingBlob=s,k.dirty=!0,Vn(URL.createObjectURL(s),`原图 ${Math.round(n.size/1024)} KB · 压缩后约 ${Math.round(s.size/1024)} KB（长边 ≤1600px, JPEG q0.8）`),q("图片已就绪，保存小结时上传")}catch(s){const o=s instanceof Error?s.message:String(s);q("图片处理失败："+o)}}}function Gi(t){return new Promise((e,n)=>{const a=new FileReader;a.onerror=()=>n(new Error("读取文件失败")),a.onload=s=>{var i;const o=new Image;o.onerror=()=>n(new Error("图片解码失败")),o.onload=()=>{let c=o.width,u=o.height;(c>1600||u>1600)&&(c>=u?(u=Math.round(u*1600/c),c=1600):(c=Math.round(c*1600/u),u=1600));const x=document.createElement("canvas");x.width=c,x.height=u;const h=x.getContext("2d");if(!h){n(new Error("画布初始化失败"));return}h.fillStyle="#fff",h.fillRect(0,0,c,u),h.drawImage(o,0,0,c,u),x.toBlob(y=>y?e(y):n(new Error("压缩失败")),"image/jpeg",.8)};const r=(i=s.target)==null?void 0:i.result;typeof r=="string"?o.src=r:n(new Error("读取图片失败"))},a.readAsDataURL(t)})}async function Ji(){if(await tt("删除今天这张图片？删除后不可恢复。",{title:"删除图片",confirmText:"删除"})){if(k.photoId)try{await M.deletePhoto(k.photoId)}catch(e){const n=e instanceof Error?e.message:String(e);q("删除图片失败："+n);return}js(),q("已删除今日图片")}}function Mn(t){const e=Number(t),n=l("score-value");n&&(n.innerText=String(e),n.classList.remove("ev-pop"),n.offsetWidth,n.classList.add("ev-pop"));const a=b("score-range");a&&a.value!==String(e)&&(a.value=String(e)),me(e)}function me(t){const e=Ds(t),n=l("score-text");n&&(n.innerText=e.label,n.className="mt-2 text-center text-xs font-mono font-medium rounded-lg py-2 transition-colors "+Un(e.tone).band)}function Ki(){const t=l("band-editor");t&&(t.classList.toggle("open"),t.classList.contains("open")&&He())}function He(){const t=mt||Gt,e=l("band-rows");e&&(e.innerHTML=t.map((n,a)=>`
    <div class="flex items-center space-x-2 bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1.5">
      <span class="text-[11px] font-bold font-mono text-neutral-500 tabular-nums w-9 shrink-0">${n.range[0]}-${n.range[1]}</span>
      <button type="button" data-action="ev-cycle-tone" data-idx="${a}" title="点击切换配色"
              class="w-3.5 h-3.5 rounded-full shrink-0 border border-neutral-200 shadow-sm active:scale-90 transition-transform"
              style="background:${Un(n.tone).dot}"></button>
      <input type="text" data-action="ev-band-label" data-idx="${a}" value="${Fi(n.label)}" maxlength="20"
             class="flex-1 min-w-0 bg-transparent text-xs text-neutral-800 outline-none font-sans">
    </div>`).join(""))}function Xi(t,e){var a;const n=mt||Gt;n[t]&&(n[t].label=e,gn(),me(Number((a=b("score-range"))==null?void 0:a.value)||7))}function Zi(t){var a;const e=mt||Gt;if(!e[t])return;const n=yn.indexOf(e[t].tone);e[t].tone=yn[(n+1)%yn.length],He(),gn(),me(Number((a=b("score-range"))==null?void 0:a.value)||7)}function Qi(){var t;mt=Gt.map(e=>({range:[e.range[0],e.range[1]],label:e.label,tone:e.tone})),He(),gn(),me(Number((t=b("score-range"))==null?void 0:t.value)||7),q("已恢复默认文案，点击「保存设置」生效")}async function tl(){var n;const t=mt||Gt,e=nt("band-save-btn");e&&(e.disabled=!0,e.classList.add("opacity-60"));try{await M.saveSummaryScoreBands(t.map(a=>({range:[a.range[0],a.range[1]],label:a.label,tone:a.tone}))),q("评分文案已保存并生效"),gn(),me(Number((n=b("score-range"))==null?void 0:n.value)||7)}catch(a){const s=a instanceof Error?a.message:String(a);q("保存失败："+s)}finally{e&&(e.disabled=!1,e.classList.remove("opacity-60"))}}async function el(){var r,i,d;const t=nt("ev-save-btn"),e=k.date||Wt(),n=[1,2,3].map(c=>{var u;return((u=b("done-"+c))==null?void 0:u.value.trim())||""}).filter(Boolean),a=((r=ce("note-text"))==null?void 0:r.value.trim())||"",s=Number((i=b("score-range"))==null?void 0:i.value)||7,o=!!k.pendingBlob||!!k.photoId;if(!n.length&&!a&&!o){q("至少填写三件事、图片或感想中的一项");return}t&&(t.disabled=!0,t.classList.add("opacity-60"));try{let c=k.photoId;if(k.pendingBlob){const u=await M.uploadEveningPhoto(e,k.pendingBlob);c=u.data&&u.data.photo_id?u.data.photo_id:null}if(await M.saveEveningSummary({record_date:e,done_items:n,note_text:a,score:s,photo_id:c||null}),k.photoId=c,k.pendingBlob&&c){const u=(d=Vt("photo-preview"))==null?void 0:d.src;u&&u.startsWith("blob:")&&URL.revokeObjectURL(u),Vn(`/api/v1/evening/photo/${c}`,"已保存 · 长边 ≤1600px, JPEG q0.8")}k.pendingBlob=null,k.dirty=!1,q("今日小结已保存"),await Cs()}catch(c){const u=c instanceof Error?c.message:String(c);q("保存失败："+u)}finally{t&&(t.disabled=!1,t.classList.remove("opacity-60"))}}function ye(t){return t===30?"近 30 天":"近 7 天"}function nl(t){document.querySelectorAll("#ev-insight-range button").forEach(e=>e.classList.remove("active")),t.classList.add("active"),k.insightRange=Number(t.dataset.val)||7}function al(t){t!==7&&t!==30||(k.insightRange=t,document.querySelectorAll("#ev-insight-range button").forEach(e=>{e.classList.toggle("active",e instanceof HTMLElement&&Number(e.dataset.val)===t)}))}async function sl(t,e=De){var i,d;const n=()=>e!==De||t!==k.date;Be();const a=l("insight-empty"),s=l("insight-panel");(i=l("think-body"))==null||i.classList.remove("open"),(d=l("think-arrow"))==null||d.classList.remove("rotate-90");const o=l("think-text");o&&(o.innerText="");const r=l("insight-body");r&&(r.innerHTML=""),s==null||s.classList.add("hidden"),a==null||a.classList.remove("hidden");try{const c=await M.getEveningInsight(t);if(n())return;const u=c?c.data:null;u&&u.content&&ol(u)}catch{}}function Ns(t){if(!t)return"";const e=new Date(t);if(isNaN(e.getTime()))return"";const n=a=>String(a).padStart(2,"0");return n(e.getHours())+":"+n(e.getMinutes())}function ol(t){var o,r;(o=l("insight-empty"))==null||o.classList.add("hidden"),(r=l("insight-panel"))==null||r.classList.remove("hidden"),al(Number(t.range_days));const e=t.range_days===7||t.range_days===30?ye(t.range_days)+" · ":"",n=l("insight-meta");n&&(n.innerText=`${ve(t.start_date||k.date)} · ${e}生成于 ${Ns(t.created_at)}`);const a=l("insight-body");a&&(a.innerHTML=Ae(t.content||""));const s=l("think-text");s&&(s.innerText=t.thinking||"")}function Be(){var t;if(jt){try{jt.abort()}catch{}jt=null}(t=l("insight-body"))==null||t.classList.remove("typing-cursor")}async function rl(){var D,S;if(jt){Be();return}if(k.insightBusy)return;const t=k.date||Wt(),e=nt("ev-insight-btn"),n=l("insight-empty"),a=l("insight-panel"),s=l("insight-body");Be(),De++,k.insightBusy=!0;const o=e?e.className:"";e&&(e.className="mt-3 w-full h-10 bg-white border border-rose-300 hover:bg-rose-50 text-rose-600 font-mono text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99]",e.innerHTML="<span>停止生成</span>"),n==null||n.classList.add("hidden"),a==null||a.classList.remove("hidden"),a==null||a.classList.add("ev-rise"),s&&(s.innerHTML='<p class="text-neutral-400 font-mono text-xs">（正在推导…）</p>',s.classList.add("typing-cursor"));const r=l("insight-meta");r&&(r.innerText=`${ve(t)} · ${ye(k.insightRange)} · 生成中…`);const i=l("think-text");i&&(i.innerText=""),(D=l("think-body"))==null||D.classList.remove("open"),(S=l("think-arrow"))==null||S.classList.remove("rotate-90");let d=!1,c="";const u=({thinking:I,content:v})=>{var _,C,J,X;s&&v&&v!==c&&(c=v,s.innerHTML=Ae(v)),I&&i&&(i.innerText=I,v?d||(d=!0,(J=l("think-body"))==null||J.classList.remove("open"),(X=l("think-arrow"))==null||X.classList.remove("rotate-90")):((_=l("think-body"))==null||_.classList.add("open"),(C=l("think-arrow"))==null||C.classList.add("rotate-90")))},x=new AbortController;jt=x;const h=-new Date().getTimezoneOffset(),y=l("ev-insight-stop-btn"),T=l("ev-insight-reset-btn");y==null||y.classList.remove("hidden"),T==null||T.classList.add("hidden");try{const I=await On({url:`/api/v1/evening/insight/stream?date=${encodeURIComponent(t)}&days=${k.insightRange}&tz_offset=${h}`,signal:x.signal,onUpdate:u,onDone:({thinking:v,content:_,hasError:C})=>{C?r&&(r.innerText=`${ve(t)} · ${ye(k.insightRange)} · 生成失败`):_||v?r&&(r.innerText=`${ve(t)} · ${ye(k.insightRange)} · 生成于 ${Ns(new Date)}`):s&&(s.innerHTML='<p class="text-neutral-400 text-xs">未能获取到分析内容，请检查大模型配置。</p>')},onError:(v,{thinking:_,content:C})=>{if(C||_)u({thinking:_,content:C+`

> **注意**: 网络连接中断`});else if(v instanceof TypeError)s&&(s.innerHTML='<p class="text-rose-500 text-xs font-mono">无法连接本地服务，请确认 HealthTrack 正在运行。</p>');else if(s){const J=v instanceof Error?v.message:String(v);s.innerHTML='<p class="text-rose-500 text-xs font-mono">生成失败：'+E(J)+"</p>"}}});I.aborted&&(I.content||I.thinking?(u({thinking:I.thinking,content:I.content+`

> **已手动停止生成**`}),r&&(r.innerText=`${ve(t)} · ${ye(k.insightRange)} · 已停止`)):(a==null||a.classList.add("hidden"),n==null||n.classList.remove("hidden")))}finally{jt===x&&(jt=null),s==null||s.classList.remove("typing-cursor"),k.insightBusy=!1,y==null||y.classList.add("hidden"),T==null||T.classList.remove("hidden"),e&&(e.className=o,e.innerHTML='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg><span>生成小结深度洞察</span>')}}async function il(){var n,a,s,o;if(!await tt("清除这一天的小结洞察？清除后可重新生成。",{title:"清除洞察",confirmText:"清除"}))return;const e=k.date||Wt();try{await M.deleteEveningInsight(e),Be(),(n=l("insight-panel"))==null||n.classList.add("hidden"),(a=l("insight-empty"))==null||a.classList.remove("hidden");const r=l("insight-body");r&&(r.innerHTML="");const i=l("think-text");i&&(i.innerText=""),(s=l("think-body"))==null||s.classList.remove("open"),(o=l("think-arrow"))==null||o.classList.remove("rotate-90"),q("已清除该日小结洞察")}catch(r){const i=r instanceof Error?r.message:String(r);q("清除失败："+i)}}function ll(){const t=l("think-body"),e=l("think-arrow");if(!t)return;const n=!t.classList.contains("open");t.classList.toggle("open",n),e&&e.classList.toggle("rotate-90",n)}function je(t){et.set({currentTab:t}),["log","dash","trend","trend-detail","insight","history","compare","evening"].forEach(s=>{const o=document.getElementById(`view-${s}`);o&&(s===t?o.classList.remove("hidden"):o.classList.add("hidden"))});const n=document.getElementById("save-bar");n&&n.classList.toggle("hidden",t!=="log");const a=document.getElementById("app-frame");a&&t!=="trend-detail"&&t!=="trend"&&a.classList.remove("frame-wide"),t==="dash"?Vr():t==="trend"?$r():t==="trend-detail"?Or():t==="insight"?hi():t==="compare"?Qr():t==="evening"&&Oi()}so(je);function ut(t){const e=document.getElementById(t);return!!(e&&!e.classList.contains("hidden"))}function dl(){var e;if(ut("ht-date-picker-modal"))return ke(),!0;if(ut("ht-time-picker-modal"))return Te(),!0;if(ut("ev-photo-viewer"))return Ke(),!0;if(ut("app-confirm-modal"))return(e=document.getElementById("app-confirm-cancel"))==null||e.click(),!0;if(ut("settings-modal"))return Xe(),!0;if(ut("data-sheet"))return $t(),!0;if(ut("export-modal"))return wn(),!0;if(ut("import-modal"))return Sn(),!0;if(ut("memo-import-modal"))return nn(),!0;if(ut("import-batches-modal"))return $e(),!0;const t=et.state.currentTab||"log";return t==="compare"?(Ts(),!0):t==="history"?(je("insight"),!0):t==="trend"||t==="trend-detail"?(je("dash"),!0):!1}window.handleNativeBack=dl;document.addEventListener("DOMContentLoaded",()=>{const t=document.getElementById("app-frame"),e=document.getElementById("main-content");Rs(),er(t),nr(t,n=>je(n)),Os(document.body),Qo(document.body),Zo(document.body),io(e),Ur(e),bi(e),Pi(e),dr(document.body),xr(document.body),je("log")});
