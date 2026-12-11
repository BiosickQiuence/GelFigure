# Changelog

## Unreleased

## [2.0.3] - 2026-12-11

### 中文

- 修复手动设置泳道名角度后，实验室默认版式和导出的版式模板在读取时被拒绝的问题。已保存的模板可直接沿用。
- 向外扩框接近原图视口边缘时，自动调整视野以显示整个裁切框。

### English

- Fix lab defaults and exported appearance templates being rejected on load after setting a manual lane-name angle. Existing templates can be reused.
- Reframe the raw image view when outward crop expansion approaches the viewport edge, keeping the entire crop box visible.

## [2.0.2] - 2026-12-03

### 中文

- **AI 裁切与透视校正后支持手动向外扩框**：在「原图（调泳道 / 裁切）」视图自动以半透明遮罩与原图边界虚线展示裁切框外的校正原图（「全图」可查看完整原图）；直接向外拖动红框任意边/角或 `Shift` 拖框即可从原始解码像素（`App.rawSrc`）直接重采样扩展透视区域，不产生二次光栅插值累积。
- **完整保留坐标、标注与几何兼容性**：外扩时按精确偏移同步更新泳道线、泳道名、AI 固定 Marker 条带坐标（含未定位 `null` 项）、目标箭头、区域框、括号与自由文本框，单步可撤销/重做；兼容斜拍梯形单侧越界扩展（`allowOutside`，并在处理日志中明示）、RGB 彩图、翻转/90° 转向（D4）、微调旋转以及 `.gelfig` 项目保存与重开；外扩拖拽越过原边缘时不再被泳道磁吸拉回。
- **待核对清单与四点透视同步支持外扩**：右侧待核对清单「扩大裁切」按钮与「四点透视校正」角点拖动在 AI 裁切后同样可向外扩展到原始整图范围，并新增三引擎（Chromium / Firefox / WebKit）回归测试。

### English

- **Outward Manual Crop Expansion After AI Cropping / Perspective**: the `Raw image (lanes / crop)` view now displays surrounding rectified pixels from the original image outside the red crop box (with subtle source-frame boundary and full-image `Full` zoom). Dragging any crop handle/edge (or `Shift`-dragging the frame) outward resamples directly from untouched decoded source pixels (`App.rawSrc`) without raster-on-raster accumulation.
- **Full Annotation Preservation & Geometry Compatibility**: shifts lanes, lane names, fixed AI marker coordinates (preserving `null` unassigned entries), arrows, boxes, brackets, and free notes accurately with single-step undo/redo; supports tilted trapezoids expanding past one source edge (`allowOutside`, disclosed in processing logs), RGB colour gels, D4 orientations, fine deskew rotation, and `.gelfig` project save/reopen; disables lane-gap snap when dragging past frame edges outward.
- **Review Checklist & Four-Point Perspective Support**: Review Checklist “Expand crop” and manual four-point perspective corner dragging can now expand outward beyond the prior AI crop, backed by new three-engine regression coverage.

## [2.0.1] - 2026-11-24

### 中文

- **多套 API 密钥配置管理**：在「设置中心 → AI 接口与隐私」新增已保存配置列表，支持自定义配置名称（留空自动按服务商与模型命名并去重）、`+ 新建配置`、`另存为新配置`、一键切换与删除配置；自动迁移 v2.0.0 原有单配置。
- **按配置隔离的密钥安全与多域名隐私同意**：配置元数据与本地记住密钥分离存储，未勾选记住的配置密钥仅留在当前页面内存中；列表仅显示脱敏掩码，切换配置自动隐藏明文并取消进行中的旧请求；「数据与缓存」页新增「清除全部本地密钥」；隐私同意改为按目标域名记录，在已同意的多家服务商之间切换时无需重复确认。
- **快捷切换与向导协同**：保存 ≥ 2 个配置时，欢迎页与「AI 助手」弹窗自动提供快捷切换下拉框；4 步 API 配置向导新增可选配置名称与“保存为新的 API 配置（保留现有配置）”选项，避免切换服务商时覆盖旧配置。

### English

- **Multiple Saved API Key Profiles**: added a Saved API Profiles manager in `Settings Center → AI API & Privacy` supporting custom names (auto-named and deduplicated when left blank), `+ New profile`, `Save as new`, one-click switching, and deletion, with seamless migration of existing v2.0.0 settings.
- **Per-Profile Key Isolation & Multi-Host Privacy Consent**: separates non-secret profile metadata from opt-in remembered keys in browser storage; unremembered keys remain in page memory only; masks keys in the profile list, hides plaintext input and cancels stale in-flight requests on profile switch; adds `Clear all local keys` in `Data & Cache`; tracks privacy consent per destination host so switching between already-consented providers keeps consent while unconsented hosts still require explicit approval.
- **Quick Switchers & Wizard Integration**: adds quick profile selectors to the Welcome Page and AI Assistant Hub when 2+ profiles exist, and updates the 4-step API Wizard with optional profile naming and a `Save as a new API profile` option to preserve existing configurations.

## [2.0.0] - 2026-11-21

### 中文

- **v2.0.0 里程碑正式发布**：完整集成 `v1.2.0`–`v1.6.0` 的全部重大升级与架构重塑，包括方案 C 牛津蓝工作台与 L1 品牌标志、全屏欢迎页与 4 步 API 配置向导、拖图即开始 AI 与三步进度浮层、右侧常驻待核对清单与 IndexedDB 结果缓存、成图为主视图与左侧四步手风琴、手机精简版、样本表与历史泳道名补全、一键复制图注与多图批量队列、默认关闭的未拉伸线性相对灰度定量及网页版离线 PWA。
- **稳定性与并发竞态加固**：修复连续切换曝光、图像方向、放大缩放及 Marker 校准自动切回原图时的时序问题；增强异步 AI 自动流程的取消/错误处理、请求缓存隔离（包含接口基址）及直方图缓存键准确性。
- **构建、部署与三引擎全量验收**：补全 GitHub Pages 与 Release ZIP 打包所需的 `i18n`、`icons`、`manifest.webmanifest` 与 `sw.js` 资产，使基于 v1.4/v1.2 新交互的自动化测试全部对齐，并通过 Chromium、Firefox 与 WebKit 三引擎全量回归及离线单文件验证。

### English

- **v2.0.0 Milestone Release**: consolidates all major `v1.2.0`–`v1.6.0` upgrades into a unified architecture—Scheme C Oxford Blue workspace and L1 brand mark, full-screen Welcome Page & 4-step API Wizard, drop-to-start AI Auto-Flow with progress overlay, persistent Review Checklist with IndexedDB result caching, Figure-First stage with 4-step accordion & Mobile Lite, Sample Table / lane-name autocomplete / one-click Copy Legend / multi-gel Batch queue, opt-in unclipped linear grayscale densitometry with saturation blocking, and installable Web PWA.
- **Reliability & Race-Condition Hardening**: fixed timing and stage-view synchronization during Marker calibration, histogram cache keys across image orientation/exposure switches, AI cache keys across endpoints, and concurrent auto-flow guards.
- **Packaging, CI & Three-Engine Verification**: included `i18n`, `icons`, `manifest.webmanifest`, and `sw.js` in GitHub Pages and Release archive workflows, aligned regression suites with the current workspace UX, and passed full Chromium, Firefox, WebKit, and offline single-file HTML verification.

## [1.6.0] - 2026-11-20

### 中文

- 基础相对灰度定量（高级面板，默认关闭）：直接读取未拉伸的线性灰度像素（`App.rot`），按泳道与可调纵向窗口计算积分强度；提供 `滚球法 (Rolling ball)` / `泳道边缘背景` / `无` 三种背景扣除与参考泳道归一化；**过曝/饱和条带自动标红并严格禁止定量及选作参考泳道**；支持导出 UTF-8 CSV，并在开启时完整记录算法、参数与免责说明至处理日志（`processing-log.json`）及图注草稿。
- 同步更新中英文 README 定量说明为「提供基础相对灰度定量（默认关闭，需自行验证线性范围，过曝条带禁止定量）」。
- 网页版 PWA（仅限 GitHub Pages / HTTPS 网页部署）：新增 `manifest.webmanifest`、`icons/icon-l1.svg`（L1 标志）与版本化 `sw.js`（仅缓存同源静态 GET 资源，绝不拦截外部 AI 接口请求）；离线单文件 `dist/GelFigure.html` 自动剥离 manifest 且不注册 Service Worker，保持完全零依赖双击运行。

