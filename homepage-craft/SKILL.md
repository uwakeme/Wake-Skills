---
name: homepage-craft
description: |
  为开源项目生成优美的主页：扫描仓库（manifest、README、截图、git 元信息），
  产出一个可直接发布到 GitHub Pages 的单文件 HTML landing page（docs/index.html）。
  自动探测并编排已安装的设计类 skill（frontend-design / ui-ux-pro-max / superdesign）
  提升视觉质量——ui-ux-pro-max 出设计系统，frontend-design 管实现美感；
  一个都没装时退回内置设计基线（references/design-baseline.md），不阻塞主流程。
  生成后可选自动部署到 GitHub Pages（commit + push + gh 开启 Pages），先询问再动手；
  发布策略由用户决定：随 main 分支 + /docs 同提交同步，或隔离到独立 gh-pages 分支。
  部署成功后可选把公开地址回填进项目——README 挂一行链接、仓库 Website 字段填地址，
  两项分开让用户勾选，同样先问再做。

  触发："给项目生成主页"、"做一个 landing page"、"生成项目官网"、"GitHub Pages 首页"、
  "project homepage"、"把 README 变成网页"、"开源项目展示页"、"给我的库做个介绍页"、
  "把主页部署上线"（配合已生成的主页）、"主页地址加到 README"、"设置仓库 Website"。

  不要在以下情况使用：
  - 要写 / 改 README.md 本身（Markdown 文档，不是网页）→ 用 readme-craft（如已安装）；本 skill 只负责往 README 回填一行主页链接
  - 只要一张 README 顶部 banner 图 → 用 readme-banner（如已安装）
  - 通用前端开发或任意 UI 设计（不是"仓库 → 主页"这条流水线）→ 直接用 frontend-design 等设计 skill
  - 项目已有 VitePress / Docusaurus / MkDocs 文档站，且用户想往文档站里加页 → 按该框架惯例写
risk: safe
source: "self-authored"
---

# homepage-craft

把一个开源仓库变成一页拿得出手的主页：素材全部来自仓库本身（README、manifest、截图、git 元信息），产物是一个单文件 HTML，双击能开、推到 GitHub Pages 就能发布。视觉质量优先借力环境里已装的设计类 skill，本 skill 负责的是"仓库 → 内容 → 页面"这条流水线和发布可用性。

## 设计原则（贯穿整个 procedure）

| 原则 | 含义 | 反例 |
| --- | --- | --- |
| **内容真实** | 页面上一切事实（功能、数字、链接、截图）都来自仓库素材，拿不到的就不写 | 编造 "10k+ users"、放 stock 占位图、写仓库里不存在的功能 |
| **单文件零构建** | 一个 `index.html` 装下全部 CSS/JS，无 npm、无构建步骤，file:// 直接打开 | 产物需要 `npm install && build` 才能看 |
| **美感有出处** | 设计决策来自 companion skill 或内置基线，并在报告里说明用了哪条路径 | 不声明来源地随手套一个紫色渐变模板 |
| **发布即可用** | OG meta、favicon、JSON-LD、相对路径全配齐，推到 GitHub Pages 就是完成态 | 分享出去没有社交预览卡片；图片路径出了 docs/ 就 404 |

风格基线：**像一个头部开源项目的官网，不是像模板市场的 demo 页。**

---

## Inputs to collect

按需读取，不需要全部问用户：

- **项目路径**：默认当前工作目录；用户给 GitHub URL 时走远程模式（见 Step 2）
- **输出位置**：默认 `<project-root>/docs/index.html`（GitHub Pages 的 /docs 源约定）；`docs/` 被文档框架占用时改用 `homepage/index.html`（见 Failure handling）
- **页面语言**：默认跟随主 README 的语言，不问；用户指定了其他语言按用户的来
- **风格偏好**（可选）：用户主动说了（"暗色"、"极简"）就记录；没说且有 companion 设计 skill 时交给它决定；两者都没有时，从基线三方向里按项目类型选，不追问（见 Step 3）
- **部署意向**：不预设、不提前问——Step 7 生成完毕后再询问；用户一开始就明确说"部署到 GitHub Pages"的，Step 7 免询问直接走
- **发布策略**：同样在 Step 7 与部署意向一起问（A：main + /docs；B：独立 gh-pages 分支），不预设默认偏好；用户在需求里指定了（"走 gh-pages"、"别动 main"）就跳过询问
- **地址回填意向**：也不提前问——Step 8 拿到公开地址后一次性问（README 挂链接 / 仓库 Website 字段 / 两项都做 / 都不做），让用户自己勾选

