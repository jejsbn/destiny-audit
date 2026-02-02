# 合盘（CONVERGE）架构审计与设计逻辑梳理

本文档基于当前项目代码整理，**不修改任何源码或目录结构**，仅供版本定型、GitHub 托管前审计及后续迭代参考。

---

## 一、项目组织架构

### 1.1 目录结构概览

```
算命网页/
├── public/                 # 静态资源，构建时原样拷贝到 dist 根路径
│   ├── donation-qrcode.jpg
│   ├── image_ea0cb0.jpg    # 赞赏码图片，当前使用
│   └── vite.svg
├── scripts/                # 校验脚本（非构建链路）
│   ├── verify-vedic.js     # 印占 2000-08-03 太原 校验
│   └── verify-qiyun.js     # 八字起运 2000-08 女 校验
├── src/
│   ├── api.js              # API 封装（DeepSeek 请求）
│   ├── App.jsx             # 主应用：表单、意图分发、底稿生成、Prompt、流式解析
│   ├── App.css             # 主应用样式（含结果区、赞赏区、弹窗等）
│   ├── index.css           # 全局样式（:root、input-underlined 等）
│   ├── main.jsx            # 入口：React 挂载、引入 index.css + App
│   ├── assets/             # 前端资源（如 react.svg）
│   ├── components/
│   │   ├── InputField.jsx  # 通用表单项：text / select / textarea
│   │   └── ResultDisplay.jsx # 结果展示：八字柱、AI 解析、赞赏区、弹窗
│   ├── constants/
│   │   └── engines.js      # 四种命理引擎展示配置（名称、描述）
│   └── utils/
│       ├── calculationEngine.js  # 技术底稿生成枢纽（八字/西占/印占/紫微）
│       ├── lifecycle.js          # 常识过滤拦截器（年龄、阶段、规则文案）
│       ├── metaphysics.js        # 干支引擎归口：流年判定、时柱校准（经度真太阳时）
│       ├── qiyun.js              # 八字起运、大运（节气校准）
│       └── vedicAstrology.js     # 印度占星（Lahiri、整宫制、经度时差）
├── index.html
├── package.json
├── vite.config.js          # Vite + React 插件
└── README_ARCHITECTURE.md  # 本架构文档
```

### 1.2 核心逻辑文件与职责

| 文件 | 功能 |
|------|------|
| **`src/api.js`** | DeepSeek API 封装。`postChatJson`：非流式，返回完整 JSON（模型选择用）；`postChat`：流式 SSE，`onChunk` / `onComplete` / `onError` 回调。环境变量：`VITE_DEEPSEEK_API_KEY`、`VITE_API_URL`。 |
| **`src/App.jsx`** | 表单 state、location 级联、提交流程：① 模型选择（`postChatJson`）→ ② 用户显式/话题覆盖 → ③ `modelData` 按模型组装 → ④ `generateTechnicalDraft` 生成底稿 → ⑤ `createLifecycleInterceptor` 建生命周期上下文 → ⑥ `postChat` 流式解析。含 system/user Prompt 构造、五行/时辰等工具函数。 |
| **`src/utils/calculationEngine.js`** | 《技术底稿》生成入口。`generateTechnicalDraft(modelType, modelData)` 分支调用：`calculateBazi`、`calculateWesternAstrology`、`calculateVedicAstrology`（委托 `vedicAstrology`）、或紫微占位。八字分支使用 `qiyun.computeQiyunDayun` 起运大运，`metaphysics.liunianFromGregorianYear` 流年，`metaphysics.getCityLongitudeForBazi` + `applyLongitudeCorrectionOnly` 时柱经度校正。 |
| **`src/utils/metaphysics.js`** | 干支引擎归口。`liunianFromGregorianYear(year)` 公历年份→流年干支（1984 甲子锚点）；`getCityLongitudeForBazi(location)` 城市经度；`applyLongitudeCorrectionOnly(...)` 东八区经度时差校正，输出 Corrected Time。 |
| **`src/utils/vedicAstrology.js`** | 印度占星计算：Lahiri 岁差、恒星制、整宫制、经度时差（东八区基准）。`calculateVedicChart(birthDate, birthTime, location)` 返回上升/日月星座、宫位、太阳/月亮所在宫等。 |
| **`src/utils/qiyun.js`** | 八字起运与大运。`computeQiyunDayun(birthDate, birthTime, gender)`：顺逆（阳男阴女顺、阴男阳女逆）、到节气的分钟差、3 天 = 1 岁折算，输出 `起运年龄`、`顺逆`、`大运` 列表。 |
| **`src/utils/lifecycle.js`** | 常识过滤拦截器。`createLifecycleInterceptor(birthDate, question)` 供所有分析模块调用；内部 `parseTargetYear`、`ageAtYear`、`lifecycleStage`、`getLifecycleRules`、`buildLifecycleContext` 产出规则文案供 Prompt 注入。 |
| **`src/constants/engines.js`** | 四种引擎的 `name`、`description`，用于首页展示与模型名称映射。 |