### English

- Basic Grayscale Densitometry (Advanced drawer, disabled by default): integrates unclipped linear grayscale pixels (`App.rot`, pre-contrast/pre-gamma) across visible lanes and configurable vertical ROI; supports `Rolling ball` / `Lane edge` / `None` background subtraction and relative normalization against a chosen reference lane; **overexposed/saturated lanes are flagged red and strictly blocked from quantification and reference selection**; exports UTF-8 CSV and records algorithm, parameters, and disclaimer in `processing-log.json` and figure legend drafts.
- Updated English and Chinese README quantification notices to reflect opt-in basic relative densitometry with independent linear-range verification.
- Web / GitHub Pages PWA: added `manifest.webmanifest`, L1 `icons/icon-l1.svg`, and versioned `sw.js` (same-origin GET caching only; external HTTPS AI endpoints are never intercepted); single-file `dist/GelFigure.html` strips the manifest link and never registers a Service Worker.

## [1.5.0] - 2026-11-20

### 中文

- 样本表导入与列映射：新增「粘贴样本表」弹窗，内置零依赖 RFC-4180 CSV / Excel TSV 解析器，支持自由映射列为泳道名、分组横线、条件行（+/-）或忽略，实时预览并一键填充。
- 历史泳道名自动补全：基于本地历史项目与使用频次，在步骤 ③ 泳道名输入与成图编辑框实时联想补全（标记“上次项目 / 历史 N 次”，支持上下方向键与回车确认）。
- 一键复制图注：右侧待核对清单底部新增「复制图注」按钮，支持中/英文切换并自动汇总泳道名、Marker 型号、透视校正、拼接与线性/Gamma 披露。
- 历史项目搜索与日期分组：历史项目弹窗新增实时搜索框（按项目名、文件名与泳道名过滤），并按「今天 / 昨天 / 本周 / 更早」分组展示。
- 批量处理：支持多选多张胶图串行处理，启动前明示 `将调用 AI N×2 次`（亦支持离线本地批量），完成后在画布顶部提供 `1 / N` 核对切换条逐张进入待核对清单微调，最后统一套用当前版式模板打包导出 ZIP。

### English

- Sample Table (Excel TSV / CSV): zero-dependency RFC-4180 CSV & TSV parser with column-role mapping (Lane name, Group, +/- Condition row, Ignore), live preview, and one-click apply.
- Historical Lane Name Autocomplete: suggests previously used lane names from IndexedDB project history and local usage frequency with keyboard navigation (`↑`/`↓`/`Enter`/`Esc`).
- One-Click Copy Figure Legend: added `Copy legend` button in the Review Checklist footer with ZH / EN toggle and clipboard copy.
- Searchable & Date-Grouped Project History: live filtering by project name, filename, or lane names, grouped into `Today / Yesterday / This week / Earlier`.
- Batch Processing: sequential multi-gel queue with explicit `N×2` AI call disclosure (and offline local option), per-gel Review Checklist switcher strip, and unified style-template ZIP export.

## [1.4.0] - 2026-11-20

### 中文

- 成图为主视图与分段切换（W3）：主画布默认以暗底展示全幅成图，顶部提供 `成图 / 原图（调泳道 / 裁切）` 分段控件、缩放与适应按钮及物理尺寸/有效 DPI；进入步骤 ①「校正」或点击原图工具时自动切换至原图，离开后切回成图。
- 左侧四步手风琴面板（W4）：重构为互斥展开的四步流程（① 校正 ② Marker ③ 命名与标注 ④ 版式与导出），折叠步骤实时展示一行摘要；新增内联泳道名快速编辑列表与底部「高级」折叠区（处理日志、审阅包、版式设置与定量扩展槽）。
- 统一 AI 助手（W5）：合并顶栏「AI 助手」入口，整合可搜索的 Marker 型号组合框（常用置顶 ★）与三大 AI 任务（全自动、泳道透视校正、Marker 复核）；将“原代码本地算法”统一改名为“本地识别（离线）”。
- 手机精简版（4.6）：顶部展示待核对摘要条（可点击展开复核抽屉），底部精简为四标签（`成图 / 泳道名 / AI 新图 / 导出`），画布底部提示精细编辑请在电脑端打开，同时保留原有微信/相册长按与系统分享逻辑及“更多”菜单中的高级视图入口。

### English

- Figure-First Main Stage & Switcher (W3): single dark canvas defaulting to Figure view with top `Figure / Raw image (lanes / crop)` segmented switcher, zoom/fit controls, and print mm + effective DPI; auto-switches to Raw when entering Step 1 or raw-image tools and back to Figure afterward.
- Left 4-Step Accordion (W4): mutually exclusive 4-step workflow (`Correct` / `Marker` / `Names & Labels` / `Layout & Export`) with live 1-line collapsed summaries, Step 3 inline lane-name list, and collapsible `Advanced` drawer.
- Unified AI Assistant (W5): consolidated topbar AI Assistant dialog with searchable Marker model combobox (favorites pinned ★) and unified links to Auto-Flow, Lane & Perspective Review, and Marker Review; renamed local comparison label to “Local detection (offline)”.
- Mobile Lite (4.6): top pending-review summary bar + review sheet, bottom 4-tab nav (`Figure / Names / AI New / Export`), touch-friendly lane-name editor, desktop edit hint, while preserving WeChat/Photos/Share handover and More-menu raw/parameter fallbacks.

## [1.3.0] - 2026-11-20

### 中文

- 欢迎页（W2）与离线 AI 示例（A2）：无图时展示全屏欢迎页（拖放区、AI 就绪态、默认 Marker 快捷切换、三条备选入口、带缩略图的最近项目与隐私说明）；点击“体验示例”可完全离线体验预录 AI 全自动（进度 → 清单 → 成图）。
- 4 步 API 配置向导（A1）与首次隐私同意（A3）：分步引导选择服务商、拿 Key、自动清洗粘贴并 16×16 测试连接、确认发送目标与隐私（按域名记录，设置内可随时撤回）。
- 拖图即开始 AI（A4）与三步进度浮层（A5）：已配置且已同意时拖图直接启动 AI 全自动（无默认型号时内联弹出选择），展示每步耗时、发送域名，支持“改用本地处理 / 取消 / 后台运行先看原图”。
- 右侧常驻待核对清单（A6）：集中展示低置信度/空道、贴边泳道、未配对 Marker、型号确认与导出就绪度，画布上以紫色编号（`#8B6CF0`）定位，支持一键处理与“全部确认并导出”。
- AI 可靠性增强（A7–A9）与设置中心（W6）：新增按 `SHA-256 + 型号 + 模型 + 提示词版本` 索引的 IndexedDB 结果缓存、超时/429/网络错误自动重试 1 次、带可点击修复动作的结构化报错卡片，以及 5 标签设置中心。

### English

- Welcome Page (W2) & Offline AI Demo (A2): full-screen empty state with dropzone, AI readiness pill, default Marker chip, 3 action cards, recent project thumbnails, and privacy footer; Try AI Demo runs the full progress → checklist → editor workflow offline with zero API calls.
- 4-Step API Wizard (A1) & Per-Browser Consent (A3): guided provider selection, key walkthrough, sanitized paste + 16×16 connectivity test, and revocable per-host privacy consent.
- Drop-to-Start AI (A4) & Progress Overlay (A5): configured + consented drops launch AI Auto-Flow immediately (with inline Marker picker if no default is set), showing per-step timers, target host, and Use local / Cancel / Run in background controls.
- Persistent Review Checklist (A6): right-hand review panel surfacing empty/low-confidence lanes, edge lanes, marker mismatches, model confirmation, and pre-flight checks with `#8B6CF0` canvas pins and “Confirm all & export”.
- AI Reliability (A7–A9) & Settings Center (W6): IndexedDB caching keyed by `SHA-256 + ladderId + model + promptVersion`, 1× backoff auto-retry for transient timeout/429/network errors, structured error repair cards, and a 5-tab Settings Center.

## [1.2.0] - 2026-11-20

### 中文

