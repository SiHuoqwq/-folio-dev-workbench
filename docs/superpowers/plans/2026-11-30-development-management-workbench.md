# 开发管理工作台实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个面向多个项目的开发管理工作台，提供项目总览、阶段流程、任务问题、AI 协作记录和单项目全过程展示。

**Architecture:** 使用 React + TypeScript + Vite 构建单页应用。用明确的数据模型描述项目、阶段、任务、问题、AI 协作、工具和活动记录，用本地状态和 localStorage 保存第一版数据。页面采用项目总览、项目详情和全过程视图三类主要界面，共享同一套阶段导航、状态标记和记录面板。

**Tech Stack:** React、TypeScript、Vite、普通 CSS、CSS 变量、Vitest、React Testing Library。

**Spec:** `docs/superpowers/specs/2026-11-30-development-management-workbench-design.md`

## Global Constraints

- 第一版面向多个项目的日常管理
- 单项目需要提供结构化全过程视图
- AI 协作记录归属于项目阶段，并可关联任务、问题或版本
- 视觉方向采用“编辑台与流程地图”
- 使用暖灰白背景、炭黑文字、信号橙主强调色和钴蓝辅助色
- 展示标题使用 Bricolage Grotesque，元信息使用 IBM Plex Mono，正文使用 Source Sans 3
- 第一版使用本地数据和浏览器本地存储
- 第一版不实现提交材料编辑器、视频剪辑、GitHub 自动同步、多人权限和复杂分析

## Review Focus

- 多项目之间切换时，当前项目和当前阶段必须始终清晰
- 没有任务、问题或 AI 记录的空阶段需要显示可操作的空状态
- 阶段状态变化后，项目总览、全过程视图和活动流需要保持一致
- localStorage 中缺少新字段或存在旧数据时，页面需要回退到可用默认值
- 较长 Prompt、项目名称和问题标题需要在窄窗口中保持可读，并支持展开查看

## 文件结构

- Create: `package.json` 和 `vite.config.ts`，定义应用脚本和测试入口
- Create: `src/main.tsx`，挂载 React 应用
- Create: `src/app/App.tsx`，管理页面导航和应用级布局
- Create: `src/domain/types.ts`，定义项目、阶段、任务、问题、AI 记录、工具和活动类型
- Create: `src/data/seed.ts`，提供可演示的多项目初始数据
- Create: `src/store/projectStore.ts`，提供读取、更新和 localStorage 持久化
- Create: `src/styles/tokens.css`，定义颜色、字体、间距、边框和状态变量
- Create: `src/styles/global.css`，定义页面基础样式和响应式规则
- Create: `src/components/ProjectSidebar.tsx`，展示项目导航和筛选
- Create: `src/components/StageRail.tsx`，展示项目阶段流程带
- Create: `src/components/StatusBadge.tsx`，统一展示项目、任务和问题状态
- Create: `src/components/ActivityFeed.tsx`，展示最近活动
- Create: `src/components/ProjectSummary.tsx`，展示项目关键指标
- Create: `src/components/TaskList.tsx`，展示和更新任务状态
- Create: `src/components/IssueList.tsx`，展示和更新问题状态
- Create: `src/components/CollaborationLog.tsx`，展示 AI 协作记录
- Create: `src/components/ToolList.tsx`，展示当前项目使用的工具和技能
- Create: `src/pages/OverviewPage.tsx`，实现多项目首页
- Create: `src/pages/ProjectPage.tsx`，实现单项目日常工作区
- Create: `src/pages/ProcessPage.tsx`，实现全过程视图
- Create: `src/components/RecordDrawer.tsx`，用于新增和查看 AI 协作记录
- Create: `src/store/projectStore.test.ts`，覆盖数据更新和持久化逻辑
- Create: `src/components/StageRail.test.tsx`，覆盖阶段状态和当前阶段展示
- Create: `src/pages/OverviewPage.test.tsx`，覆盖多项目状态摘要和项目切换
- Create: `src/pages/ProcessPage.test.tsx`，覆盖全过程视图的阶段内容和空状态

## 实施任务

### Task 1: 建立应用骨架和领域数据模型

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `src/main.tsx`
- Create: `src/app/App.tsx`
- Create: `src/domain/types.ts`
- Create: `src/data/seed.ts`
- Create: `src/store/projectStore.ts`
- Test: `src/store/projectStore.test.ts`

**Interfaces:**
- Produces: `Project`, `Stage`, `Task`, `Issue`, `CollaborationRecord`, `Tool`, `Activity` 类型，以及 `createProjectStore()`、`loadProjects()`、`saveProjects()`、`updateProject()` 和 `addCollaborationRecord()` 接口。

- [ ] **Step 1: 写数据层失败测试**

覆盖创建项目、更新任务状态、写入 AI 协作记录、保存和读取 localStorage 四个行为。

- [ ] **Step 2: 运行数据层测试，确认测试失败**

Run: `npm test -- src/store/projectStore.test.ts`

