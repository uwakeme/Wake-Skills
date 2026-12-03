# Wake-Skills

<p align="center">
  <img src="./assets/banner.svg" alt="Wake-Skills — 个人 skill 仓库，一套 skill 适配 Mavis 与 ZCode" width="100%">
</p>

个人 skill 仓库，一套 skill 同时适配两种格式：**Mavis skill**（每个 skill 一个目录，遵循 `mavis skill install <git-url>` 的标准约定）和 **ZCode 插件**（每个 skill 都带 `.claude-plugin/plugin.json` 清单，整个仓库可作为一个 ZCode 插件市场添加）。

> **Mavis** 是 MiniMax 出品的 self-hosted multi-agent runtime。skill 是给 agent 加能力的最小单元——一个 `SKILL.md` 加几份 `references/*.md` 就够了。

## 当前 skill

### [readme-craft](./readme-craft) `v0.3.1`

生成标准化、GFM 规范、人性化措辞的 README.md。可以读项目根目录的 `AGENTS.md` / `CLAUDE.md` 作为补充上下文。默认依据项目自动生成一张顶部 banner（手写 SVG 永远可行；环境里有生图工具时也可走位图路径）并嵌入 README。需要多语言时，主 README 之外再按 BCP-47 生成 `README.<lang>.md`（标题 key、徽章 URL 等按翻译规则保留）。

覆盖 5 种项目类型：library / CLI / web-app / API / tutorial；带 6 份 reference（`templates.md` 写模板、`gfm-syntax.md` 管语法、`humanizer-rules.md` 防 AI 味、`banner.md` 管 banner 生成、`screenshots.md` 管界面截图拍摄、`i18n.md` 管多语言翻译）。

web-app / tutorial 类项目还会自动驱动浏览器拍下界面的真实截图：自己拉起 dev server、渲染页面、出多张候选交你挑，选中的落进 `assets/screenshots/` 并嵌入 README 的 Screenshots 章节。拍不到就跳过，不影响 README 其余部分。

触发词：`生成 README`、`写一份 README`、`补项目文档`、`readme 怎么写`、`我的项目需要一个 README`、`新项目初始化 README`、`完善项目说明`、`生成项目截图`、`README 里放界面截图`、`给项目拍截图`。

### [article-valuator](./article-valuator) `v0.1.0`

评估一篇文章值不值得读/学。输入链接（自动抓取正文，含微信公众号反爬兜底策略）或粘贴文本，按 **深度与信息密度 / 可操作性 / 新颖度与时效 / 相关性** 四维打分（各带一句原文证据），输出 10 分制总分 + 明确结论（精读/浏览/跳过）+ 理由，可选继续生成内容摘要 / 亮点与槽点 / 阅读指南。

触发词：`帮我看看这篇文章值不值得读/学`、`评估一下这个链接`、`这个文章有价值吗`、`这篇文章值得花时间吗`、`帮我分析一下这篇的含金量`、`看看要不要收藏这篇`。

### [readme-banner](./readme-banner) `v0.2.1`

为 GitHub README 顶部生成 hero / banner 图。三条生成路径：让 LLM 直接写干净的 SVG 代码（首选，体积小、可二次编辑）、用图像 AI（Midjourney / DALL-E / SDXL）出位图再矢量化、图像 AI 出底图再叠 SVG 动效层。产物分静态与带 CSS 动画两种形态——动效走 SVG 内嵌 `@keyframes`，GitHub README 会真的播，不播的首帧也仍是完整可用的图。生成前用一次问卷问清「生成几张」和「全静态 / 全动态 / 混合」，混合时按对位交替分配候选。带 4 份 reference：`prompt-svg.md` / `prompt-image.md` / `design-spec.md` / `motion.md`（动效专项：keyframes 模板、svgo 安全配置、无头验证方法）。

触发词：`生成 README banner`、`做个项目 banner`、`README 顶部图`、`SVG banner`、`hero 图`、`生成动态 banner`、`会动的 banner`、`带动画的 README 顶部图`。

### [changelog-craft](./changelog-craft) `v0.1.1`