- 视觉与品牌升级：启用方案 C（牛津蓝顶栏 `#002147`、暖纸底 `#F6F4EF`、暗胶片画布 `#15181C`、仅用于品牌的琥珀金 `#C8962E`）、L1 3 杠标志（含 favicon 与审阅包封面页）、Noto Serif SC 子集标题字体与全套 1.8px 线性 SVG 图标。
- 顶栏与信息层级精简：合并低频菜单、DPI 收入导出下拉、移除桌面端重复引导条，并将零散长提示收敛为可点开查看的 `ⓘ` 气泡。
- 通知、引导与帮助：新增统一通知队列（单条不叠层、错误保留 6 秒）、首次打开 5 步交互式引导、可搜索帮助中心与 `?` 快捷键弹窗。
- 细节文案与工程基础：DNA Marker 默认 `kb` 简写并在弹层提供 3 选项对比，统一“已填 X/Y 个泳道名”计数；拆分 `css/tokens.css` / `components.css`、`i18n/zh.json` / `en.json`，新增 Vite dev、字体子集脚本与 `// @ts-check` 检查。

### English

- Visual & brand upgrade: adopt Scheme C (Oxford Blue `#002147` top bar, warm paper `#F6F4EF`, dark gel canvas `#15181C`, brand-only Amber Gold `#C8962E`), L1 3-bar mark (favicon & review package cover), subsetted Noto Serif SC headings and 1.8px linear SVG icons.
- Slimmer top bar & cleaner hierarchy: move DPI into the Export dropdown, remove duplicate desktop coach hints, and fold verbose panel hints into clickable `ⓘ` popovers.
- Notifications, onboarding & help: add a unified single-toast notification manager, interactive 5-step onboarding tour, searchable Help center and `?` keyboard shortcut dialog.
- Copy polish & engineering foundation: default DNA markers to `kb` shorthand with a 3-option popover preview, unify “X/Y lanes named” status copy, split `css/tokens.css` / `components.css` and `i18n/*.json`, and add Vite dev, font-subsetting and `// @ts-check` tooling.

## [1.1.1] - 2026-11-20

### 中文

- 历史项目优化：点击“看看示例”不再写入历史列表；同一原图（相同 SHA-256）多次导入自动合并为同一项目卡片；列表展示胶图缩略图。
- 顶栏新增“导出前检查”状态角标，无需点导出即可随时查看分辨率、过曝与字号检查并一键修正。
- 改进细节交互：AI Marker 复核关闭按钮改为“← 返回编辑器”；成图内编辑泳道名时，浮动格式工具条自动避让泳道名、Marker 与胶面。
- 文档与工程整理：完整视觉模型目录移至 `docs/models.md`，精简中英文 README；单文件构建备份移至仓库外目录。

### English

- Project history improvements: clicking “Try the example” no longer pollutes history; repeated imports of the same source image (identical SHA-256) merge into a single project card; cards display gel thumbnails.
- Add an always-visible export readiness badge next to Export so resolution, saturation, and font-size checks can be inspected and fixed at any time.
- UX polish: replace the small AI Marker close glyph with a clear “← Back to editor” button; position the inline lane-name toolbar to avoid covering lane names, markers, or the gel.
- Docs & repo hygiene: move the full vision-model catalog to `docs/models.md`, slim READMEs, and store single-file bundle backups outside the repository.

## [1.1.0] - 2026-11-19

### 中文

- 新增 **AI 全自动处理**。保存 API 配置后，拖入一张胶图并选择 DNA 或蛋白 Marker 型号，程序会依次完成透视校正、泳道定位和 Marker 条带标记，随后打开可编辑的成图。
- 修复四角偏小导致流程中断的问题。程序会在原图边界内扩大校正区域，覆盖有带和不确定的泳道，包括贴边泳道。扩框在本地完成。
- 全自动模式向配置的接口依次发送输入图和校正图。已有的手动编辑和 AI 复核界面仍可使用。全自动结果支持撤销和保存为项目。

### English

- Add **AI automatic processing**. After saving your API configuration, drop a gel and choose its DNA or protein marker model. GelFigure corrects the perspective, locates lanes, labels marker bands and opens the editable figure.
- Fix a pipeline interruption when the proposed corners are too tight. The app expands the correction area locally within the image bounds to retain active and uncertain lanes, including lanes at the edge.
- Automatic processing sends the input and rectified analysis images to the configured endpoint in sequence. Manual editing and AI review remain available. Automatic results support undo and project saving.

## [1.0.0] - 2026-11-17

- 修正窄桌面窗口顶栏溢出，保留设置图标和导出入口。 / Keep Settings and export accessible without header overflow in narrow desktop windows.

GelFigure v1.0.0 — AI-assisted gel review and a beginner-friendly bilingual release.

### 中文摘要

- 发布页内 AI 泳道与 Marker 复核、四点校正、可编辑条带和顺序配对；新图默认保留原色，蓝色按蛋白胶、黑白按 DNA 胶处理，顶部一次选择 Marker 型号供本地与 AI 共用。
- 修复应用 AI Marker 后右侧预览缩小的问题；保留 DPI、预览缩放、原图字节、人工保护、撤销/恢复和 PNG / TIFF / SVG / PPTX / 审阅包导出。
- 重写中英文 README，提供无需编程的 API 配置步骤、明确模型 ID、官方出处、CORS/密钥/额度排错；网页统一为 v1.0.0，移除更新历史 UI 和原作者赞助/反馈转发，反馈及 Star 转向本仓库。

### English

- Ship inline AI lane/Marker review, perspective correction, editable bands and sequential size pairing. New inputs retain original appearance; blue/monochrome rules select protein/DNA, with one shared model choice for local and AI recognition.
- Refit the figure immediately after review closes, preserving DPI, zoom, original bytes, manual protections, undo/restoration and PNG/TIFF/SVG/editable PPTX/review-package export.
- Replace the bilingual README with no-code API onboarding, exact vision-model IDs, official sources and troubleshooting. Normalize the website to v1.0.0, remove release-history UI and legacy donation/forwarded-feedback destinations, and route feedback/Star to this repository.

## [0.6.15] - 2026-11-11

Desktop Safari compatibility, flexible text annotations and dependable lane-number exports.

**中文摘要**
- 修复桌面 Safari 的泳道名称等标注高亮和控件显示，统一逐项字重菜单并显示当前选项；支持直接粘贴胶图。
- Marker 单位设置移至 Marker 面板，支持 `5000 bp` 等逐条单位；导入和备份收进库管理窗口，侧边文字可自由旋转。
- 新增可拖动的多行自定义文本框，支持背景、边框、对齐和引导箭头；文字与标注随胶图方向调整。
- 修复泳道编号在导出时消失，以及可靠匹配后遗漏淡蛋白 Marker 条带的问题。淡条带修复已通过合成图回归，原反馈的真实胶图和 Marker 型号尚未核验。

### Added
- Paste a gel image straight from the clipboard with ⌘V / Ctrl+V; it is loaded like a dropped file, and an unnamed clipboard image becomes `pasted_gel_<date>.png`.
- The custom-ladder size field accepts units written next to each number (`5000bp, 3000bp`, `5 kb`, `100kDa`), with a live preview and the same validation before saving. Bare numbers still follow the current gel type.
- Marker labels can show the unit inline (`5000 bp`) instead of a single `(bp)` heading, or omit the unit entirely (`不显示单位`). The old global header switch is gone; each marker lane chooses its own style.
- Every text item has its own weight control (Regular / Medium / Semibold / Bold) in the same panel as colour and italic: lane names, marker labels, groups, condition rows, side text, boxes, brackets and in-gel notes. PPTX maps ≥600 to native bold.
- Side text accepts any rotation angle (−180° to 180°), not only the three default directions, and keeps its rotated bounds clear of the gel and figure edge.
- A single free text box replaces the separate in-gel text and arrow tools. It supports multiple lines, free rotation, left/centre/right alignment, transparent or white background, an optional border and an optional leader arrow; it can be dragged anywhere on the raw image or the figure, and it is stored with the project and templates.
- The marker-library backup and import actions live in a dedicated “Marker 库管理…” dialog instead of the first-level marker panel.