---

## Procedure

### Step 1 — 扫描项目，收集素材

读取根目录列表和关键 manifest，确定 name、version、description、license、homepage/repository 字段。manifest 类型对照表与 readme-craft 一致（package.json / pyproject.toml / go.mod / Cargo.toml / pom.xml / Gemfile / composer.json / *.csproj）。

**git 元信息**（只读命令）：

```bash
git rev-parse --is-inside-work-tree   # 是否 git 仓库
git remote get-url origin             # 提取 <user>/<repo>，供仓库链接和 star 数用
git describe --tags --abbrev=0        # 最新 tag（供 version 展示）
```

**视觉素材扫描**（按优先级找，命中即记录路径）：

| 素材 | 常见位置 |
| --- | --- |
| logo / favicon | `logo.*`、`assets/`、`docs/`、`.github/`、`public/` |
| 截图 / demo GIF | README 里引用的图片、`docs/images/`、`screenshots/`、`.github/assets/` |
| 已有主页 | `index.html`、`docs/index.html`、`_config.yml`（Jekyll）、`docusaurus.config.*`、`mkdocs.yml` |

- README 里引用的图片**一定真实存在才可用**——引用前先验证文件在磁盘上（远程图片验证 URL 可达）
- 发现已有文档站配置（VitePress / Docusaurus / MkDocs / Jekyll）→ 记录下来，Step 6 决定输出位置时要避让

> 这是必做步骤——不读仓库就在主页上写功能介绍，几乎一定会编造。

### Step 2 — 提取页面内容

从 README + manifest + git 信息整理一份**内容清单**，页面上只允许出现清单里的东西：

| 内容项 | 来源 | 缺失时 |
| --- | --- | --- |
| 项目名 | manifest `name` → 目录名 | 问用户，不猜 |
| tagline | manifest `description` → README 首段 | 从 README 提炼一句，不编营销话术 |
| 核心功能 3–6 条 | README 的 Features 章节 | 从 Usage / API 章节归纳 |
| 安装命令 | README Installation / Quick Start | 按包管理器和 manifest 推断，标注"推断值" |
| 最小用法示例 | README Usage 代码块 | 没有就不放代码区，不手写伪示例 |
| 截图 ≤ 4 张 | Step 1 扫到的真实图片 | 全没有 → 纯 CSS/SVG hero，绝不放占位图 |
| 链接组 | repo、文档站、demo、包注册表（npm/PyPI/crates）、Releases | 只放真实存在的 |
| 数字（stars/version/license） | git tag、GitHub API、manifest | 拿不到就不展示，不留 `xxx` 占位 |

**语言**：跟随主 README（多语言 README 时跟随第一个/默认那个）。README 是中文就出中文页，英文就出英文页——主页和 README 语言打架是最常见的违和感来源。

**措辞**：把 README 的事实重写成页面语言（短句、动词开头、面向访客），但不添加 README 里没有的承诺。AI 上下文文件（AGENTS.md / CLAUDE.md）可以参考作者语气，敏感信息一律丢弃。

**远程模式**（用户给的是 GitHub URL 而非本地路径）：

1. 拉 `https://raw.githubusercontent.com/<user>/<repo>/HEAD/README.md`（失败依次试 main / master）
2. 拉 `https://api.github.com/repos/<user>/<repo>`（stars、license、topics、homepage 字段；未认证限流失败就跳过，相应内容不展示）
3. 图片一律用 raw.githubusercontent 绝对 URL（本地没有文件可拷）
4. 产物写到当前目录 `<repo>-homepage/index.html`，报告里说明"可整体拷入目标仓库 docs/ 发布"

### Step 3 — 设计系统：探测并编排 companion skill

这是视觉质量的关键一步。检查**本 session 的可用 skill 列表**（系统会注入 available skills；名字可能带插件命名空间前缀，如 `frontend-design:frontend-design`，按去掉前缀后的基础名匹配）：