维护符合 [Keep a Changelog 1.1.0](https://keepachangelog.com/zh-CN/1.1.0/) 规范、说人话的 CHANGELOG.md。双模式：提交时逐笔判定改动是否值得写一条（追加进 `Unreleased` 段、随同一次 commit 提交），发版时把 `Unreleased` 归段成新版本并对照 git log 补漏。纯写作边界——不碰 tag、不碰发布。

触发词：`生成 CHANGELOG`、`写 changelog`、`更新更新日志`、`这个版本改了啥`、`整理 release notes`、`提交前更新 CHANGELOG`、`这次提交也维护 CHANGELOG`。

### [homepage-craft](./homepage-craft) `v0.3.1`

为开源项目生成优美的主页：扫描仓库（manifest、README、截图、git 元信息），产出单文件 HTML landing page（默认 `docs/index.html`，推上 GitHub Pages 即发布）。内容 100% 来自仓库真实素材，不编造数字和占位图。核心特性是**编排已安装的设计类 skill**——探测到 `ui-ux-pro-max` 就用它出设计系统、`frontend-design` / `superdesign` 管实现美感，一个都没装时退回内置设计基线（三风格方向 + 反 AI-slop 清单）。生成后可经用户确认**自动部署到 GitHub Pages**（commit + push + `gh` 开启 Pages；gh 不可用时降级为只推代码并给出手动开启步骤）；**发布策略由用户决定**：随 main 分支 + `/docs` 同提交同步，或把发布拷贝隔离到独立 `gh-pages` 分支（git worktree 操作，不碰工作区）。上线之后还能**把地址回填进项目**：README 挂一行链接，仓库 Website 字段填上主页地址，两项分开让用户自己勾选。README 那行带一个不可见标记，以后重跑是原地改地址，不会再插第二行。带 2 份 reference：`page-anatomy.md` 管章节结构与自检、`design-baseline.md` 管兜底美学。

触发词：`给项目生成主页`、`做一个 landing page`、`生成项目官网`、`GitHub Pages 首页`、`project homepage`、`把 README 变成网页`、`开源项目展示页`、`给我的库做个介绍页`、`把主页部署上线`、`主页地址加到 README`、`设置仓库 Website`。

### [review-brief](./review-brief) `v0.2.3`

改完代码要交给另一个 agent 复查时，用它把这次工作沉淀成一份自包含的审查简报：长任务会先回查会话最早的原始消息再总结需求（压缩摘要只当索引，不冒充用户原话），原始需求与验收标准（用户原话逐字引用，agent 推断的内容单独标注）、bug / 问题的现象、复现、根因与修复思路、本次变更范围（未提交变更或确认过的提交区间，附审查方可以直接执行的 diff 命令与实现方自测记录）、按需求符合性 / 潜在 bug / 影响面三个维度拟好的具体审查要点。文档开头写明审查路线、审查前状态核对方法和输出要求，拿到文件的 agent 不需要任何对话上下文就能开始审；审查方不在同一工作区时，可另存 patch 一起交接。生成后的回复里会附一段填好实际路径与范围的审查 prompt，复制给审查 agent 即可。

触发词：`生成审查简报`、`总结本次修改`、`交接给另一个 agent 审查`、`审查交接`、`改完了整理给审查`、`交给另一个 AI 复查`、`写一份 review brief`、`review brief`、`这个改动帮我出一份复查清单`。

## 安装

### 作为 ZCode 插件市场

本仓库同时是一个 ZCode 插件市场（marketplace manifest 在 `.claude-plugin/marketplace.json`），在 ZCode 里添加插件市场时填入仓库地址即可：

```
https://github.com/uwakeme/wake-skills.git
```

添加后上述每个 skill 都可以按插件独立安装（清单在各目录下的 `.claude-plugin/plugin.json`）。

### 作为 Mavis skill 仓库

全局安装（所有 agent 可见）：

```powershell
# 整个仓库
mavis skill install https://github.com/uwakeme/wake-skills

# 只装 readme-craft
mavis skill install https://github.com/uwakeme/wake-skills/tree/main/readme-craft
```

指定 agent：

```powershell
mavis skill install https://github.com/uwakeme/wake-skills -a <agent-name>
```

安装后**下一个 session** 即可使用，daemon 不需要重启。

## 仓库约定

每个 skill 一个目录，结构如下：

```
<skill-name>/
├── .claude-plugin/
│   └── plugin.json    # ZCode 插件清单（skills: "." 指向本目录）
├── SKILL.md           # 必备，frontmatter 含 name / description
└── references/        # 可选，详细参考（按需回查，不进主 context）
```

开发一个新 skill 时：

1. 用 `mavis skill create <name> -a <agent> --file ./SKILL.md` 起骨架，或手写
2. 跑 `node <skill-creator>/scripts/lint-skill.js <dir>` 验证
3. 写一两个真实项目验证效果，再考虑发布

### 新增 skill 后不用手改主页

主页和上面这份 skill 列表都从 `.claude-plugin/marketplace.json` 自动生成。登记完 marketplace、跑一条命令即可：

```powershell
npm run build   # 重新生成 docs/skills.json + 主页 meta + README 的版本号与触发词行
```

跑完主页会多出一个 skill 卡片，点开能看到它的描述、触发词、references 清单和可直接复制的安装命令。`npm run check` 是对应的漂移检测，改完 skill 忘了 build 会退出码 1 提醒你。`npm test` 跑单元测试。

主页数据在构建时已经内联进 `docs/index.html`，双击直接打开就能看到完整列表，不用起服务。发布到 GitHub Pages 时同理，直接把 `docs/` 推上去即可。

### Git 工作流

本仓库单人维护，**直接在 `main` 分支上改**，不开特性分支。agent 的完整操作约定见 [AGENTS.md](./AGENTS.md)。

## License

[MIT](./LICENSE) — 自由使用、修改、分发、商用，保留版权声明即可。
