# HealthTrack 工程实施与全栈开发规范

本文件是 HealthTrack 项目代码开发、界面重构与发版维护的强制性指引，所有 Agent 与工程师必须严格遵守。

## 1. 前端工程化与 Preact 源码红线
* **开发源码目录与构建产物**：所有前端页面、组件、样式改动必须在 `web/src/` 中完成；严禁直接手改 `web/static/` 目录下的任何 JS/CSS/HTML 构建文件。
* **编译闭环**：修改前端代码后，在编译 Go 服务端或执行 Android 打包前，必须在项目根目录执行 `npm run typecheck && npm test && npm run build`（以及 `go test -count=1 ./...`）。
* **Vite 相对路径**：`vite.config.js` 必须维持 `base: './'`，确保在 Android WebView 离线环境与单二进制内嵌中正常加载，防止白屏。
* **Preact 11 架构与共享原语**：所有视图与全局弹窗均基于 Preact 11 JSX（esbuild automatic transform），禁止新增 `?raw` HTML 模板片段；公共组件统一复用 `web/src/ui/`（`Icon`、`Card`、`Segmented`、`Modal`、`DateTimePickers`、`ChartCanvas`、`StreamPanel`）。
* **Preact 11 + `tsc` 类型防坑**：
  * Preact 11 未导出 `JSX.CSSProperties`，内联样式对象直接交由 TS 自动推断，勿手写该类型标注；
  * `<input type>` 为严格判别联合类型，禁止动态写 `type={cond ? 'text' : 'password'}`，应拆分为条件渲染分支。
* **最小全局边界**：严禁在 HTML 或模板字符串中使用内联 `onclick` / `onchange` / `oninput`，严禁向 `window.*` 挂载非原生桥接函数；跨视图导航走 ESM 与 [router.js](web/src/services/router.js)，全局仅保留 Android 原生桥接所需的 4 个回调（`onStepPermissionResult`、`onNativeStepsUpdated`、`onExportResult` 收敛于 [bridge.js](web/src/services/bridge.js)，以及 [main.js](web/src/main.js) 的 `handleNativeBack`）。

## 2. 极简淡蓝冷灰设计系统（Cool Slate-Blue）
* **核心色板与克制用色**：严禁使用高饱和度刺眼原色、厚重投影或深色渐变底。全站统一采用淡蓝冷灰体系：
  * 主交互色 `#2F639D`（hover `#244F80`，柔雾底 `#EBF2FC`，聚焦/高亮边 `#C8DBF0`）；
  * 画布底 `#F4F7FA`，次级表面 `#EEF3F8`，单线边框 `#DCE4EE`；
  * 文字三级 `#162032`（主）/ `#4B5B70`（次）/ `#8494A7`（辅）；
  * 语义色保持低饱和：绿 `#236B43`/`#EEF7F2`、琥珀 `#9A5B0C`/`#FDF6EB`、红 `#B43446`/`#FDF2F3`。
* **单线容器**：卡片统一使用 `.ht-card`（`rounded-xl border border-[#DCE4EE] bg-white`），禁止夸张大圆角（`rounded-3xl`）。
* **零 Emoji 铁律**：严禁在 UI 界面中使用彩色 Emoji 图标，统一采用 1.5px 极细线性矢量 SVG（集中维护于 `web/src/ui/Icon.jsx`）。
* **等宽排版体系**：所有数值测量、差值、时间点、百分比与单位标签，强制绑定 `JetBrains Mono`（`.font-mono` + `.tabular-nums`）。
* **交互原子规范**：
  * 分段切换器使用 `.ht-seg-btn` / `Segmented`；
  * 连续滑动条使用 `.ht-range`（2px 细轨道 + 14px 紧凑滑块）；
  * 破坏性确认一律调用 `appConfirm()`（`#app-confirm-modal`），严禁使用原生 `confirm()` 或 `alert()`；
  * 按钮文案一律使用清晰的纯中文动宾搭配（如「保存今日记录」、「生成阶段深度洞察」）。