---

## 二、核心设计逻辑

### 2.1 意图分发机制（模型选择）

**流程概览：**  
用户提交 → 先经 **AI 模型选择**（`postChatJson`，单轮）得到 `{ model, reason }` → 再经 **规则覆盖** 确定最终 `selectedModel`。

**优先级（从高到低）：**

1. **用户显式指定测算方式（最高）**  
   - 对问题做 `紫薇` → `紫微` 归一化后，匹配关键词：  
     - 八字：`用八字`、`按八字`、`八字算`、`拿八字`、`生辰八字算`、`用生辰八字`  
     - 紫微：`用紫微`、`按紫微`、`紫微算`、`紫微斗数`、`紫微斗数算`、`用紫微斗数`  
     - 西占：`用西占`、`按西占`、`西占算`、`西洋占星`、`用西洋占星`  
     - 印占：`用印占`、`按印占`、`印占算`、`印度占星`、`用印度占星`、`Prashna`  
   - 命中则 **强制** 使用对应模型，覆盖话题默认与 AI 建议。

2. **话题默认（印占）**  
   - 若用户 **未** 显式指定方式，且问题包含 `桃花`、`婚恋`、`爱情`、`感情`、`事业` 任一关键词 → 统一使用 **印度占星（vedic）**。

3. **AI 建议**  
   - 以上皆未命中时，采用模型选择接口返回的 `model`（默认 `bazi`），`reason` 写入 Prompt。

**实现位置：** `App.jsx` 内 `handleAnalyze`：`postChatJson` 调用、`explicitMethodPatterns`、`vedicTopicKeywords` 判断及 `selectedModel` 赋值。

### 2.2 常识过滤与年龄校验（生命周期逻辑锁）

**数据来源：**  
`lifecycle.createLifecycleInterceptor(birthDate, question)`，基于出生日期与用户问题，供所有分析模块调用。

**计算逻辑：**  
- **目标流年**：`parseTargetYear(question)`，支持 `YYYY年`、`明年`、`今年`，否则当年。  
- **流年实岁**：`ageAtYear(birthDate, targetYear)`，`targetYear - birthYear`（同年 0 岁）。  
- **生命周期阶段**：`lifecycleStage(age)` → `0-12` | `13-22` | `23+`。

**规则注入：**  
- `getLifecycleRules(age, targetYear)` 生成规则文案。  
- **0–12 岁**：禁止「正式确定关系」「初恋」「婚姻」；情感类改述为「受长辈宠爱」「性格萌芽」「家庭氛围」；禁止「职场晋升」「创业成功」「独立投资」，改为「学业表现」「兴趣萌发」「家庭环境变动」；关注健康、家庭、基础性格。  
- **13–22 岁**：可谈朦胧好感、同伴关系；禁止「结婚」「订婚」；桃花类宜「人际缘分」「自我认知」；禁止职场/创业/独立投资表述，改为学业、竞赛升学、兼职实习、家庭经济变动；关注学业、同伴、自我意识、志向萌芽。  
- **23+ 岁**：可全面解读婚恋、事业、投资等。