### Fixed
- Font-weight menus now share the same labelled 400/500/600/700 choices. The dark inline toolbar no longer renders white text on a white menu, and its text editor immediately previews the selected weight.
- Region-box and side-bracket labels now apply their own weight in previews and exports, with weighted text bounds; bracket weights also survive style-template round trips.
- Style templates preserve the automatic left/right side-text angle instead of turning an explicit `null` into 0°.
- The lane/condition row-order switch now names the ordering it actually enables, in both languages.
- Free text boxes and their arrow targets follow deskew, mirrors and quarter turns; quarter turns retain their text and per-item weights. Applying a second mirror now restores lane order and annotation coordinates, including the deskew direction.
- White-background text boxes use black text by default on dark gels, while explicit red and the gel-facing leader arrow retain their colours. Multiline text boxes export as one editable PowerPoint text shape.
- Lane numbering reserves its own text bounds in the exported figure. Numbers no longer disappear above the crop when lane names are empty; SVG, PNG, TIFF and editable PPTX retain the number row, including after lanes are cut.
- Faint protein-marker bands (including 180 kDa) detected below the ladder fitter's initial strength threshold can be recovered after a reliable strong-band match. Recovery requires a single detected peak near the predicted position; it never invents absent bands, shifts strong/manual matches or changes DNA matching and initial ladder-model selection.
- The custom-ladder field rejects explicit DNA/protein unit conflicts in both gel modes, converts Da to kDa, and accepts whitespace-separated entries such as `5000 bp 3000 bp`; bare numbers still follow the current gel type.
- The blue highlight that marks an editable or selected item on the figure now appears in Safari. WebKit draws nothing at all for a CSS `drop-shadow()` on an inline SVG group, so lane names, condition cells, group labels, arrows and brackets gave no hover or edit feedback there; the highlight is now an SVG filter (hover and active variants) that every engine renders, kept in the preview only so exported figures are unchanged.
- Drop-down menus are the same height as the text fields beside them in Safari. WebKit draws a native `<select>` that ignores padding (21 px against a 31.5 px input on the same row); the control now uses its own box model with a drawn chevron, in both the light panels and the dark top bar.
- Opening a compressed `.gelfig` project in a browser without `DecompressionStream` (Safari before 16.4) now says so instead of failing with a parse error; saving still falls back to plain JSON.
- Safari's "ResizeObserver loop completed with undelivered notifications" no longer appears in the console. Observer callbacks are coalesced to the next frame and skip writes that would not change the box.

### Changed
- Font weight is no longer a figure-wide setting; it sits with each item's colour and italic controls, so a single lane, group or condition can be emphasised without changing the rest of the figure.
- The page declares `color-scheme: light`, so native menus, checkboxes and scrollbars stay light when macOS is in dark mode, and `text-size-adjust: 100%` keeps text from being rescaled.
- Local project history asks for persistent storage once, so Safari's seven-day eviction of script-written storage does not silently drop saved projects.
- Text selection uses the interface accent colour instead of each engine's default.

## [0.6.14] - 2026-10-28

Whole-image orientation, gel-hugging lane names and freely placed side text.

**中文摘要**
- 新增整图方向调整：水平/垂直翻转、顺时针/逆时针 90°。图像在导入后即可摆正，不必先到别的软件里旋转再导入。
- 泳道名现在紧贴胶图，条件行堆叠在泳道名**上方**；增加条件行不再把 Marker 泳道名推离图像。需要旧版排法（条件行贴胶、泳道名在其上）可在“版式”里打开开关。
- 侧边文字不再只有三个固定位置：左右竖排与胶图下方均可沿胶边自由移动，也可在图上直接拖动。
- 新增 Pierce™ Unstained Protein MW Marker（26610）蛋白 Ladder（14.4–116 kDa，7 条带）。
- 修复：Safari 下导出的 PNG 与 PowerPoint 不再夹带浏览器写入的图片元数据；手机上刚切换视图就打开的字号/角度面板不再跑到屏幕外。

### Added
- Whole-image orientation: horizontal/vertical mirror and 90° turns in either direction, applied to the source pixels before detection, so an image photographed sideways can be squared up without another application. Mirroring and 180° carry every annotation across exactly; a quarter turn re-detects the (now horizontal) lanes and keeps the typed names in order. Stored as `orient` in project state, recorded in the processing log, undone like any other change.
- Side text can be placed anywhere along its gel edge (`at`, 0–1) instead of only centred, by slider or by dragging it on the figure. Left/right text moves vertically, the line below the gel moves across it; the label is kept on the gel. Older projects and templates without the field stay centred.
- Pierce Unstained Protein MW Marker (26610), 116 / 66.2 / 45 / 35 / 25 / 18.4 / 14.4 kDa, from MAN0011769.