Expected: FAIL，因为数据类型和 store 接口尚未存在。

- [ ] **Step 3: 实现领域类型、演示数据和 project store**

实现可序列化的数据结构。读取 localStorage 时为缺失字段补充默认值，写入时保存完整项目状态。

- [ ] **Step 4: 运行数据层测试，确认测试通过**

Run: `npm test -- src/store/projectStore.test.ts`

Expected: PASS。

- [ ] **Step 5: 提交应用骨架**

```bash
git add package.json vite.config.ts src
git commit -m "feat: add project management data model"
```

### Task 2: 建立视觉系统和共享导航组件

**Files:**
- Create: `src/styles/tokens.css`
- Create: `src/styles/global.css`
- Create: `src/components/ProjectSidebar.tsx`
- Create: `src/components/StageRail.tsx`
- Create: `src/components/StatusBadge.tsx`
- Test: `src/components/StageRail.test.tsx`

**Interfaces:**
- Consumes: Task 1 的 `Project`、`Stage` 和状态类型。
- Produces: `ProjectSidebar`、`StageRail` 和 `StatusBadge` 组件。

- [ ] **Step 1: 写共享组件失败测试**

验证 StageRail 显示六个阶段、当前阶段使用强调状态、阶段完成度与数据一致。

- [ ] **Step 2: 运行组件测试，确认测试失败**

Run: `npm test -- src/components/StageRail.test.tsx`

Expected: FAIL，因为组件尚未存在。

- [ ] **Step 3: 实现编辑台视觉系统和共享组件**

在 tokens.css 中定义暖灰白、炭黑、信号橙、钴蓝和状态色。StageRail 使用横向流程带，窄窗口下切换为纵向阶段列表。ProjectSidebar 支持项目选择和项目状态筛选。

- [ ] **Step 4: 运行组件测试，确认测试通过**

Run: `npm test -- src/components/StageRail.test.tsx`

Expected: PASS。

- [ ] **Step 5: 提交视觉系统**

```bash
git add src/styles src/components/ProjectSidebar.tsx src/components/StageRail.tsx src/components/StatusBadge.tsx src/components/StageRail.test.tsx
git commit -m "feat: add editorial workflow visual system"
```

### Task 3: 实现多项目总览

**Files:**
- Create: `src/components/ProjectSummary.tsx`
- Create: `src/components/ActivityFeed.tsx`
- Create: `src/pages/OverviewPage.tsx`
- Test: `src/pages/OverviewPage.test.tsx`
- Modify: `src/app/App.tsx`

**Interfaces:**
- Consumes: Task 1 的项目 store，Task 2 的 ProjectSidebar、StageRail 和 StatusBadge。
- Produces: OverviewPage，支持项目选择、状态筛选和进入项目详情。

- [ ] **Step 1: 写首页失败测试**

验证首页显示多个项目、项目当前阶段、进度、任务数量、问题数量和最近活动。验证点击项目后更新当前项目。

- [ ] **Step 2: 运行首页测试，确认测试失败**

Run: `npm test -- src/pages/OverviewPage.test.tsx`

Expected: FAIL，因为首页组件尚未存在。

- [ ] **Step 3: 实现多项目首页**

使用项目目录式布局展示项目卡片和小型流程带。顶部展示进行中项目、待处理问题和最近活动数量。保留足够留白，让项目名称、当前阶段和进度成为视觉重点。

- [ ] **Step 4: 运行首页测试，确认测试通过**

Run: `npm test -- src/pages/OverviewPage.test.tsx`

Expected: PASS。

- [ ] **Step 5: 使用浏览器验证项目切换和响应式布局**

Run: `npm run dev`

Expected: 可以在项目总览中切换项目，并在窄窗口下保持项目名称、阶段和进度可读。

- [ ] **Step 6: 提交多项目首页**

```bash
git add src/app/App.tsx src/components/ProjectSummary.tsx src/components/ActivityFeed.tsx src/pages/OverviewPage.tsx src/pages/OverviewPage.test.tsx
git commit -m "feat: add multi-project overview"
```

### Task 4: 实现项目日常工作区和全过程视图

**Files:**
- Create: `src/components/TaskList.tsx`
- Create: `src/components/IssueList.tsx`
- Create: `src/components/ToolList.tsx`
- Create: `src/pages/ProjectPage.tsx`
- Create: `src/pages/ProcessPage.tsx`
- Test: `src/pages/ProcessPage.test.tsx`
- Modify: `src/app/App.tsx`

**Interfaces:**
- Consumes: Task 1 的项目、阶段、任务、问题和工具数据，Task 2 的 StageRail 和 StatusBadge。
- Produces: ProjectPage 和 ProcessPage。两者共享当前项目和当前阶段状态。

- [ ] **Step 1: 写全过程视图失败测试**

验证全过程页显示六个阶段，切换阶段后显示对应任务、工具和验证结果。验证空阶段显示下一步操作提示。