**使用方式：**  
- `lifecycleCtx.常识过滤与年龄校验` 写入 **system prompt**；  
- `lifecycleCtx.目标流年`、`流年实岁`、`生命周期阶段` 写入 **user prompt**，要求模型严格遵循。

**实现位置：** `src/utils/lifecycle.js`；`App.jsx` 中 `createLifecycleInterceptor` 调用及 system/user 文案拼接。

### 2.3 决策明确性设计（Prompt 层面）

**当前实现：**  
- System prompt 强调：**技术底气**（第一段给出核心命理参数）、**丰富性与现实细节**（具体场景、行为、反应）、**禁止分点列举**、**自然段落长文**。  
- **没有** 单独条款强制对「去不去上海」等二选一决策 **直接给出倾向性建议**。  
- 决策明确性若需增强，可在 system 中追加类似：「面对具体选择类问题（如是否换工作、是否搬家），须在分析后给出明确倾向与理由，避免只做模糊描述。」

**实现位置：** `App.jsx` 内 `systemPrompt` 字符串。

### 2.4 流年判定逻辑（公历年份强绑定）

**设计原则：**  
流年判定逻辑采用**公历年份强绑定模式**，以确保与大众常识保持 100% 一致，避免算法歧义。废除所有基于立春或公历月份的跨年判定逻辑，改为直接按公历年份匹配流年干支。

**实现方式：**  
- 维护六十甲子周期与 1984 年（甲子年）锚点，按 `(公历年份 - 1984) % 60` 索引硬映射。  
- 示例：2025 年 → 乙巳；2026 年 → 丙午；2027 年 → 丁未。  
- 2026 年 1 月 1 日至 12 月 31 日之间的任何查询，流年结论统一为「丙午」。

**实现位置：** `src/utils/metaphysics.js` 内 `liunianFromGregorianYear`、`GAN_ZHI_CYCLE`；`calculationEngine.calculateBazi` 调用之，使用 `new Date().getFullYear()` 作为公历年份输入。

---

## 三、技术实现路径

### 3.1 技术栈

- **运行时 / 框架**：React 19、Vite 7  
- **构建**：Vite，`@vitejs/plugin-react`  
- **样式**：纯 CSS（无 Tailwind）。`index.css` 全局 + `App.css` 主应用，`input-underlined` 等在 `@layer components`  
- **命理计算**：`lunar-javascript`（八字、农历、节气）、`astronomy-engine`（印占太阳/月亮、恒星时、岁差等）  
- **请求**：`fetch`，无 axios 参与实际 API 调用  

### 3.2 API 请求封装与多轮对话

**封装逻辑（`src/api.js`）：**  
- `postChatJson(messages)`：`POST /v1/chat/completions`，`stream: false`，返回完整 JSON；含 try-catch 捕获网络异常。  
- `postChat(messages, { onChunk, onComplete, onError })`：`stream: true`，读 `response.body` 流，按 SSE `data:` 行解析 `choices[0].delta.content`，累积后 `onChunk` 增量、结束 `onComplete(fullText)`；错误统一 `onError`。

**多轮对话：**  
- **当前为单轮会话**。每次「开启合盘分析」仅发送：  
  - 模型选择：`[system, user]`（user = 问题原文）；  
  - 大师解析：`[system, user]`（user = 技术底稿 JSON + 生命周期摘要 + 用户问题 + 模型选择信息）。  
- **不** 保留历史对话、不追加多轮 `messages`。  
- 若后续要做多轮，需在 `App.jsx` 维护 `messages` 数组，在调用 `postChat` / `postChatJson` 时传入累计消息。

### 3.3 赞赏码模块：UI 与比例

