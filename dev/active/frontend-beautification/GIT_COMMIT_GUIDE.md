# Git 提交建议

## 当前状态

### 已修改文件
```bash
M  package-lock.json
M  package.json
M  src/App.tsx
M  src/components/FundDetail.tsx
M  src/components/FundList.tsx
M  src/components/FundSearch.tsx
M  src/components/PortfolioSummary.tsx
M  tailwind.config.js
A  src/components/Icon.tsx
```

### 新增文档
```bash
A  dev/active/frontend-beautification/SESSION_NOTES.md
A  dev/active/frontend-beautification/QUICK_REFERENCE.md
A  dev/active/frontend-beautification/frontend-beautification-tasks.md (updated)
A  dev/active/frontend-beautification/frontend-beautification-context.md (updated)
A  .claude/ACTIVE_TASK.md (updated)
```

---

## 推荐提交方案

### 方案 A：单次提交（推荐）

```bash
# 添加所有修改
git add tailwind.config.js
git add package.json package-lock.json
git add src/components/Icon.tsx
git add src/components/PortfolioSummary.tsx
git add src/components/FundList.tsx
git add src/components/FundSearch.tsx
git add src/components/FundDetail.tsx
git add src/App.tsx

# 提交
git commit -m "feat: 实现前端美化第一阶段和第二阶段核心功能

- 扩展 Tailwind 配置（色彩、字体、间距、动画、暗色模式）
  - 定义 primary/rise/fall/neutral 色彩系统
  - 配置 8 级字体系统和间距系统
  - 添加 fade-in/slide-up/slide-down/pulse-slow 动画
  - 启用 class 策略暗色模式

- 集成 lucide-react 图标库
  - 创建 Icon 组件封装
  - 替换文本符号为语义化图标

- 优化核心组件
  - PortfolioSummary: 图标背景、响应式布局、动画
  - FundList: 空状态优化、刷新动画、表格样式
  - FundSearch: 搜索图标、对话框动画、加载状态
  - FundDetail: 返回按钮、趋势图标、图表优化
  - App.tsx: Header/Footer 样式统一

- 统一使用 rise/fall 色彩系统（红涨绿跌）
- 所有组件添加暗色模式样式支持
- 添加正负号显示和动画效果

进度: 40% (第一阶段 100%, 第二阶段 80%)
下一步: 实现暗色模式切换功能"
```

### 方案 B：分阶段提交

#### 提交 1：设计系统基础
```bash
git add tailwind.config.js package.json package-lock.json src/components/Icon.tsx

git commit -m "feat: 建立设计系统基础

- 扩展 Tailwind 配置
  - 色彩系统: primary/rise/fall/neutral
  - 字体系统: xs 到 4xl
  - 间距系统: 基于 4px
  - 动画系统: fade-in/slide-up/slide-down
  - 暗色模式: class 策略

- 集成 lucide-react 图标库
- 创建 Icon 组件封装"
```

#### 提交 2：核心组件优化
```bash
git add src/components/PortfolioSummary.tsx
git add src/components/FundList.tsx
git add src/components/FundSearch.tsx
git add src/components/FundDetail.tsx
git add src/App.tsx

git commit -m "feat: 优化核心组件视觉设计

- PortfolioSummary: 图标、响应式、暗色模式
- FundList: 空状态、动画、表格样式
- FundSearch: 搜索图标、对话框优化
- FundDetail: 趋势图标、图表样式
- App.tsx: Header/Footer 统一样式

所有组件支持暗色模式（待实现切换功能）"
```

---

## 文档提交（可选）

```bash
# 添加开发文档
git add dev/active/frontend-beautification/
git add .claude/ACTIVE_TASK.md

git commit -m "docs: 更新前端美化任务文档

- 添加会话笔记和快速参考
- 更新任务清单和上下文文档
- 记录已完成工作和下一步计划"
```

---

## 推送到远程

```bash
# 推送到 master 分支
git push origin master

# 或创建功能分支
git checkout -b feature/frontend-beautification
git push -u origin feature/frontend-beautification
```

---

## 注意事项

### 不要提交的文件
```bash
# 临时文件
.claude.backup.*

# 开发文档（可选择性提交）
dev/active/frontend-beautification/SESSION_NOTES.md
dev/active/frontend-beautification/QUICK_REFERENCE.md
```

### 检查未提交的更改
```bash
git status
git diff
```

### 查看提交历史
```bash
git log --oneline -5
```

---

**建议**: 使用方案 A（单次提交），因为这些更改是一个完整的功能集，逻辑上属于同一个任务。