| companion skill | 职责 | 命中后动作 |
| --- | --- | --- |
| **ui-ux-pro-max** | 出设计系统：风格、配色、字体搭配、landing 版式模式 | 用 Skill 工具加载，按它的流程为"开源项目主页"生成设计系统建议，把结果作为 Step 4 的 tokens 输入 |
| **frontend-design** | 管实现美感：写 HTML/CSS 时的美学决策与工艺标准 | 写页面前用 Skill 工具加载，Step 4 全程遵循其指导 |
| **superdesign** | 整页设计判断 | 同 frontend-design 的用法 |
| **都没装** | 内置基线兜底 | 读 `references/design-baseline.md`，按项目类型选风格方向 |

**组合规则**：

- ui-ux-pro-max 和 frontend-design **同时命中就同时用**——前者决定"长什么样"（design tokens + 章节建议），后者管"怎么写得好看"（实现时的排版、层次、细节工艺），职责不冲突
- 同类多个命中（frontend-design 和 superdesign 都装了）取一个即可，优先 frontend-design
- 环境没有 Skill 工具时，退回按常见安装路径直接读它的 SKILL.md 并遵循（`~/.agents/skills/`、`~/.claude/skills/`、`~/.mavis/skills/`、插件缓存目录）
- companion skill 加载失败或执行报错 → 降级到内置基线，报告里说明原因，**不阻塞主流程**

**记录美感来源**（companion 名称 + 它给的关键决策，或基线方向 A/B/C），Step 6 报告要用。

### Step 4 — 生成单文件 HTML

按 Step 3 的设计系统和 Step 2 的内容清单写页面。章节选择、HTML 骨架、必备 meta、复制按钮等具体规范见 **`references/page-anatomy.md`**；走内置基线时的风格方向和反模板化规则见 **`references/design-baseline.md`**。

硬约束（无论美感来源是哪条路径都适用）：

- 单文件：CSS 内联 `<style>`，JS 只允许少量原生脚本（复制按钮、平滑滚动、滚动渐显），无框架无构建
- 外部依赖最多一项：Google Fonts（必须带系统字体 fallback，断网时页面不塌）
- 响应式：375px / 768px / 1440px 三档不破版；图片 `max-width: 100%`
- `<head>` 配齐：title、description、OG + Twitter card、内联 SVG favicon（data URI）、JSON-LD（SoftwareApplication）
- 安装命令区块带一键复制按钮
- 动效克制：只用 CSS transition，尊重 `prefers-reduced-motion`；不写视差滚动、粒子背景这类重 JS 效果
- 图片路径：拷进 `docs/assets/` 用相对路径，或用 raw.githubusercontent 绝对 URL——GitHub Pages 从 docs/ 发布时 `../assets/x.png` 是 404

> 页面好不好，七成在"少即是多"：章节宁少勿滥，每屏一个视觉重点。companion skill 给的建议和硬约束冲突时，以硬约束为准（它们是发布可用性的底线）。

### Step 5 — 视觉自检

**有浏览器工具**（browser-use / web-gui-tester 等，检查本 session 可用工具）：

1. 打开页面截图：浏览器工具不支持 `file://` 时（应用内浏览器普遍如此），先起 `python -m http.server -d docs 8000`，打开 `http://127.0.0.1:8000/`
2. 检查：hero 区完整、无横向滚动条、图片全部加载、复制按钮点击生效、无占位文本残留
3. 把视口缩到手机宽度（约 390px）再截一张，确认不破版；横向溢出常见元凶是 grid/flex 子元素的 `min-width: auto` 被 nowrap 内容撑开——给该子元素补 `min-width: 0`、轨道用 `minmax(0, 1fr)`
4. fullPage 拼接截图在 sticky 头部、平滑滚动下易出伪影（分段重复、内容缺失——是捕获问题不是页面问题）；存疑时改用滚动锚点逐段截视口图核对
5. 发现问题回 Step 4 修，修完复检

**无浏览器工具**：按 `references/page-anatomy.md` 末尾的自检清单逐项过——grep 占位符残留（`TODO`、`xxx`、`YOUR-`、`lorem`）、核对引用的资源路径真实存在、检查标签配对。

### Step 6 — 写入并报告

1. **输出位置**：默认 `<project-root>/docs/index.html`；`docs/` 被文档框架占用（Step 1 检出 mkdocs.yml / docusaurus.config.* 等且 docs/ 是其内容目录）→ 写 `homepage/index.html` 并在报告里说明
2. 已有同名文件 → 先备份到**发布目录之外**：`<project-root>/.homepage-backup/<文件名>.<YYYYMMDD-HHMMSS>.bak`（`docs/` 会被 GitHub Pages 整目录发布，备份留在里面等于把旧主页一起公开）；备份目录不提交，同名备份已存在就换时间戳，绝不覆盖旧备份
3. 页面引用的本地图片拷贝到 `docs/assets/`（与 index.html 同级），README 原引用不动
4. 输出报告：

   ```
   已生成主页: docs/index.html（X KB + assets/ N 张图）
   美感来源: <companion skill 名称及关键决策 | 内置基线方向 B（清爽编辑风）>
   章节: Hero / Features / Quick Start / Screenshots / Footer
   本地预览: python -m http.server -d docs 8000
   ```