- [ ] **Step 2: 运行全过程测试，确认测试失败**

Run: `npm test -- src/pages/ProcessPage.test.tsx`

Expected: FAIL，因为 ProcessPage 尚未存在。

- [ ] **Step 3: 实现项目详情和全过程视图**

ProjectPage 优先展示当前工作、阻塞问题、下一步行动和最近活动。ProcessPage 使用左侧阶段导航、中间阶段工作区和右侧项目状态栏，形成“编辑台与流程地图”的主要界面。

- [ ] **Step 4: 实现任务、问题和工具组件**

任务支持状态更新，问题支持严重程度和状态展示，工具列表显示工具类别、使用阶段和关联数量。

- [ ] **Step 5: 运行全过程测试，确认测试通过**

Run: `npm test -- src/pages/ProcessPage.test.tsx`

Expected: PASS。

- [ ] **Step 6: 在浏览器中验证全过程演示路径**

从多项目首页进入项目详情，再进入全过程视图，依次切换六个阶段，确认页面信息同步。

- [ ] **Step 7: 提交项目工作区和全过程视图**

```bash
git add src/app/App.tsx src/components/TaskList.tsx src/components/IssueList.tsx src/components/ToolList.tsx src/pages/ProjectPage.tsx src/pages/ProcessPage.tsx src/pages/ProcessPage.test.tsx
git commit -m "feat: add project workspace and process view"
```

### Task 5: 加入 AI 协作记录和活动联动

**Files:**
- Create: `src/components/CollaborationLog.tsx`
- Create: `src/components/RecordDrawer.tsx`
- Modify: `src/store/projectStore.ts`
- Modify: `src/pages/ProjectPage.tsx`
- Modify: `src/pages/ProcessPage.tsx`
- Modify: `src/components/ActivityFeed.tsx`

**Interfaces:**
- Consumes: Task 1 的 `CollaborationRecord`、`addCollaborationRecord()` 和活动记录接口。
- Produces: CollaborationLog 和 RecordDrawer。新增记录后更新阶段详情、项目详情和活动流。

- [ ] **Step 1: 扩展数据层测试**

验证一条 AI 记录包含项目、阶段、Prompt、输出摘要、人工调整和协作结果，并在新增后生成活动记录。

- [ ] **Step 2: 运行数据层测试，确认测试失败**

Run: `npm test -- src/store/projectStore.test.ts`

Expected: FAIL，因为活动联动接口尚未实现。

- [ ] **Step 3: 实现 AI 协作记录列表和详情抽屉**

列表展示标题、阶段、目标、结果和时间。详情抽屉展示完整 Prompt、AI 输出摘要、人工调整、调整原因和关联对象。

- [ ] **Step 4: 将 AI 记录嵌入项目详情和全过程视图**

在当前阶段工作区显示阶段相关记录，并支持从当前阶段直接新增记录。新增记录默认继承当前项目和阶段。

- [ ] **Step 5: 运行全部测试，确认测试通过**

Run: `npm test`

Expected: PASS。

- [ ] **Step 6: 提交 AI 协作记录**

```bash
git add src/store/projectStore.ts src/components/CollaborationLog.tsx src/components/RecordDrawer.tsx src/pages/ProjectPage.tsx src/pages/ProcessPage.tsx src/components/ActivityFeed.tsx src/store/projectStore.test.ts
git commit -m "feat: add AI collaboration records"
```

### Task 6: 完成持久化、响应式和交付验证

**Files:**
- Modify: `src/styles/global.css`
- Modify: `src/app/App.tsx`
- Modify: `src/store/projectStore.ts`
- Modify: relevant component and page tests

- [ ] **Step 1: 补充边界测试**

覆盖空项目列表、空阶段、长 Prompt、旧 localStorage 数据和窄窗口布局。

- [ ] **Step 2: 运行全部自动化测试**

Run: `npm test`

Expected: PASS。

- [ ] **Step 3: 运行生产构建**

Run: `npm run build`

Expected: Vite 生产构建成功，没有 TypeScript 或资源错误。

- [ ] **Step 4: 通过浏览器完成一条完整验收路径**

创建或加载多个项目，进入一个项目，更新任务状态，新增 AI 协作记录，查看全过程视图，刷新页面后确认数据仍然存在。

- [ ] **Step 5: 提交交付版本**

```bash
git add .
git commit -m "chore: verify development management workbench"
```

## 自检结果

- 多项目首页对应设计稿中的项目总览和项目导航
- ProjectPage 对应单项目日常工作区
- ProcessPage 对应结构化全过程视图
- TaskList 和 IssueList 覆盖任务与问题管理
- CollaborationLog 和 RecordDrawer 覆盖 AI 协作记录
- ToolList 覆盖工具与技能展示
- localStorage 覆盖第一版本地数据保存
- Review Focus 中列出的五类边界情况分别在 Task 1、Task 2、Task 3、Task 4 和 Task 6 中覆盖