### Changed
- Lane names now sit directly above the gel with the condition rows stacked above them, so adding a condition row no longer pushes the lane names (and a marker lane's label) away from the image. The previous order — conditions nearest the gel — remains available as `style.laneNamesAboveConditions`.

### Fixed
- Exported PNG and PowerPoint media no longer carry the browser's own metadata blocks. Safari/WebKit stamps every canvas with an `eXIf` block; it is stripped along with any encoder text, so only GelFigure's own `Software`/`Description` reach a figure.
- The angle menu on a phone no longer opens partly off-screen after the viewport has just changed (for example a rotation straight into the figure view). It is re-placed once the new layout is live.

## [0.6.13] - 2026-10-27

Red annotations, discoverable layout settings and an offline release-history window.

**中文摘要**
- 左侧“版式”改为与图像、泳道、标注同级的常驻设置区，默认展示图宽、分组换行、单位与编号；手机设置页及离线版一致，不再需要发现并点开隐藏的折叠菜单。
- 新版首次打开显示简短更新卡片，同一版本只提示一次；导入图片后自动收起。开始页、桌面“文件”、使用说明及手机“更多”都有固定更新日志入口，按版本查看中英文简要记录，并标出当前运行版本；离线版也能查看。
- 箭头及符号、区域框（含放大框与标签）、侧边括号、侧边文字、分组横线及条件行支持“默认／红色”。泳道名可选中部分文字标红，兼容斜体和上下标；Marker 可标红单个大小或整组标签、刻度和单位。
- 颜色随项目、历史和适用的样式字段保存，可撤销并恢复默认。图片、SVG 和可编辑 PowerPoint 保留红色；灰度胶图含彩色标注时自动使用 RGB TIFF，纯灰度图继续导出灰度 TIFF。

### Added
- Make Layout a normal, always-expanded sidebar section alongside Image, Lanes and Annotations, including phone Settings and the offline HTML. Clarify where figure typography lives; keep the existing layout controls and their behaviour.
- A non-modal startup notice appears once per new version; permanent start-page, File, Help and phone More entries reopen a bilingual release-history window with the running version marked. All summaries are local and available offline; version comparison avoids repeated/downgrade notices. Development builds are explicitly labelled. Build validation requires matching versioned bilingual summaries and covers every release in the changelog.
- Compact red/default controls in existing annotation and marker popovers and the inline text toolbar. Lane-name selections preserve colour alongside italic/superscript/subscript runs; group lines, condition rows, boxes and their enlarged copies colour consistently. Marker colour may apply to one size or its whole ladder, survives band re-matching, and does not change calibration or source pixels.
- Project/history persistence, applicable template fields, processing-log colour tokens, SVG/raster output and editable DrawingML colours. Imported colours use a fixed safe token, with the existing black/white defaults preserved for older projects.

### Fixed
- Export a grayscale gel with red annotations as RGB TIFF so the annotation colour is retained; wholly grayscale figures continue to use the grayscale writer.

## [0.6.12] - 2026-10-26

Individual lane-name formatting, accessible feedback and support, and compact arrow spacing.

**中文摘要**
- 泳道名默认继续使用统一字号、角度和字形；编辑某个名称时可开启“此泳道单独设置”，例如只让 M 水平显示，随时取消恢复统一设置。
- 名称工具条新增正体、斜体、上标、下标；对选中文字生效，未选中时作用于整个名称。使用普通文本编辑，不必输入格式标记；兼容已有 `*斜体*` 名称，泳道名中的孤立星号不再丢失。
- “清除格式”恢复统一字形；名称编辑内支持 Ctrl/⌘+Z 撤销和重做，格式、文字与单独设置一起恢复。
- 名称格式随项目、历史和样式保存，导出 SVG、PNG、TIFF、PPTX 时保留；PowerPoint 中仍为可编辑文字，保留上下标基线和字号。
- 电脑顶栏和手机“更多”新增固定的反馈 / 支持入口，无需先导出；关闭导出提示后，下次导出仍会出现。支付宝码、保存码、收款链接与 GitHub Star 都可随时找到；赞助文案说明 Token 成本，所有支持均自愿。
- 网页内直接填写反馈，无需 GitHub 账号；通过 FormSubmit 转发到作者明确同意公开的接收邮箱。只提交所填文字、可选回复邮箱和版本号，不自动附带胶图、文件名、泳道名或项目。失败保留草稿；离线文件提供复制内容、打开网页版的替代入口。

- 修复隐藏或裁切掉全部 Marker 标签后，箭头与胶图之间仍留出大块空白的问题；不改变 Marker 校准数据。
- 修复手机窗口变化时，字体和角度浮层可能超出屏幕的问题。

### Added
- Per-lane name size/angle overrides are opt-in; shared defaults remain the normal workflow. Lane-name runs support selection-based upright/italic and superscript/subscript formatting without a rich-text dependency.
- SVG/raster measurement, bounds, minimum-font checks, templates/projects/logs and editable DrawingML runs preserve name formatting and per-lane layout. Existing italic-markup names remain supported.
- Persistent desktop/phone community entry and reminders after each successful figure export. Optional Alipay support explains maintenance/token costs and includes a voluntary GitHub Star link. No payment SDK, tracking, forced payment or automatic starring.
- In-app text feedback with email forwarding via the configured FormSubmit endpoint, drafts, duplicate-send protection and explicit success/error states. CSP permits only that exact endpoint in addition to app resources. No image/project information is added. Local-file users can copy feedback and open the online form. The maintainer explicitly approved the public recipient address.

### Fixed
- Hidden or vertically cropped-out marker labels no longer reserve empty side columns that push arrows far away from the gel. Visible labels still keep their spacing; marker calibration data is unchanged.
- Re-clamp floating font/angle menus against the current viewport when a phone is resized, including frames where visualViewport still reports its previous width.

## [0.6.11] - 2026-10-24

Right-aligned desktop exports and adjustable lane-name angles with the same automatic default.

**中文摘要**
- 修复较窄电脑窗口隐藏引导文字后，顶部导出按钮向中间偏移的问题；导出区始终靠右，长文件名会收缩显示。
- 成图上方新增「泳道名角度」入口：默认沿用原有自动规则，可选预设或通过滑块、数值输入调节 0–90°；角度跟随项目、样式和导出保存，支持撤销及恢复自动。

### Fixed
- Keep desktop export controls aligned to the upper-right edge when the coach line is hidden, including long filenames and cache-status messages.

### Added
- Figure-side lane-name rotation controls with presets and a 0–90° slider/numeric input. The existing automatic angle selection remains the default. Manual angles persist in projects/styles and SVG, raster and editable PowerPoint exports; dragging the slider produces one undo step. Figure font/angle menus stay inside the visible viewport on small screens.

## [0.6.10] - 2026-10-23

Simpler lane and marker editing, persistent custom marker libraries, and grayscale imports.

**中文摘要**
- 新导入图片默认灰度处理，仍可手动切换「保留原色」；项目、历史记录和样式恢复其已保存的显示模式。
- 自定义 Marker 独立本地缓存：手动新增及从项目、模板导入的型号和常用收藏，下次打开可继续使用；旧缓存自动迁移。常规存储失败时使用 IndexedDB 备用缓存，真实显示保存状态；支持备份、导入整个 Marker 库，不含胶图。同名 DNA 与蛋白型号不再互相覆盖，导入冲突保留两份定义。
- Marker 标签面板和条带大小面板可拖动标题移开，兼容鼠标和触屏；同一项目内再次打开保留位置，窗口变化时自动保持在屏幕内，也可聚焦标题后用方向键移动。
- 原图双击仅打开已有 Marker 泳道的编辑面板；普通泳道和空白处双击不再新增。电脑、手机均有“＋ 泳道”入口，单击放置；校准模式仍可单击条带选大小。
- 参考 BlotFigure 重做泳道操作：默认等距联动，拖首尾实时均分，拖中间整体平移；左侧改条数立即生效，支持 1–60 条，手机在“设置”页。出图范围直接拖红框，移除左侧孔号范围选择。保留关闭联动 / Alt 单独微调，旧项目打开时不重新排布。
- “框内重新识别泳道和 Marker”直接展示，一次完成泳道和 Marker 识别；统一名称、分组、条件及 Marker 的对应关系，不再识别后强制重排位置。保留手动确认的型号和定位点，不重新添加已取消的 Marker。第一个候选也检查匹配覆盖率，未匹配到的预测条带默认不显示。
- 名称编辑、批量粘贴、字体与字号集中到成图；直接点击 Marker 数字可改字号、单位、标签位置、显示/隐藏、删除标记或取消 Marker。隐藏保留校准；删除移除定位点，可撤销或重新定位。
- Marker 改为引导点选泳道；“识别此泳道”只对齐当前所选型号，不影响其他 Marker。参考卡留在原图旁，不再打开大对话框；型号先预览再应用，选大小后点实际条带补标，也可先点实际条带再选大小。图例明确为示意，参考带颜色不冒充真实染料颜色。

### Changed
- New image imports and exposure sets start in grayscale. Original-colour display remains available; projects, history and templates retain their saved display mode.
- Custom marker definitions and favourites now use an independent local library with an IndexedDB fallback, legacy migration and explicit save status. Detection waits for restored models. Portable JSON backup/import carries the whole custom catalogue and favourite IDs without images; import validates and merges without overwriting existing definitions. Same-name DNA/protein models coexist and changed definitions get distinct IDs.
- Draggable marker-label and band-size panels: move the title with a mouse or touch, or focus it and use arrow keys. Positions persist while editing the same project, stay within the visible viewport on resize/keyboard changes, and never enter figure state or exports.
- Double-click/double-tap an existing marker lane on the raw image to open its editor. Samples and gaps no longer add lanes; the explicit + Lane tool is available on desktop and phones. Single-band clicks open size controls only in calibration mode, leaving the image stable for double-clicking elsewhere.
- Linked lane guides with immediate count changes, live end-handle alignment, group translation and optional independent adjustment. Resizing preserves retained lane identities, conditions and marker anchors; alignment does not rediscover removed markers. Existing projects keep saved geometry.
- Crop directly with the red frame; lane count and combined lane/marker re-detection are visible in the left panel (Settings on phones). Re-detection uses a single mapping for names, conditions, groups and marker roles, keeps confirmed image-coordinate anchors and does not force an additional grid redistribution. Moving the crop alone does not reclassify lanes.
- Figure-side naming, bulk paste and typography, with compact marker popovers for font, units, persistent visibility, deleting a band mark and removing a marker role. Hidden labels keep calibration; deleted marks no longer supply anchors. Explicit removals survive subsequent crop detection.
- Guided marker-lane picking, selected-lane detection and a non-modal reference card beside the raw image. Catalogue previews are separate from applying a ladder; calibration uses actual source pixels. The card avoids phone instruction/selection bars. Reference diagrams use catalogue data and never appear in exports.

### Fixed
- Apply coverage checks to the first automatic marker candidate as well as additional candidates, including the final joint model choice. Unobserved predicted bands are hidden initially; automatic identification still needs visual review.
- Prevent names and marker roles from drifting onto different lanes during crop re-detection, and cancel canvas gestures when the current project is replaced.

### Validation
- Interaction coverage includes linked dragging, count/annotation identity, combined re-detection, negative marker choices, weak-candidate rejection, undo, IME, direct typography, non-modal references and manual anchors, phone layout and offline operation. Private DNA/protein regression images are checked separately from the public synthetic fixtures.

## [0.6.9] - 2026-10-23

Local project history with automatic caching and safe recovery.

**中文摘要**
- 参考 BlotFigure 增加本机历史项目：自动缓存原图、全部标注和多张曝光，切换胶图时保留上一个项目；支持列表恢复、改名、删除和缓存状态提示。
- 旧版单份草稿自动迁移，相同原图按 SHA-256 去重；缓存失败会提示保存项目文件，取消切换可继续编辑。桌面、手机和单文件离线版共用同一套实现。

### Added
- Local project history, adapted from BlotFigure, with autosave status, rename/delete, desktop/start-screen/phone entry points, and restoration without re-detection. The cache preserves all exposures, source bytes, custom ladders, annotations, colours, fonts and reset state.
- Atomic migration of the previous single draft, content-addressed source deduplication and reference-aware deletion. Failed writes keep the previous saved copy; switching with unsaved work asks before discarding it. No runtime dependencies or network requests.

### Validation
- Browser tests cover reload/restore, migration before a new import, shared-source deletion, exposure switching, queued writes, rename/IME, storage failure, responsive layout and the offline single HTML.

## [0.6.8] - 2026-10-22

Original-colour gels, system fonts and compact marker-unit headings.

**中文摘要**
- **保留原色／灰度**：彩色胶图默认保留原色，蓝色染色胶和红绿 Marker 不再强制转为黑白。切换不重跑识别、不移动泳道或标注；原色模式不套用灰度的对比度、反色或 Gamma。PNG、彩色 TIFF、SVG、PPTX、未裁切图均保留颜色；旧项目维持原先外观。
- **五种系统字体**：Arial、新罗马（Times New Roman）、Helvetica、Calibri、Cambria。排版、换行和导出同步使用所选字体，项目和样式保存选择；不下载或内嵌字体文件，缺少字体时由系统替代。
- **Marker 单位标题更紧凑**：bp／kb／kDa 放在胶图侧边上沿稍下方，不再跟着条件行上移，也不预留整行空白。按字体边界处理大小字号和浏览器差异，左右单位保持同一基线。
- 保持零运行依赖、单文件离线使用。原色显示和导出使用 8 位 RGB，原始文件字节不变；TIFF 内嵌 ICC 配置暂不处理，检测到会提示。

### Added
- Original-colour/grayscale display choice. A separate 8-bit RGB display buffer keeps the existing high-precision grayscale detection data unchanged. RGB/palette TIFF input supports planar/endian variants and white-composited alpha; RGB TIFF values assume sRGB, with a notice for unapplied ICC profiles.
- Colour rotation, crop, splices, zoom insets, exposure thumbnails and native-crop PPTX share the same geometry. PNG, SVG, uncropped images and lossless LZW RGB TIFF retain colour. Projects, templates and undo preserve display mode; legacy projects remain grayscale. Logs distinguish active display processing from saved grayscale settings.
- Arial, Times New Roman, Helvetica, Calibri and Cambria use one shared system-font allowlist for canvas measurement, SVG, PowerPoint text/themes and imported styles. Font files are neither downloaded nor embedded; old or invalid selections fall back to Arial.

### Fixed
- Unit headings stay beside the gel rather than above the condition matrix. Font metrics and a small size-dependent gap handle Firefox font substitution and mixed 4–14 pt labels while retaining compact normal spacing.

### Validation
- Browser coverage includes colour TIFF fixtures, pixel/geometry agreement, colour exports, mode persistence, offline phone usage, five-font layout/export checks and 120 unit-heading layouts per engine. Independent Pillow/libtiff and Windows PowerPoint checks use synthetic data only.

## [0.6.7] - 2026-10-22

Editable PowerPoint figures with adjustable native image crops.

**中文摘要**
- **可编辑 PPTX 导出。** 电脑和手机导出菜单新增 PowerPoint。打开即保持成图排版；泳道名、分组、Marker、箭头、框和括号等均为可编辑文字或图形；图片保存原生裁切范围，可在 PPT 中调整。拼接和放大图使用独立可裁切片段。文件内部包含完整的已处理图像，字体未嵌入，PPT 内调整裁切不会自动移动标注。

### Added
- A dependency-free DrawingML/ZIP exporter reuses the SVG layout, keeps multiline group labels in one editable text box, embeds one full processed PNG shared by native crop objects, and works in the offline single HTML. Detection code is unchanged.
- PPTX checks inspect ZIP checksums, XML relationships, lossless full-image storage, editable objects, multiline/italic/rotated text, crop coordinates, spliced insets, desktop/phone delivery and offline exports. Optional native PowerPoint validation: `scripts/check-pptx.ps1`.

### Documentation
- `AGENTS.md` (also loaded through `CLAUDE.md`): architecture, data flow, rules, pitfalls, tests, release steps and open issues for developers and coding agents.

## [0.6.6] - 2026-10-22

Palette TIFFs load.

**中文摘要**
- **支持调色板（索引色）TIFF**：以前会提示"暂不支持调色板 TIFF"。现在灰度颜色表、反相颜色表、伪彩色颜色表（按序号还原原始信号）和彩色扫描（如考马斯亮蓝）都能读，1 / 2 / 4 位的压缩存储也支持；导入时会提示做了什么转换。

### Fixed
- **Palette (indexed) TIFFs load** instead of failing with "Palette TIFFs are not supported yet". The colour map decides the intensity: a grey map (also inverted) gives its own values; a false-colour map whose brightness rises or falls steadily with the index is read back as the index, i.e. the original signal; any other map is a colour picture (e.g. a scanned Coomassie gel) and gives its brightness plus the colour statistics used to recognise protein gels. 1-, 2- and 4-bit packed data are read too. A note on import says which conversion was used.
- TIFF load notes now reach the screen (they were dropped for TIFF files).
- Engine self-test: palette TIFFs (grey + LZW, inverted, false-colour, true-colour, 4-bit) and 1-bit data decoded pixel-exact.

## [0.6.5] - 2026-10-22

Labels that never collide: wrapping, line breaks and a font size per item.

**中文摘要**
- **分组文字不再重叠**：排布分组横线时按文字的实际宽度计算，放不下会自动错开到上一行。
- **放不下时可选处理方式**（版式 → 分组文字放不下时）：自动换行（默认，保持字号，各行长度均衡）、缩小字号（不低于设定的最小字号）、保持一行。
- **手动换行**：编辑分组文字时 Shift+Enter 换行，手机上点“↵ 换行”。
- **每个字段可单独设字号**：编辑文字时下方出现字号条（A− / A+ / 默认）；箭头、区域框、侧边括号、侧边文字在设置框里填字号；泳道名、Marker 标签可在版式里统一设置。
- 导出前检查改为看成图里实际最小的字号；样式模板会带上各项的字号和换行。

### Added
- **Group labels never overlap.** Group lines are stacked by the real width of their text, not only by the lanes they span, so a label that would run into its neighbour moves up a tier.
- **What to do with a group label wider than its line** (Layout → "Group text too wide"): wrap it to the line (default; size kept, lines balanced, Chinese breaks between characters, other text after spaces, "-" or "/", *italic* kept across lines), shrink it down to a minimum size (default 5 pt), or keep one line.
- **Typed line breaks in group labels**: Shift+Enter in the editor, or "↵ New line" in the bar below it (phones). In the annotation list a break shows as ↵.
- **Font size per item**: a bar under the text editor sets the size of a group label or a +/− row (A− / A+ / Default); arrows, region boxes, side brackets and side text have a size field in their popover; lane names and marker labels each have one size under Layout. Empty = the figure font size.
- Pre-flight checks the smallest text actually printed (per-item sizes, shrunk labels) and can raise everything to 6 pt. Style templates and the processing log carry per-item sizes and line breaks.

## [0.6.4] - 2026-10-22

The phone layout, reworked for real use; plus resilient startup and the one-file download guide.

**中文摘要**
- **手机端完整可用**：底部导航切换原图 / 成图 / 设置，右下角「导出」提供 PNG、TIFF、SVG、未裁切图、原始数据、处理日志和保存项目，可选 300 / 600 / 1200 dpi 并提示像素尺寸。顶部恢复撤销 / 重做，⋯ 里有打开、样式、说明和语言。
- **导出后长按保存**：手机上导出的 PNG 直接显示成图片，长按即可存到相册或发给朋友（微信内也可用）；支持系统分享时可存到「文件」。
- **原图手势**：双指缩放、拖动；点泳道线或泳道号选中后，底部按钮可微调（按住连续移动）、剪除、删除；双击或「＋ 泳道」加泳道。
- **成图**：泳道名输入框固定在顶部，键盘「下一项」跳到下一条；「放大」看清小字；分组横线改为依次点首尾泳道名。
- 横屏、刘海屏安全区、键盘遮挡都做了适配；桌面版不变。

### Added
- **Phone layout, reworked.** A bottom bar switches between Image, Figure and Settings, with **Export** at the bottom right; a one-line coach under the top bar names the next step; undo / redo are back on the top bar and a **⋯** sheet holds open image / project, save project, styles, help, language and reset. Landscape phones get compact bars; safe-area insets are respected.
- **Export sheet on phones** with every format (PNG, TIFF, SVG, uncropped image, original data, processing log, project), the resolution, the resulting pixel size and a warning when a phone browser could not draw the canvas.
- **Exported files on phones** open in a sheet instead of a silent download: a PNG is shown as a picture that can be long-pressed into Photos (a `data:` URL, so it also works inside WeChat, where downloads do not), plus the system share sheet where available and a plain download. Inside WeChat the sheet explains how to open the page in a browser for other formats.
- **Touch editing on the image**: pinch to zoom and pan; finger-sized hit areas; the lane number chips select (and drag) their lane; a selection bar nudges (hold to repeat), cuts / restores or deletes a lane, or edits / deletes a target-band arrow — what Delete, `H` and the arrow keys do on a computer. Double-tap or **+ Lane** adds a lane. One-tap tools act on a clean tap, so the image can still be panned and zoomed first.
- **Touch editing on the figure**: the lane-name editor is docked at the top with a **Next** key on the on-screen keyboard; popovers sit above the bottom bar and the keyboard and no longer pop the keyboard up by themselves; **Zoom in** enlarges the figure for small labels; group lines are made by tapping the first and the last lane name.
- **Phone wording** for the start screen, coach line, hints and help (no "drag here", "on the left" or keyboard shortcuts on a phone), and photo / camera input on the file picker.
- `tests/mobile.mjs`: phone checks in every engine (emulated Pixel / iPhone), a WeChat check, and a desktop check that exports still download directly.

### Documentation
- Put the single-file HTML download first in both READMEs, add illustrated English/Chinese opening guides, and explain how to save and reopen a project. The start screen, help dialog and future release notes also explain the one-file workflow. ZIP/source instructions are reserved for source users.

### Fixed
- **Startup with browser storage blocked.** Reading a language preference no longer stops the whole interface when Firefox blocks cookies/site data or disables DOM storage. Preferences, favourites and custom ladders use temporary memory if storage is unavailable or full; the interface explains that these will not survive closing the page. Editing, image export and saving/opening project files remain available.
- Added cross-browser startup checks for blocked storage, a full quota, an offline folder and the single-file HTML without network access.

## [0.6.3] - 2026-10-21

Mobile polish and a one-file offline build.

**中文摘要**
- **手机顶栏显示完整**：撤销 / 重做、导出 PNG 等按钮收进设置抽屉；顶部只留品牌、打开图片、设置和语言。
- **新增单文件离线版**：`GelFigure-v0.6.3.html` 可直接下载并双击打开，约 380 KB，不用解压。

### Added
- **Single-file offline version.** scripts/bundle-onefile.mjs inlines css/ and js/ in load order into `dist/GelFigure.html` (~380 KB). Release now attaches `GelFigure-<tag>.html` next to the zip, so users can download one file that runs by double-click.
- **Release zip and notes** mention the offline build; the workflow is compatible with future tags.

### Fixed
- **Top bar on phones** no longer overflows: undo / redo, the file menu, export resolution and the split export button are hidden on narrow screens and their functions live in the settings drawer.
- **Single-file bundle** loads cleanly from file:// after inlining tiff.js and relaxing the script-src restriction only for that bundle.
## [0.6.2] - 2026-10-21

Mobile layout and touch support; same features as 0.6.1.

**中文摘要**
- **手机上也能用**：窄屏改为单列布局，原图 / 成图 / 设置三个页签切换，设置面板变成全屏抽屉。
- **支持手势操作**：手指可以移动泳道线、拖裁切框、画区域框，在成图上点泳道名、加 +/−。
- 桌面版界面和功能完全不变；三浏览器自测全过。

### Added
- **Responsive layout for phones (≤ 900 px).** Settings panel becomes a full-screen drawer; raw image and figure share the work area through three tabs. Loading a gel on a phone lands on the figure so you see what was detected. "Start over" and image-fit shortcuts live in the panel. The top bar keeps only essentials.
- **Touch interactions**: crop edges, lane lines, region boxes and brackets can be moved with a finger; lane-name input, +/− cells and arrow taps work on the figure. Slider thumbs and text inputs use phone-friendly sizes; iOS no longer zooms when focusing a field.
- Window uses 100dvh with `viewport-fit=cover` so the bottom of the page is not hidden behind the browser chrome.
- Tests confirm Pointer Events work identically to mouse events on desktop; the full 49-check suite still passes in Chromium, Firefox and WebKit.
## [0.6.1] - 2026-10-20

Marker detection on purification gels, and a review of the whole interface.

**中文摘要**
- **纯化胶上不再把裂解液认成 Marker**：多道图案相同的裂解液，以前会被额外当成 Marker；同一块胶上跑两个 Marker（如 1 kb + DL2000）仍然都能认出。
- **撤销 / 重做更可靠**：撤销后再按 H 或方向键不会报错；弹窗里的"删除"只删它自己那一项。
- **导出更准确**：图注提示只写成图上真的有的内容，放大倍数按实际渲染计算，蛋白胶写 molecular-weight markers；处理日志补全标记符号、括号范围等；TIFF 兼容更严格的读取器。
- 其他界面细节：按 Esc 取消画框不会误生成括号；空格不再拦截按钮；跨过剪除泳道的区域框不再变窄。

### Fixed
- **Marker lanes on purification gels.** Several lysate lanes with the same pattern merge into about a dozen peaks, and some protein ladder fits that subset about as well as it fits the real marker lane on its own, so lysate lanes could be taken for extra markers. Marker lanes are now grown from the best lane: each further lane is matched together with the lanes already kept, their ladders held fixed, and stays only if most of its own bands and most of its ladder's bands on the gel are explained on that shared curve. A real second ladder (e.g. 1 kb + DL2000 on one gel) passes; a lysate lane does not. On a tie the outermost lane wins.
- The gel-type check after the markers are matched measured band count and width on the lane with the most bands, which on a protein gel is a lysate; it now uses the marker lane.
- Lanes cut out of the figure are never taken for markers.
- A lane named "M" by a first, discarded marker guess (before the gel type was settled) kept the name.
- After undo or redo, the selected lane or arrow could point past the end, so `H` or the arrow keys threw an error; open popovers kept editing the pre-undo state. Undo and redo now drop the selection and close open editors; so does loading an image.
- Deleting from an arrow or annotation popover removed the item at its old position, i.e. the wrong one if another had been deleted meanwhile.
- Pressing Esc while dragging a region box created a side bracket.
- Space no longer swallows key presses on buttons and other controls (it pans the image elsewhere).
- A region box starting inside a cut-out lane collapsed to a sliver; a box label at the top edge of the gel overlapped the lane names or the +/− rows.
- A style template from a protein gel left existing DNA markers labelled in kDa.
- Custom ladders accepted the same size twice.
- Opening a project or draft could show the previous image's notices.
- Legend hints described annotations outside the crop and markers on cut lanes, gave the requested rather than the rendered zoom of an enlarged box, called protein markers "DNA ladders" when there were two, could stop the export with an error when a marker's ladder no longer existed, and did not explain `≈` when two markers disagree.
- The processing log now records the arrow symbol and side, the bracket side and its size range, and whether a box is dashed; `estimatedBp` is left out on protein gels (`estimatedSize` and `sizeUnit` carry the value).
- TIFF export: the LZW end code takes the width the reader expects at a code-width boundary (as libtiff writes it), and the description field is 7-bit ASCII with `\u` escapes instead of `?` for γ, ≈ or Chinese file names.
- Unlabelled buttons (export menu, help close, delete in the annotation list) have accessible names; the popover is announced as a dialog.

### Added
- A synthetic purification gel (`Demo.makeProteinGel({ purification: true })`) and interface checks for it, for undo with a selection, popover delete, and boxes over cut lanes (49 checks in total).

## [0.6.0] - 2026-10-20

Protein gels, annotations from real figures, and much sturdier lane and marker detection.

**中文摘要**
- **蛋白胶模式**：导入时自动判断 DNA 胶还是蛋白胶，自动切到对应的 Ladder 库、匹配容差和单位（bp / kDa）；判断错了可一键切换，泳道名和标注都保留。
- **41 种蛋白 Marker**：Bio-Rad、Thermo/Invitrogen、NEB、Abcam、GenScript、翌圣、雅酶、碧云天、全式金、索莱宝、生工，每一种都对照厂家资料核对过。
- **新标注**：区域框（可在成图旁放大展示）、侧边括号（拖尾、(Ub)n）、侧边文字（染色、抗体、曝光时间）、非特异条带 `*` / `#` 标记。
- **泳道**：首尾两条泳道拖到位、填泳道数，中间自动等间距；Mac 上 `⌫` 可删除选中泳道；挤在一起的蛋白胶泳道识别更准。
- **Marker 识别**：按"Ladder 能否完整解释这条泳道"判断，不再把裂解液泳道误认成 Marker。
- **界面**：单个"反色"勾选框；出图范围、拼接设置、常用型号重新设计；勾选框对齐；导入速度约快一倍。

### Added
- **Protein gel mode.** The gel type (`dna` / `protein`) drives the ladder library, matching tolerances, band detection and the size unit: `(kDa)` header, kDa labels and kDa arrow estimates. Protein bands use broader smoothing, a wider assignment window and tolerance, and prestained markers are accepted from 4 bands.
- **Automatic gel-type detection** from explainable votes — Coomassie colour, band width against the lane spacing, ladder band count, how many lanes are full of bands, and the curvature of the matched marker's migration curve. The reasons are shown under a DNA / protein switch at the top of the Image panel; switching keeps lane names, groups, conditions and arrows. A notice on import says which type was recognised and how sure it is.
- **41 protein ladders** (apparent kDa, Tris-glycine values unless the name says otherwise), each checked against the vendor's own product page or manual: Bio-Rad Precision Plus (Dual Color, All Blue, Kaleidoscope, Unstained, Dual Xtra), Thermo / Invitrogen (PageRuler Prestained, Plus, Unstained, Unstained Low Range; Spectra Multicolor Broad / High / Low Range; Novex Sharp; SeeBlue Plus2), NEB, Abcam, GenScript, Yeasen, Epizyme, Beyotime, TransGen, Solarbio and Sangon. Bio-Rad Precision Plus Dual Color is the default.
- Two Yeasen DNA ladders: GoldBand 1 kb (10510ES) and GoldBand 100 bp Plus (10516ES).
- `docs/ladders.md`: every built-in ladder with catalogue number, bands, range, reference bands and sources, and the groups of products with identical size lists, which no algorithm can tell apart.
- **Annotations** that gel figures in papers carry:
  - **Region box** — drag a rectangle to frame bands, dashed or solid, with a label; optionally shown enlarged ×2–×4 beside the figure from the same raster.
  - **Side bracket** — over a size range: a smear, an (Ub)n ladder, oligomers, IgG chains.
  - **Side text** — the stain, antibody or exposure, vertical beside the gel or below it.
  - **Band marks** — `*` (non-specific), `#` or `†` instead of an arrowhead.
  - The legend hints explain `*` and the enlarged region; boxes and brackets rotate with the gel; brackets and side text travel in style templates; everything is in the processing log.
- **Equal spacing between the end lanes**: drag the leftmost and rightmost lane lines onto their lanes, enter the lane count and click "Align"; the lanes in between are spaced evenly (lanes from one comb have constant spacing).
- Pre-flight note on protein gels that prestained sizes are apparent molecular weights.
- Gel type and detection confidence in the processing log and in style templates.
- A synthetic protein gel, including a crowded lysate gel (`?demo=protein`), and 16 new interface checks (45 in total, run in Chromium, Firefox and WebKit).

### Changed
- **Marker lanes** are the lanes a ladder explains completely, not the lanes with the most bands: a whole-cell lysate lane has more bands than any ladder, and some ladder always fits a subset of them. Neighbouring hits collapse into one.
- **Lane detection** recognises when neighbouring lanes run together and the measured spacing comes out a whole multiple of the real one; the top of the gel, where samples have not spread yet, corrects it, with a notice.
- Gel-type detection takes its curvature vote from the marker bands actually matched instead of ranking every ladder of both libraries, so import is about twice as fast.
- **Polarity** is one **Invert** checkbox instead of two buttons that assumed the image was always white-bands-on-black; the panel states what the figure looks like now.
- **Lanes in figure**: "Lane lines wrong?" offers two labelled methods — A, equal spacing between the end lanes; B, detect again inside the box. The splice settings appear only once a lane is cut, with a sentence on why journals require the mark.
- `Delete` / `⌫` deletes the selected lane on the image (`⌫` is the delete key on a Mac) and a lane picked by its number in the lane list. Typing never deletes a lane.
- **Favourite ladders** are a tick list grouped by vendor ("Ladders we use"); the half-lit star gave no way to see which ones were chosen. The marker menu is grouped by vendor too, the lab's own ladders first.
- A marker's band list stays open while bands are ticked.
- Wording no longer names one vendor's imager; the start screen mentions both DNA and protein gels.

### Fixed
- Removing a wrongly detected marker and then re-spacing the lanes brought the marker back.
- The splice line was drawn white unless the image was inverted, so it was invisible on dark-bands-on-white figures.
- The `(kDa)` unit header was clipped: its width was measured as `(bp)`.
- The `*` band mark was swallowed by the `*italic*` markup.
- Side-panel checkboxes were not aligned with their labels (`.field > label` overrode the switch layout).
- The favourite-ladder list showed DNA ladders on a protein gel until something was clicked.
- A loaded outer lane could be taken for the gel edge and trimmed from the lane list.
- A band width wider than the lane spacing (merged bands) could vote in gel-type detection.
- Colour statistics were dropped for PNG / JPG input.

### Upgrading
Projects and drafts from 0.5 open unchanged and are treated as DNA gels unless their marker is a protein ladder. Version 0.5 stays available as tag `v0.5.0` and branch `release/0.5`.

## [0.5.0] - 2026-10-19

First public release.

### Added
- Automatic straightening (±15°), crop, lane detection, ladder identification and band-size labels for DNA agarose gels.
- Editing directly on the figure: lane names (IME-safe), group lines by dragging, `+`/`−` condition rows, target-band arrows with estimated sizes (`≈` when extrapolated or when markers disagree).
- 21 built-in ladders (Thermo GeneRuler, NEB, Takara, TransGen, Tiangen), custom ladders and favourites.
- Several exposures of one gel can be loaded together; the best is chosen and switching keeps annotations.
- Rotation keeps lanes, bands, arrows and the crop box aligned with the gel; reference grid.
- Lane removal with splice gaps or lines (`H` key), empty-lane suggestions, marker-lane confirmation.
- Pre-flight check before export: camera saturation vs. contrast clipping, effective resolution, font size, extrapolated sizes.
- Exports: PNG with resolution, sRGB and embedded processing summary; LZW TIFF; SVG; uncropped image with the same processing; original file with SHA-256; JSON processing log.
- Project files (`.gelfig`), style templates (carrying custom ladders), autosaved drafts, per-section and full resets.
- English and Chinese interface.
- Content Security Policy that blocks all network access.
- Engine and interaction self-tests, run in Chromium, Firefox and WebKit.

[Unreleased]: https://github.com/poplarity/GelFigure/compare/v0.6.15...HEAD
[0.6.15]: https://github.com/poplarity/GelFigure/compare/v0.6.14...v0.6.15
[0.6.14]: https://github.com/poplarity/GelFigure/compare/v0.6.13...v0.6.14
[0.6.13]: https://github.com/poplarity/GelFigure/compare/v0.6.12...v0.6.13
[0.6.12]: https://github.com/poplarity/GelFigure/compare/v0.6.11...v0.6.12
[0.6.11]: https://github.com/poplarity/GelFigure/compare/v0.6.10...v0.6.11
[0.6.10]: https://github.com/poplarity/GelFigure/compare/v0.6.9...v0.6.10
[0.6.9]: https://github.com/poplarity/GelFigure/compare/v0.6.8...v0.6.9
[0.6.8]: https://github.com/poplarity/GelFigure/compare/v0.6.7...v0.6.8
[0.6.7]: https://github.com/poplarity/GelFigure/compare/v0.6.6...v0.6.7
[0.6.6]: https://github.com/poplarity/GelFigure/compare/v0.6.5...v0.6.6
[0.6.5]: https://github.com/poplarity/GelFigure/compare/v0.6.4...v0.6.5
[0.6.4]: https://github.com/poplarity/GelFigure/compare/v0.6.3...v0.6.4
[0.6.3]: https://github.com/poplarity/GelFigure/compare/v0.6.2...v0.6.3
[0.6.2]: https://github.com/poplarity/GelFigure/compare/v0.6.1...v0.6.2
[0.6.1]: https://github.com/poplarity/GelFigure/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/poplarity/GelFigure/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/poplarity/GelFigure/releases/tag/v0.5.0