5. **不静默 commit / push**——随即进入 Step 7 询问部署意向；用户拒绝部署时，在报告里补一句建议的提交说明和手动发布路径（GitHub → Settings → Pages → Source 选 /docs）

### Step 7 — 部署到 GitHub Pages（可选，先问后动手）

部署是外向操作（推代码、改仓库设置），**必须先询问**；只有用户在需求里明确说了"部署"、"发布上线"才免询问直接走。

**前置条件检测**（按顺序查，决定询问时给哪些选项）：

| 条件 | 检测方式 | 不满足时 |
| --- | --- | --- |
| 产物在 `docs/index.html` | Step 6 的实际输出位置 | 输出在 `homepage/`（docs 被文档框架占用）或远程模式 → 自动部署不适用，只给手动指引 |
| git 仓库且 remote 是 GitHub | Step 1 的 `git remote get-url origin` 提取出 `<user>/<repo>` | 非 git / 非 GitHub → 跳过自动部署；GitLab 等提示对应平台的 Pages 手动步骤 |
| `gh` CLI 已安装且已登录 | `gh auth status`（退出码非 0 即不满足） | 降级为"只 commit + push"，Pages 开关给网页操作路径 |

**询问 1 — 部署意向**（优先用 `ask_user` 工具，环境没有该工具时在回复里列出选项问一次）：

```yaml
question: "主页已生成，要部署到 GitHub Pages 吗？"
options:
  - 自动部署（commit + push + 开启 Pages，推荐）
  - 只 commit + push（Pages 我自己在网页上开）
  - 不部署（文件我自己处理）
# gh 不可用时第一个选项换成"只 commit + push"，并说明原因
```

**询问 2 — 发布策略**（仅在选择部署后问；两种都合法，把取舍说给用户听，不替用户拍板）：

```yaml
question: "主页放哪里发布？两种策略各有适用场景。"
options:
  - 随 main 分支 + /docs 目录（推荐）
  - 独立 gh-pages 分支（main 只留源码）
```

一句话取舍（询问时附上）：**没有构建步骤、希望主页随仓库内容同 commit 同步**选前者；**要求 main 纯净只放源码、或将来打算上 CI 自动生成主页**选后者。

**策略 A 流程（main + /docs）**：

1. **commit**：只 `git add` 本次生成的文件（逐个列出 `docs/index.html`、`docs/assets/` 下实际拷贝的图片）——**绝不 `git add -A` / `git add .`**，用户工作区里其他未完成的改动不属于这次提交。提交说明风格跟随目标仓库已有提交（如 `docs: add project homepage`）
2. **push**：`git push origin <当前分支>`——绝不 `--force`、绝不自动 pull/rebase；被拒（落后远端、分支保护）就停下报告原因，由用户决定怎么处理
3. Pages 源 = `<当前分支>` + `/docs`（开启方式见下方"开启 Pages"）

**策略 B 流程（独立 gh-pages 分支）**：

发布拷贝进独立 gh-pages 分支，**全程用 git worktree 在临时目录操作，绝不切换用户工作区的分支**：

1. 本地 `docs/index.html` 保留为**预览副本**（不提交进 main，报告里说明它的角色）
2. **先检测远端 gh-pages，再决定检出还是建孤立分支**；本地分支状态不能代替远端检测：

   ```bash
   git ls-remote --exit-code --heads origin gh-pages
   # 退出码 0：远端已有 gh-pages；2：远端确实没有；其他错误：停下报告，不能当作不存在
   ```

   - 远端已有 → 先 fetch，再检出：

     ```bash
     # 用普通 fetch：显式 refspec（gh-pages:refs/remotes/origin/gh-pages）在远端分支被重写后
     # 会因非快进被拒；普通 fetch 走默认 refspec，会强制更新 origin/gh-pages 跟踪引用
     git fetch origin gh-pages
     # 本地已有 gh-pages：git worktree add .pages-tmp gh-pages
     # 本地没有 gh-pages：git worktree add -b gh-pages .pages-tmp origin/gh-pages
     ```

   - 远端没有 → 建孤立分支；若本地已有同名分支，停下询问，不擅自重建：

     ```bash
     git worktree add --detach .pages-tmp HEAD
     git -C .pages-tmp switch --orphan gh-pages
     ```