**展示逻辑（`ResultDisplay.jsx`）：**  
- 仅在 `aiAnalysis` 存在且 **未在生成中**（`!isGenerating`）时渲染赞赏区。  
- 文案：感谢使用合盘、欢迎转发赞赏支持、助力更精准命理洞察。  
- 缩略图：`/image_ea0cb0.jpg`，`className="donationImage"`，`title="点击放大 / 长按保存"`，点击打开弹窗。

**比例与尺寸（`App.css`）：**  
- **容器**：`.donationQrCode` 仅 flex 居中，无固定宽高。  
- **缩略图**：`.donationImage` 为 `width: 235px`、`aspect-ratio: 1 / 1`、`object-fit: contain`，确保 1:1 比例下不变形。  
- **弹窗大图**：`.donationModalImage` 为 `max-width: 400px`、`aspect-ratio: 1 / 1`、`object-fit: contain`，同逻辑。

**点击放大与保存：**  
- 点击缩略图 → `donationModalOpen` 为 true，渲染 `donationModalOverlay` + `donationModal`。  
- 弹窗内：大图、关闭按钮（×）、「保存图片」按钮。  
- 「保存图片」：优先 `fetch` 图片 → blob → `URL.createObjectURL` → 创建 `<a download="赞赏码.jpg">` 并触发点击；失败则退化为新开标签 `target="_blank"`。  
- 遮罩点击或按 `Escape` 关闭弹窗（`useEffect` 监听 `keydown`）。

**实现位置：** `ResultDisplay.jsx`（赞赏区、弹窗、保存逻辑）、`App.css`（`.donationSection`、`.donationQrCode`、`.donationImage`、`.donationModal*`）。

---

## 四、未来迭代指南

在 **不改变现有架构** 的前提下，以下功能建议的扩展位置与方式：

### 4.1 联网搜索 A 股实时行情

- **数据来源**：新增后端接口或第三方 API（如券商、数据平台），前端只负责展示与触发。  
- **扩展点建议**：  
  - **`src/api.js`**：新增 `fetchA股行情(symbolList)` 等封装，或统一到 `api` 模块。  
  - **`App.jsx`**：若「问题中包含股票/代码」则走分支；在 `modelData` 或 `draft` 中注入行情摘要；或在 `userPrompt` 中追加一段「当前 A 股行情（某日）：…」。  
  - **意图分发**：在 `handleAnalyze` 中增加「股票/行情」类意图识别（关键词或 AI 子调用），决定是否请求行情接口。  
- **注意**：行情为实时数据，需考虑缓存、限频、错误兜底；若用 Node 中间层聚合，需相应部署与 env 配置。

### 4.2 导出 PDF 报告

- **实现方式**：在浏览器端用 `jsPDF`、`html2canvas` 或 `@react-pdf/renderer` 等，将 **结果区**（八字柱 + AI 解析 + 可选赞赏区）转为 PDF 并下载。  
- **扩展点建议**：  
  - **`ResultDisplay.jsx`**：增加「导出 PDF」按钮；或抽出 `ResultForPdf` 组件，保证与页面展示一致。  
  - **`App.jsx`**：若导出逻辑较复杂，可放在 `utils/exportPdf.js`，在 `ResultDisplay` 或 `App` 中调用。  
  - **样式**：打印/导出专用 CSS（如 `@media print` 或传给 `html2canvas` 的容器）可放在 `App.css` 或单独 `print.css`。  
- **依赖**：`npm install jspdf html2canvas` 或 `@react-pdf/renderer`，按选型引入。

### 4.3 小结

| 功能 | 建议扩展文件 |
|------|--------------|
| A 股实时行情 | `api.js`（请求封装）、`App.jsx`（意图分支、draft/prompt 注入） |
| 导出 PDF | `ResultDisplay.jsx`（按钮、导出触发）、`App.jsx` 或 `utils/exportPdf.js`（导出逻辑）、样式 |

以上均可在现有「单轮分析 → 底稿 → 流式解析 → 结果展示」主流程上做 **增量扩展**，无需重构核心链路。

---

*文档版本：与当前代码快照一致；若后续有架构或目录调整，请同步更新本文档。*
