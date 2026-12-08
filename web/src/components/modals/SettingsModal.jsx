import { useEffect, useState } from 'preact/hooks';
import { api } from '../../services/api.js';
import { Modal } from '../../ui/Modal.jsx';
import { Icon } from '../../ui/Icon.jsx';
import { showToast } from '../Toast.js';

/**
 * AI 服务与熬夜阈值设置弹窗
 * @param {{ open: boolean, onClose: () => void }} props
 */
export function SettingsModal({ open, onClose }) {
  const [baseUrl, setBaseUrl] = useState('');
  const [model, setModel] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [keyStatus, setKeyStatus] = useState('正在读取配置…');
  const [sleepGreen, setSleepGreen] = useState('23:30');
  const [sleepYellow, setSleepYellow] = useState('01:00');
  /** @type {[{ ok: boolean, pending?: boolean, text: string } | null, any]} */
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setApiKey('');
    setShowKey(false);
    setFeedback(null);
    setKeyStatus('正在读取配置…');

    (async () => {
      try {
        const res = await api.getConfig();
        if (cancelled) return;
        const cfg = res && res.data ? res.data : res || {};
        setBaseUrl(cfg.base_url || '');
        setModel(cfg.model || '');
        setKeyStatus(
          cfg.api_key_configured
            ? `当前 Key: ${cfg.api_key_masked}（留空可保留）`
            : '尚未配置 API Key'
        );
        setSleepGreen(cfg.sleep_green_before || '23:30');
        setSleepYellow(cfg.sleep_yellow_before || '01:00');
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        showToast(`读取设置失败: ${msg}`, false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open]);

  const buildPayload = () => {
    /** @type {Record<string, string>} */
    const payload = {
      base_url: baseUrl.trim(),
      model: model.trim(),
    };
    if (apiKey.trim()) payload.api_key = apiKey.trim();
    return payload;
  };

  const handleSaveConfig = async () => {
    try {
      await api.saveConfig(buildPayload());
      showToast('AI 配置已更新');
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      showToast(`保存失败: ${msg}`, false);
    }
  };

  const handleTestConfig = async () => {
    setFeedback({ ok: true, pending: true, text: '正在测试连接中…' });
    try {
      await api.testAIConfig(buildPayload());
      setFeedback({ ok: true, text: '测试连接成功' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setFeedback({ ok: false, text: `测试连接失败: ${msg}` });
    }
  };

  const handleSaveSleep = async () => {
    const green = sleepGreen || '23:30';
    const yellow = sleepYellow || '01:00';
    try {
      await api.saveSleepThresholds({ green_before: green, yellow_before: yellow });
      window.dispatchEvent(new CustomEvent('sleep-thresholds-updated', { detail: { green, yellow } }));
      showToast('熬夜阈值已保存并立即生效');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      showToast(`保存阈值失败: ${msg}`, false);
    }
  };

  const feedbackClass = !feedback
    ? 'hidden'
    : feedback.pending
      ? 'text-xs font-mono rounded-lg px-3 py-2 bg-[#EEF3F8] text-[#4B5B70] border border-[#DCE4EE]'
      : feedback.ok
        ? 'text-xs font-mono rounded-lg px-3 py-2 bg-[#EEF7F2] text-[#236B43] border border-[#CBE5D6]'
        : 'text-xs font-mono rounded-lg px-3 py-2 bg-[#FDF2F3] text-[#B43446] border border-[#F0CCD1]';

  return (
    <Modal
      id="settings-modal"
      open={open}
      onClose={onClose}
      zClass="z-[60]"
      maxWidthClass="max-w-sm"
      labelledBy="settings-title"
    >
      <div class="flex items-center justify-between px-5 py-4 border-b border-[#EDF2F7]">
        <div>
          <h2 id="settings-title" class="font-bold text-[#162032] text-sm">AI 服务设置</h2>
          <p class="text-[11px] font-mono text-[#8494A7] mt-0.5">配置仅保存在本机私有目录</p>
        </div>
        <button
          type="button"
          id="btn-close-settings"
          aria-label="关闭设置"
          onClick={onClose}
          class="w-8 h-8 rounded-lg hover:bg-[#EEF3F8] text-[#4B5B70] transition-colors flex items-center justify-center"
        >
          <Icon name="x" size={14} />
        </button>
      </div>

      <div class="p-5 space-y-3.5">
        <div>
          <label for="setting-base-url" class="block text-xs font-mono font-medium text-[#4B5B70] mb-1">
            API Base URL
          </label>
          <input
            id="setting-base-url"
            type="url"
            value={baseUrl}
            onInput={(e) => setBaseUrl(e.currentTarget.value)}
            placeholder="https://api.deepseek.com/v1"
            class="w-full border border-[#DCE4EE] rounded-lg px-3 py-2 text-xs font-mono text-[#162032] outline-none focus:border-[#2F639D] transition-colors"
          />
        </div>

        <div>
          <label for="setting-model" class="block text-xs font-mono font-medium text-[#4B5B70] mb-1">
            模型名称
          </label>
          <input
            id="setting-model"
            type="text"
            value={model}
            onInput={(e) => setModel(e.currentTarget.value)}
            placeholder="deepseek-chat"
            class="w-full border border-[#DCE4EE] rounded-lg px-3 py-2 text-xs font-mono text-[#162032] outline-none focus:border-[#2F639D] transition-colors"
          />
        </div>

        <div>
          <div class="flex justify-between items-center mb-1">
            <label for="setting-api-key" class="block text-xs font-mono font-medium text-[#4B5B70]">
              API Key
            </label>
            <button
              type="button"
              id="toggle-api-key"
              onClick={() => setShowKey((v) => !v)}
              class="text-xs font-mono text-[#2F639D] hover:text-[#244F80]"
            >
              {showKey ? '隐藏' : '显示'}
            </button>
          </div>
          {showKey ? (
            <input
              id="setting-api-key"
              type="text"
              autocomplete="off"
              value={apiKey}
              onInput={(e) => setApiKey(e.currentTarget.value)}
              placeholder="留空则保留当前 API Key"
              class="w-full border border-[#DCE4EE] rounded-lg px-3 py-2 text-xs font-mono text-[#162032] outline-none focus:border-[#2F639D] transition-colors"
            />
          ) : (
            <input
              id="setting-api-key"
              type="password"
              autocomplete="off"
              value={apiKey}
              onInput={(e) => setApiKey(e.currentTarget.value)}
              placeholder="留空则保留当前 API Key"
              class="w-full border border-[#DCE4EE] rounded-lg px-3 py-2 text-xs font-mono text-[#162032] outline-none focus:border-[#2F639D] transition-colors"
            />
          )}
          <p id="api-key-status" class="text-[10px] font-mono text-[#8494A7] mt-1">
            {keyStatus}
          </p>
        </div>

        <div class="pt-2 border-t border-[#EDF2F7]">
          <div class="flex items-center justify-between mb-1.5">
            <label class="block text-xs font-mono font-medium text-[#162032]">熬夜判定阈值</label>
            <span class="text-[10px] font-mono text-[#8494A7]">午夜 0 点填 00:00</span>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label for="setting-sleep-green" class="block text-[10px] font-mono text-[#4B5B70] mb-1">
                不熬夜截止线
              </label>
              <input
                id="setting-sleep-green"
                type="time"
                value={sleepGreen}
                onInput={(e) => setSleepGreen(e.currentTarget.value)}
                onChange={(e) => setSleepGreen(e.currentTarget.value)}
                class="w-full border border-[#DCE4EE] rounded-lg px-2.5 py-1.5 text-xs font-mono text-[#162032] outline-none focus:border-[#2F639D] transition-colors"
              />
            </div>
            <div>
              <label for="setting-sleep-yellow" class="block text-[10px] font-mono text-[#4B5B70] mb-1">
                轻度熬夜截止线
              </label>
              <input
                id="setting-sleep-yellow"
                type="time"
                value={sleepYellow}
                onInput={(e) => setSleepYellow(e.currentTarget.value)}
                onChange={(e) => setSleepYellow(e.currentTarget.value)}
                class="w-full border border-[#DCE4EE] rounded-lg px-2.5 py-1.5 text-xs font-mono text-[#162032] outline-none focus:border-[#2F639D] transition-colors"
              />
            </div>
          </div>
          <button
            id="save-sleep-btn"
            type="button"
            onClick={handleSaveSleep}
            class="mt-2.5 w-full py-2 rounded-lg bg-[#EEF3F8] border border-[#DCE4EE] text-[#2F639D] hover:bg-[#EBF2FC] hover:border-[#BBD1EA] font-mono font-semibold text-xs transition-colors"
          >
            保存熬夜阈值
          </button>
        </div>

        <p id="settings-feedback" class={feedbackClass}>
          {feedback ? feedback.text : ''}
        </p>

        <div class="grid grid-cols-2 gap-2.5 pt-1">
          <button
            id="test-config-btn"
            type="button"
            onClick={handleTestConfig}
            class="py-2 rounded-lg border border-[#DCE4EE] text-[#4B5B70] hover:border-[#2F639D]/50 hover:text-[#2F639D] font-mono font-medium text-xs transition-colors"
          >
            测试连接
          </button>
          <button
            id="save-config-btn"
            type="button"
            onClick={handleSaveConfig}
            class="py-2 rounded-lg bg-[#2F639D] text-white hover:bg-[#244F80] font-mono font-semibold text-xs transition-colors"
          >
            保存配置
          </button>
        </div>
      </div>
    </Modal>
  );
}