3. 把 `docs/index.html` 拷为 `.pages-tmp/index.html`（分支根目录），图片拷到 `.pages-tmp/assets/`；孤立分支首次提交时 worktree 里残留的旧文件都是未跟踪状态，**只 add 拷贝进去的文件**
4. 在 worktree 内 commit（如 `docs: publish project homepage`）→ `git push origin gh-pages`——绝不 `--force`；分支已存在且落后远端被拒时停下报告
5. `git worktree remove --force .pages-tmp`
6. Pages 源 = `gh-pages` + `/`

**开启 Pages**（两策略通用，gh api，先查再动，保证幂等）：

```bash
gh api repos/<user>/<repo>/pages        # 200 = 已开启；404 = 未开启
gh api repos/<user>/<repo>/pages -X POST -f 'source[branch]=<分支>' -f 'source[path]=<路径>'
# 策略 A：<分支>=当前分支，<路径>=/docs；策略 B：<分支>=gh-pages，<路径>=/
```

- 未开启（404）→ POST 创建
- 已开启且源与本次策略一致 → 无需操作，push 完等构建即可
- 已开启但**源不同**（包括 A/B 策略互切）→ **停下来问用户**——切换源会顶掉现有站点，不能替用户决定

**等构建与报告**（两策略通用）：`gh api repos/<user>/<repo>/pages/builds/latest --jq .status` 约 15 秒轮询一次、最多 2 分钟；超时未 built 先给 URL 注明"构建中"。报告含公开 URL、构建状态、commit hash、**所用发布策略**；仓库已有自定义域名的沿用，不碰域名设置。

**公开 URL 以 Pages API 返回的 `html_url` 为准**（`gh api repos/<user>/<repo>/pages --jq .html_url`），别自己拼 `https://<user>.github.io/<repo>/`——账号级或仓库级自定义域名（例如 `https://www.uwakeme.top/<repo>/`）都和它不一致，拼出来的地址打不开。这个地址同时是 Step 8 回填要用的地址。

**降级分支**：

- 用户选"只 commit + push"或 gh 不可用 → 按所选策略执行 commit/push 部分，附网页开启路径：`Settings → Pages → Build and deployment → Source: Deploy from a branch → <分支> + <路径>`（策略 B 还需先在本地完成 worktree 推送，或说明手工步骤）
- 连 push 条件都不满足（无 remote、无写权限）→ 停在 commit，报告手动步骤
- 用户选"不部署" → 什么都不做，报告里给建议的提交说明
- 策略 B 下 worktree 创建失败（磁盘 / 权限）→ 停下报告失败原因并询问用户如何处理；不得静默回退策略 A

### Step 8 — 回填主页地址（可选，先问后动手）

主页部署完，地址只躺在 GitHub Pages 上：README 里没有入口，仓库首页 About 区也没有链接，别人看到仓库得自己拼 URL。回填就是把地址送到用户真正会看的地方。两项都是对外可见的仓库改动，所以**先问后动手**。

**拿准地址**：用 Step 7 拿到的 Pages `html_url`（见上）。用户自己部署在别处（Vercel / Netlify / 自建域名）就用用户给的地址。拿不到任何公开地址 → 跳过本步并说明"没有可回填的地址"；远程模式（产物在 `<repo>-homepage/`，不属于目标仓库）同样跳过。

**询问**（一次问完，不拆成两轮；优先用 `ask_user` 工具，环境没有该工具时在回复里列选项问一次）：

```yaml
question: "主页已上线：<url>。要不要把地址回填进项目？"
options:
  - 两项都做：README 挂链接 + 仓库 Website 字段（推荐）
  - 只在 README 挂链接
  - 只设仓库 Website 字段
  - 都不做
```

推荐"两项都做"的理由要说给用户听：README 链接给读文档的人，Website 字段给逛仓库的人，覆盖的是两种场景，而各自都只改一行 / 一个字段。

**回填 A — README 挂链接**：

