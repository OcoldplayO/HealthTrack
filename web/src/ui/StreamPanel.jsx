import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { streamChatSSE } from '../services/sse.js';
import { renderMarkdown } from '../utils/format.js';

/**
 * 思维链折叠卡：流式输出思考阶段自动展开，正文开始输出时自动收起一次（不覆盖用户手动切换）
 * @param {{ thinking: string, streaming?: boolean, hasContent?: boolean, className?: string }} props
 */
export function ThinkingBlock({ thinking, streaming = false, hasContent = false, className = 'mb-3.5' }) {
  /** @type {{ current: HTMLDetailsElement | null }} */
  const detailsRef = useRef(null);
  const autoCollapsedRef = useRef(false);
  const autoOpenedRef = useRef(false);
  const trimmed = (thinking || '').trim();

  useEffect(() => {
    const el = detailsRef.current;
    if (!el) return;
    if (streaming) {
      if (!hasContent && !autoOpenedRef.current) {
        el.open = true;
        autoOpenedRef.current = true;
      }
      if (hasContent && !autoCollapsedRef.current) {
        el.open = false;
        autoCollapsedRef.current = true;
      }
    } else {
      autoCollapsedRef.current = false;
      autoOpenedRef.current = false;
    }
  }, [streaming, hasContent]);

  if (!trimmed) return null;

  return (
    <details
      ref={detailsRef}
      class={`${className} bg-[#F4F7FA] border border-[#DCE4EE] rounded-lg p-3 text-xs text-[#4B5B70]`}
    >
      <summary class="cursor-pointer font-mono font-medium text-[#2F639D] select-none hover:text-[#162032] transition-colors">
        思维链推导 ({trimmed.length} 字)
      </summary>
      <div class="mt-2 whitespace-pre-wrap font-mono leading-relaxed border-t border-[#DCE4EE] pt-2 text-[#4B5B70] text-[11px]">
        {trimmed}
      </div>
    </details>
  );
}

/**
 * AI 流式输出与存档通用展示卡片
 * @param {{
 *   title: string,
 *   status: any,
 *   thinking?: string,
 *   content?: string,
 *   streaming?: boolean,
 *   errorText?: string,
 *   emptyText: string,
 *   minHeightClass?: string,
 *   contentId?: string,
 *   statusId?: string,
 * }} props
 */
export function StreamPanel({
  title,
  status,
  thinking = '',
  content = '',
  streaming = false,
  errorText = '',
  emptyText,
  minHeightClass = 'min-h-[280px]',
  contentId,
  statusId,
}) {
  const trimmedContent = (content || '').trim();
  const renderedHtml = useMemo(
    () => (trimmedContent ? renderMarkdown(content) : ''),
    [content, trimmedContent]
  );

  return (
    <div class={`ht-card space-y-3 ${minHeightClass}`}>
      <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EDF2F7] font-mono text-[10px]">
        <span class="text-[#162032] font-semibold flex items-center gap-1.5 shrink-0">
          <span class={`w-1.5 h-1.5 rounded-full bg-[#2F639D] ${streaming ? 'animate-pulse' : ''}`} />
          <span>{title}</span>
        </span>
        <span id={statusId} class="text-[#8494A7] text-right truncate">
          {status}
        </span>
      </div>

      <div id={contentId}>
        <ThinkingBlock thinking={thinking} streaming={streaming} hasContent={Boolean(trimmedContent)} />

        {errorText ? (
          <p class="text-[#B43446] text-xs leading-relaxed">{errorText}</p>
        ) : trimmedContent ? (
          <div
            class={`text-xs text-[#162032] leading-relaxed markdown-body ${streaming ? 'typing-cursor' : ''}`}
            dangerouslySetInnerHTML={{ __html: renderedHtml }}
          />
        ) : streaming ? (
          <div class="text-xs text-[#8494A7] font-mono typing-cursor">等待模型输出…</div>
        ) : (
          <p class="text-xs text-[#4B5B70] leading-relaxed">{emptyText}</p>
        )}
      </div>
    </div>
  );
}

/**
 * @typedef {{
 *   url: string,
 *   runningStatus: string,
 *   emptyErrorText?: string,
 *   serviceLabel?: string,
 *   onComplete?: (result: { thinking: string, content: string }) => void,
 * }} StartStreamOptions
 */

/**
 * SSE 对话流式状态管理 Hook（支持取消、局部容错与归档回填）
 */
export function useChatStream() {
  const [streaming, setStreaming] = useState(false);
  const [thinking, setThinking] = useState('');
  const [content, setContent] = useState('');
  const [errorText, setErrorText] = useState('');
  const [statusText, setStatusText] = useState('');
  /** @type {{ current: AbortController | null }} */
  const abortRef = useRef(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const reset = useCallback((status = '') => {
    setThinking('');
    setContent('');
    setErrorText('');
    setStatusText(status);
  }, []);

  /**
   * 回填已存档内容
   * @param {{ content?: string, thinking?: string, status?: string }} data
   */
  const setArchive = useCallback(({ content: c = '', thinking: t = '', status = '' }) => {
    setErrorText('');
    setThinking(t);
    setContent(c);
    setStatusText(status);
  }, []);

  /**
   * 发起 SSE 流式生成
   * @param {StartStreamOptions} opts
   */
  const start = useCallback(async ({
    url,
    runningStatus,
    emptyErrorText = '未能获取到分析内容，请检查后端大模型连接。',
    serviceLabel = 'AI 服务',
    onComplete,
  }) => {
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setStreaming(true);
    setErrorText('');
    setThinking('');
    setContent('');
    setStatusText(runningStatus);

    try {
      const finalState = await streamChatSSE({
        url,
        signal: controller.signal,
        onUpdate: ({ thinking: t, content: c }) => {
          setThinking(t);
          setContent(c);
        },
        onDone: ({ thinking: t, content: c, hasError }) => {
          if (hasError) {
            setThinking(t);
            setContent(c);
            setStatusText('分析失败');
          } else if (c || t) {
            setThinking(t);
            setContent(c);
            onComplete?.({ thinking: t, content: c });
          } else {
            setErrorText(emptyErrorText);
            setStatusText('暂无分析内容');
          }
        },
        onError: (err, { thinking: t, content: c }) => {
          if (c || t) {
            setThinking(t);
            setContent(`${c}\n\n> **注意**: 网络连接已完成或阶段传输结束`);
            setStatusText('分析完成(部分)');
          } else if (err instanceof TypeError) {
            setErrorText(`无法连接本地服务（${location.host}）。请确认 HealthTrack 程序正在运行，然后重试。`);
            setStatusText('本地服务未连接');
          } else {
            const msg = err instanceof Error ? err.message : String(err);
            setErrorText(`连接 ${serviceLabel}失败: ${msg}`);
            setStatusText('生成异常');
          }
        },
      });

      if (finalState.aborted) {
        if (finalState.content || finalState.thinking) {
          setThinking(finalState.thinking);
          setContent(`${finalState.content}\n\n> **已手动停止生成**`);
          setStatusText('已手动停止');
        } else {
          setThinking('');
          setContent('');
          setErrorText('');
          setStatusText('已取消生成');
        }
      }
      return finalState;
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setStreaming(false);
    }
  }, []);

  return {
    streaming,
    thinking,
    content,
    errorText,
    statusText,
    start,
    stop,
    reset,
    setArchive,
  };
}