## 3. Android WebView 移动端防踩坑约束
* **图片与媒体显式尺寸**：严禁使用非标准 Tailwind 宽度（如 `w-13`）；列表缩略图必须显式约束固定像素与填充模式（如 `width: 40px; height: 40px; min-width: 40px; min-height: 40px; object-fit: cover`），防止破坏卡片高度与滑动条。
* **左滑操作层防边缘渗色**：卡片底层左滑操作按钮（如 `.evo-swipe-action`）必须相对前景内缩 `1px`（`inset: 1px`、略小圆角）且默认 `opacity: 0; pointer-events: none`，仅在 `.dragging` / `.open` 时显式可见，避免 WebView 抗锯齿渗出红边。
* **受控数字输入框手感**：移动端 `<input type="number">` 在 `onInput` 中严禁把空串强转为 `0`（会导致删空重输 `10` 拼成 `010`），应保留原始输入串，仅在 `onBlur` 与提交序列化时规范化兜底。
* **原生日期输入宽度**：`<input type="date">` 宽度不得小于 `138px`（`w-[138px]`），防止 Android 内置日历图标遮挡日期最后一位。
* **窄屏卡片净宽预算（`360px` 视口 → `296px` 净宽）**：扣除 `#main-content`（`p-4`）与 `.ht-card`（`px-4`）后卡片内部净宽仅约 `296px`。双组复合控件（如双月步进选择器）严禁单行硬挤，优先采用上下双行对称布局或允许折行，避免按钮与文案重叠或顶出右边界。
* **多列数据表防溢出红线**：`.ht-card` 内的多列 `<table>` 必须使用 `w-full table-fixed` 配合 `<colgroup>` 显式分配列宽百分比，外层包裹 `overflow-x-auto` 兜底；严禁在长副文案/明细单元格上添加 `whitespace-nowrap`，表头优先采用紧凑格式（如 `YYYY-MM`），且标题与元信息栏须配 `gap-2` + `shrink-0` / `truncate`，确保末列与数值不越界、首列不被过度挤压。
* **缓存失效策略**：Go 服务端 HTML 响应必须带有 `Cache-Control: no-cache, must-revalidate`。

## 4. Go 后端、SQLite 迁移与数据契约红线
* **显式单位与单一事实来源（禁止运行期猜测）**：涉及计量单位演进（如冷水澡分钟→秒）时，严禁在前后端多个消费端复制类似 `<= 10 -> * 60` 的启发式猜测；必须引入显式单位标记（如 `duration_unit: "s"`），并在 `db.go` 启动迁移中完成**一次性幂等历史归一化**，实时写入接口一律按显式单位处理、绝不暗箱改写用户输入。
* **数据库平滑迁移与单连接池防死锁**：
  * 仅允许 `ALTER TABLE ... ADD COLUMN` 与事务内幂等数据归一化，严禁 `DROP TABLE` / `TRUNCATE`（即使下线旧功能如导入批次历史，也必须保留原表结构兼容存量库）；
  * SQLite 连接池配置为 `MaxOpenConns(1)`：凡需先 `Query` 再 `db.Begin()` 开启写事务的迁移逻辑，**必须在 `Begin()` 前读完结果集并显式调用 `rows.Close()`**，否则必现单连接池死锁。
* **后端去重与安全边界**：`health_records` 的列定义、读写 SQL 与泛型扩展编解码统一收敛于 `internal/repository/record_repo.go`；SSE 流式接口统一复用 `internal/handler/ai_handler.go` 的 `beginSSE` / `sseFailFlush` / `proxyChat`，且必须保持 `setupSSE` 的本机回环 Origin 白名单校验与请求体 `MaxBytesReader` 限制。

## 5. 无线打包与覆盖安装红线
* **覆盖安装保数据**：手机端一律使用 `adb install -r` 覆盖安装（严禁卸载重装或清空应用数据），并保持签名密钥一致，保护用户手工录入的真实历史数据。
* **本地打包核对设备地址**：执行 `scripts/build-android.ps1` 前须确认前端已重新构建且 Go 测试通过，并先通过 `adb devices -l` 核对当前在线的无线 ADB 地址，显式传入 `-DeviceAddress <ip:port>`（勿盲信脚本默认 IP）。