- 目标文件：主 `README.md`（多语言仓库用主 README；用户指定了别的文件就按用户的）
- 仓库没有 README → 跳过这一项，报告"仓库没有 README，写 README 是 readme-craft 的活"
- 插入位置（按顺序找，命中即用）：
  1. 标题（H1）正下方的**徽章行**（连续含 `img.shields.io` / `badge` / `<img` 的行）→ 追加到徽章行末尾
  2. 否则插到 H1 正下方（空一行 + 链接行）
  3. 没有 H1 → 插到文件最开头
- 插入内容：
  - 有徽章行 → 追加同风格 shields 徽章：`<a href="<url>"><img src="https://img.shields.io/badge/Homepage-online-<color>?style=flat-square" alt="Homepage"></a>`（`<color>` 换成 shields 支持的颜色名，如 `brightgreen`；徽章文案用英文：shields 路径对非 ASCII 不稳，中文 README 里混一枚英文徽章是常态）
  - 无徽章行 → 插一行 Markdown 链接，文案跟随 README 主语言：中文 `[在线主页](<url>)`，英文 `[Homepage](<url>)`
- **幂等**：插入时在该行末尾加一个不可见的 HTML 注释 `<!-- homepage-craft:homepage -->`。重跑时先搜这个标记——命中就**原地替换那一行的地址**，绝不追加第二行；没有标记但正文里已经出现同一个 URL，同样算已加过，不重复插
- 提交：README 改动**单独一次 commit**（只 add 这一个 README 文件，绝不 `git add -A`），说明跟随仓库风格（如 `docs: link project homepage in README`），随后 push 当前分支；push 被拒就停下报告，改动原样留在工作区

**回填 B — 仓库 Website 字段**：

- 前置：gh 已登录、remote 是 GitHub（Step 7 已检测；gh 不可用就只给网页路径）
- 先读现值：`gh api repos/<user>/<repo> --jq .homepage`
  - 空 → 直接设
  - 与目标地址相同 → 不用动，报告"已经是这个地址"
  - **已有别的值 → 停下问用户**：这字段可能本来就指着应用自己的域名（和 Pages 无关），覆盖会顶掉用户已有的入口，不能替他决定
- 设值：`gh repo edit <user>/<repo> --homepage "<url>"`
- 回读验证：`gh api repos/<user>/<repo> --jq .homepage` 应等于目标地址
- gh 不可用 → 给网页路径：**仓库主页右侧 About 区的齿轮图标 → Edit repository details → Website 字段 → Save changes**（这个字段不在 Settings 页里，找错地方的人不少）
- 权限不足（403）→ 报告需要仓库写权限，让用户自己改

**报告**：两项分别写清做了什么、或为什么跳过；README 那一项额外说明插入位置与形态。

---

## Output contract

- 单文件 `docs/index.html`（远程模式为 `<repo>-homepage/index.html`），HTML 本体 ≤ 200KB，超出需在报告说明原因
- file:// 双击可开，推上 GitHub Pages（/docs 源）即发布完成态，无需任何构建
- OG / Twitter meta、favicon、JSON-LD 齐全；分享出去有社交预览卡片
- 页面内容 100% 来自仓库真实素材；拿不到的数据不展示、不留占位
- 375px / 768px / 1440px 三档响应式不破版
- 报告注明美感来源（哪个 companion skill 或哪条基线方向）
- 部署成功后按用户勾选回填地址：README 挂一行链接（带 `<!-- homepage-craft:homepage -->` 标记，重跑原地更新不重复插）、仓库 Website 字段填同一地址；两项都先问再做，Website 字段已有别的地址时停下问用户而不是覆盖
- 选择部署时：commit 只含本次生成的文件，push 成功后按用户所选发布策略开启 Pages（A：页面随 `docs/` 进当前分支提交；B：发布拷贝在 gh-pages 分支根，本地 `docs/index.html` 仅作预览、不进 main 提交），并报告公开 URL；任何一步失败都停在原地说明原因——绝不 force push、绝不静默切换已有的 Pages 源、绝不动用户没让动的仓库设置

---

## Failure handling

| 情况 | 处理 |
| --- | --- |
| 推断不出项目名（无 manifest、目录名无意义） | 问用户，不猜 |
| 无 README 且无 manifest | 请用户给一句话介绍 + 安装方式，只出最小可行版（hero + quick start + 链接） |
| 非 git 仓库 | 跳过 stars / repo 链接 / tag，相关区块不展示 |
| 一张截图都没有 | 纯 CSS/SVG 构成 hero 视觉，绝不放 stock 图或占位图 |
| README 引用的图片文件实际不存在 | 该图不上页面；报告里列出失效引用 |
| `docs/` 被文档框架占用 | 写 `homepage/index.html`，报告说明发布方式改为对应框架或根目录 |
| 已有 `docs/index.html` | 备份后覆盖（时间戳规则同 Step 6），明确告知用户 |
| companion skill 命中但加载 / 执行失败 | 降级内置基线，报告说明，不追问不阻塞 |
| 远程模式 raw README 拉取失败 | 依次试 main / master 分支；都失败请用户粘贴 README |
| GitHub API 限流（未认证 60 次/时） | 跳过 stars 等动态数字，页面只放静态可得内容 |
| 用户要"多页官网 / Next.js 版主页" | 超出本 skill 边界：说明单文件定位，建议直接用 frontend-design 做通用前端开发 |
| 页面 HTML 超 200KB | 先查是否误把大图 base64 内联——图片改为文件引用；仍超则精简章节并说明 |
| 同意部署但 `gh` 未安装 / 未登录 | 降级为"只 commit + push"，附网页开启 Pages 的步骤，提示 `gh auth login` 可解锁全自动 |
| push 被拒（落后远端 / 分支保护） | 停下报告原因，不 force push、不自动 pull rebase，由用户处理 |
| 仓库已有 Pages 且源不同 | 询问后再决定，绝不静默切换（会顶掉现有站点）；A/B 策略互切同此处理 |
| 策略 B 的远端 gh-pages 检测失败（网络 / 权限等，并非明确不存在） | 停下报告，不把检测失败当作远端无分支，也不擅自新建孤立分支 |
| 策略 B 下 worktree 创建失败（磁盘 / 权限） | 停下报告失败原因并询问用户如何处理；不得静默回退策略 A |
| 策略 B 下 gh-pages 已存在且落后远端、push 被拒 | 停下报告，不 force push；提示用户先同步该分支 |
| remote 不是 GitHub（GitLab / 自建） | 跳过自动部署，给对应平台的 Pages 手动指引 |
| 产物不在 `docs/`（框架占用 / 远程模式） | 自动部署不适用，报告说明手动发布方式 |
| 工作区有用户未提交的其他改动 | 只 add 本次生成文件，绝不 `git add -A` / `git add .`；改动原样留在工作区 |
| Pages 构建超时（> 2 分钟） | 先给 URL 注明"构建中"，不反复重试刷 API |
| 拿不到公开地址（没部署且用户没给地址） | 跳过 Step 8，报告"没有可回填的地址" |
| 仓库没有 README | 跳过 README 回填，Website 字段照做 |
| README 里已经有同一地址 | 不重复插入，报告"已存在" |
| 仓库 Website 字段已有别的地址 | 停下问用户，不覆盖（那多半是用户自己应用的域名） |
| gh 不可用 / 权限不足（403） | 回填 B 降级为网页操作路径，只做 README 回填 |

---

## Examples

**输入**：本地 Node 库，README 英文、有 3 张截图，环境装了 frontend-design 和 ui-ux-pro-max

**操作**：扫描 manifest + README + git → 内容清单（英文）→ ui-ux-pro-max 出设计系统（如：Glassmorphism + 蓝紫配色 + Inter/Space Grotesk）→ 加载 frontend-design 后写单文件页面 → 浏览器截图自检 → 写 `docs/index.html`，拷 3 张截图进 `docs/assets/`

**输出**：`docs/index.html`（约 40KB）+ `docs/assets/`（3 张图）；报告注明美感来源两个 companion skill；附 GitHub Pages 开启步骤

**输入**：用户给 `https://github.com/foo/bar`，本地没有代码，环境无任何设计 skill

**操作**：远程模式拉 README + API → 基线按项目类型选方向（CLI 工具 → 暗色科技风）→ 图片用 raw URL → 写 `bar-homepage/index.html` → 无浏览器工具，走清单自检

**输出**：`bar-homepage/index.html` 单文件；报告说明可整体拷入目标仓库 `docs/` 发布，美感来源为内置基线方向 A

**输入**：Python 教程仓库，README 中文，用户说"要极简白底的感觉"

**操作**：用户风格偏好直接映射基线方向 B（清爽编辑风）→ 中文页面 → 章节从简（hero + 学习内容 + 快速开始 + 链接）

**输出**：`docs/index.html` 中文极简页；报告注明"用户指定风格，基线方向 B"

**输入**：主页生成后用户选择"自动部署"；remote 是 GitHub，`gh` 已登录，仓库没开过 Pages

**操作**：`git add docs/index.html docs/assets/`（逐个列出，不带工作区其他改动）→ commit（`docs: add project homepage`，风格随仓库）→ push 当前分支 → `gh api` GET pages 得 404 → POST 开启（当前分支 + /docs）→ 轮询构建至 built

**输出**：报告 `https://<user>.github.io/<repo>/` 已上线 + commit hash + 构建状态

**输入**：主页生成后用户选择"自动部署"，但仓库已有一个从 gh-pages 分支发布的 Jekyll 站

**操作**：commit + push 照常 → GET pages 发现源是 `gh-pages` + `/` → **停下询问**是否切换（切换会顶掉现有站点）→ 用户说"别动" → 只报告 push 完成，Pages 保持原样

**输出**：新主页已在仓库 `docs/` 里（随 push 上远端），现有站点不受影响；报告说明原委

**输入**：用户选择自动部署，并在询问 2 里选"独立 gh-pages 分支"，理由是要保持 main 只放源码

**操作**：`git ls-remote --exit-code --heads origin gh-pages` 检测远端 → 远端不存在且本地无同名分支时，`git worktree add --detach .pages-tmp HEAD` → worktree 内 `switch --orphan gh-pages` → 拷贝 `docs/index.html` 为分支根 `index.html` → 只 add 该文件 → commit + push origin gh-pages → `worktree remove --force` → gh api 开启 Pages（gh-pages + /）→ 轮询构建。若远端已有 gh-pages，则先 fetch 再检出现有分支，不建孤立分支

**输出**：站点源为 gh-pages 分支；main 未新增任何页面文件，本地 `docs/index.html` 保留为预览副本（报告注明）；公开 URL 照常给出

**输入**：用户选择策略 B，但临时 worktree 因磁盘或权限问题创建失败

**操作**：停下报告失败原因并询问用户如何处理，不静默改成策略 A

**输入**：主页部署完成，Pages 返回 `html_url` = `https://www.uwakeme.top/foo/`（账号级自定义域名，不是 `<user>.github.io`）；用户在回填询问里选了"两项都做"

**操作**：地址取自 Pages API 的 `html_url`，不自己拼 → README 主文件 H1 下方有 shields 徽章行 → 行末追加一枚 Homepage 徽章并带 `<!-- homepage-craft:homepage -->` 标记 → 只 add 这一个 README 文件提交（`docs: link project homepage in README`）并 push → 读 `gh api repos/<user>/<repo> --jq .homepage` 得到空值 → `gh repo edit <user>/<repo> --homepage "<url>"` → 回读验证相等

**输出**：报告两项都完成；README 的插入位置是 H1 下方徽章行末尾，仓库 Website 字段回读等于目标地址

---

## 与相邻 skill 的边界

| 想要…… | 用什么 |
| --- | --- |
| 仓库 → 单文件主页 / GitHub Pages landing page | **homepage-craft**（这个 skill） |
| 把已部署的主页地址回填进 README / 设仓库 Website 字段 | **homepage-craft**（这个 skill，Step 8） |
| 标准化、人性化的 README.md（Markdown） | `readme-craft`（如已安装） |
| 只出 README 顶部 banner 图 | `readme-banner`（如已安装） |
| 通用 UI / 前端开发，不是"仓库 → 主页"流水线 | `frontend-design` / `ui-ux-pro-max` / `superdesign` 直接使用 |
| 往已有 VitePress / Docusaurus 文档站里加页面 | 按对应框架惯例写，不用本 skill |

---

## Windows (win32) platform notes

流程型 skill：扫描、读取、写 HTML、拷贝图片全用 Read / Write / Glob / Grep 工具，无平台差异。shell 用于 git 只读检测、可选的本地预览（`python -m http.server -d docs 8000`，python 不可用时提示用户直接双击 index.html）和 Step 7 的可选部署（`git add/commit/push`、`git worktree` 与 `gh api`，均为跨平台命令，Git Bash / PowerShell 通用；gh 未安装时按 Step 7 降级）。浏览器自检用 `file:///D:/...` 形式的绝对 URL（正斜杠）。拷贝图片到 `docs/assets/` 属于文件操作，用工具完成，不依赖 shell 命令。
