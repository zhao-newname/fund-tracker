# ✅ Code Review Task Checklist

**Last Updated**: 2026-02-05 17:10 (Session 1)
**Project**: Fund Tracker Application
**Total Tasks**: 20
**Completed**: 1 (P0-1)
**In Progress**: 0
**Remaining**: 19

---

## 🔄 会话状态 (Session State)

### Session 1 完成情况 (2026-02-05)
- ✅ P0-1: 文档化 API Token 安全风险 (已完成)
- 📝 创建了 3 个新文件，修改了 2 个文件
- 📝 新增约 700 行文档
- 📝 任务清单已更新

### 下次会话建议
1. **优先**: P0-4 (修复 React Key) - 快速任务，15-30分钟
2. **备选**: P0-2 (完善输入验证) - 中等任务，1-2小时

### 未完成工作
- 无未完成的代码变更
- 所有文档已更新
- 建议提交 Git commit

---

## 📊 进度概览 (Progress Overview)

```
第一阶段 (P0): [█░░░] 1/4 完成 (25%)
第二阶段 (P1): [░░░░░] 0/5 完成 (0%)
第三阶段 (P2): [░░░] 0/3 完成 (0%)
第四阶段 (P3): [░░░░] 0/4 完成 (0%)
第五阶段 (P4): [░░░░] 0/4 完成 (0%)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
总进度: [█░░░░░░░░░░░░░░░░░░░] 1/20 完成 (5%)
```

---

## 🔴 第一阶段：安全性和关键问题修复 (P0)

### ✅ [P0-1] 文档化 API Token 安全风险 ✅
- [x] 在 README.md 添加"安全警告"章节
- [x] 说明 iTick Token 暴露的技术限制
- [x] 提供后端代理方案示例代码
- [x] 添加环境变量配置说明
- [x] 更新 .env.example 文件

**验收标准**:
- ✅ README 包含清晰的安全警告
- ✅ 提供至少一种缓解方案
- ✅ 新用户能理解风险

**已完成的工作**:
1. 创建 `.env.example` 文件，包含安全警告注释
2. 大幅增强 README.md 的"配置说明"章节：
   - 添加详细的安全警告表格
   - 说明 Token 暴露的技术原因和实际影响
   - 提供 4 种安全最佳实践
   - 添加"不配置 Token 的影响"对比表
3. 创建 `docs/BACKEND_PROXY_SOLUTION.md` (12KB)：
   - 3 种后端代理实现方案（Express/Cloudflare/Vercel）
   - 完整的代码示例和部署清单
   - 安全最佳实践和成本估算
4. 创建 `SECURITY.md` (6.3KB)：
   - 完整的安全政策文档
   - 威胁模型分析
   - 安全审计清单
   - 安全路线图
5. 更新 README.md 的"已知限制"和"注意事项"章节
6. 添加"安全检查清单"到开发指南
7. 增强 `.gitignore`，确保环境变量文件不被提交

**预计工作量**: S (Small) → **实际**: M (Medium)
**状态**: ✅ **已完成** (2026-02-05)
**完成人**: Claude Code

---

### ✅ [P0-2] 完善输入验证
- [ ] 在 `valuationCalculator.ts` 添加 `validateFundCode()` 方法
- [ ] 在 `itickApi.ts` 添加 `validateStockCode()` 方法
- [ ] 在所有公共方法入口添加验证调用
- [ ] 添加友好的错误提示消息
- [ ] 编写输入验证的单元测试（可选）

**验收标准**:
- ✓ 所有公共 API 方法都有输入验证
- ✓ 无效输入抛出清晰的错误消息
- ✓ 错误消息包含正确格式示例

**相关文件**:
- `src/services/valuationCalculator.ts:48-100`
- `src/services/itickApi.ts:50-120`

**预计工作量**: M (Medium)
**状态**: ⏳ 待开始

---

### ✅ [P0-3] 改进错误处理机制
- [ ] 修改 `valuationCalculator.ts` 的 catch 块，抛出错误而非返回空值
- [ ] 创建 `ErrorBoundary.tsx` 组件
- [ ] 在 `App.tsx` 中包裹 ErrorBoundary
- [ ] 在组件中添加错误状态展示
- [ ] 添加错误重试机制（可选）

**验收标准**:
- ✓ 错误能传播到 UI 层
- ✓ 用户能看到有意义的错误提示
- ✓ 应用不会因错误而崩溃

**相关文件**:
- `src/services/valuationCalculator.ts:79-81, 96-98`
- `src/components/` (新建 ErrorBoundary.tsx)
- `src/App.tsx`

**预计工作量**: M (Medium)
**状态**: ⏳ 待开始

---

### ✅ [P0-4] 修复 React Key 属性问题
- [ ] 在 `HoldingsDisplay.tsx` 找到使用 `key={index}` 的地方
- [ ] 改为使用 `key={holding.code}` 或唯一标识符
- [ ] 处理可能的重复 code 情况
- [ ] 测试列表排序和过滤功能

**验收标准**:
- ✓ 不再使用数组索引作为 key
- ✓ 无 React 控制台警告
- ✓ 列表更新时渲染正确

**相关文件**:
- `src/components/HoldingsDisplay.tsx:106`

**预计工作量**: S (Small)
**状态**: ⏳ 待开始

---

## 🟡 第二阶段：代码质量改进 (P1)

### ✅ [P1-1] 拆分长函数
- [ ] 分析 `parseHoldingsFromHtml` 函数（100+ 行）
- [ ] 提取 `extractStockCode()` 函数
- [ ] 提取 `parseTableRows()` 函数
- [ ] 提取 `normalizeStockCode()` 函数
- [ ] 更新函数调用和测试

**验收标准**:
- ✓ 单个函数不超过 50 行
- ✓ 每个函数职责单一
- ✓ 函数名清晰表达意图

**相关文件**:
- `src/services/valuationCalculator.ts:156-230`

**预计工作量**: L (Large)
**状态**: ⏳ 待开始

---

### ✅ [P1-2] 消除代码重复
- [ ] 识别 `fundApi.ts` 和 `valuationCalculator.ts` 中的重复代码
- [ ] 创建 `src/utils/fundFallback.ts` 工具模块
- [ ] 提取 `buildFundFromHistory()` 共享函数
- [ ] 更新两个文件使用新的工具函数
- [ ] 删除重复代码

**验收标准**:
- ✓ 无重复的业务逻辑代码块（> 10 行）
- ✓ 共享逻辑集中在工具模块
- ✓ 功能测试通过

**相关文件**:
- `src/services/fundApi.ts:59-86, 189-216`
- `src/services/valuationCalculator.ts` (类似逻辑)
- `src/utils/fundFallback.ts` (新建)

**预计工作量**: M (Medium)
**状态**: ⏳ 待开始

---

### ✅ [P1-3] 使用命名常量
- [ ] 创建 `src/constants/index.ts` 文件
- [ ] 定义所有魔法数字为命名常量
- [ ] 更新所有使用硬编码数字的地方
- [ ] 添加常量说明注释

**常量清单**:
```typescript
// 缓存配置
export const CACHE_TTL_MS = 60_000; // 1 分钟

// 指数基金配置
export const INDEX_FUND_POSITION_RATIO = 0.95; // 95% 仓位
export const INDEX_FUND_COVERAGE_RATIO = 95;   // 95% 跟踪度

// API 配置
export const ITICK_RATE_LIMIT = 100; // 每日请求限制
export const REQUEST_TIMEOUT_MS = 5000; // 请求超时

// 交易时间
export const MARKET_OPEN_HOUR = 9;
export const MARKET_OPEN_MINUTE = 30;
export const MARKET_CLOSE_HOUR = 15;
export const MARKET_CLOSE_MINUTE = 0;
```

**验收标准**:
- ✓ 无硬编码的数字字面量（除 0, 1, -1）
- ✓ 所有常量有清晰的命名和注释
- ✓ 常量集中管理

**相关文件**:
- `src/services/itickApi.ts:122`
- `src/services/valuationCalculator.ts:604`
- `src/utils/tradingTime.ts`
- `src/constants/index.ts` (新建)

**预计工作量**: M (Medium)
**状态**: ⏳ 待开始

---

### ✅ [P1-4] 改进类型安全
- [ ] 重构 `ItickQuoteResponse` 类型定义
- [ ] 使用判别联合类型（Discriminated Union）
- [ ] 添加类型守卫函数 `isItickQuoteObject()`
- [ ] 更新 `itickApi.ts` 使用新类型
- [ ] 消除所有 `any` 类型使用

**类型定义示例**:
```typescript
// 判别联合类型
type ItickQuoteResponse =
  | { code: 0; msg: null; data: Record<string, ItickQuoteItem> }
  | { code: number; msg: string; data: null };

// 类型守卫
function isSuccessResponse(
  response: ItickQuoteResponse
): response is { code: 0; data: Record<string, ItickQuoteItem> } {
  return response.code === 0 && response.data !== null;
}
```

**验收标准**:
- ✓ 无 `any` 类型
- ✓ 无类型断言（`as`）
- ✓ TypeScript 严格模式通过

**相关文件**:
- `src/services/itickApi.ts:8-12, 50-120`

**预计工作量**: M (Medium)
**状态**: ⏳ 待开始

---

### ✅ [P1-5] 统一错误消息语言
- [ ] 查找所有 `console.error` 和 `console.log` 调用
- [ ] 将中文消息改为英文
- [ ] 保留用户界面的中文文本
- [ ] 添加 i18n 准备（可选）

**验收标准**:
- ✓ 所有日志消息使用英文
- ✓ UI 文本保持中文
- ✓ 错误消息清晰易懂

**相关文件**:
- `src/services/valuationCalculator.ts` (多处)
- `src/services/fundApi.ts` (多处)

**预计工作量**: S (Small)
**状态**: ⏳ 待开始

---

## 🟢 第三阶段：性能优化 (P2)

### ✅ [P2-1] 优化股票价格获取
- [ ] 分析 `getStockPrices()` 的调用模式
- [ ] 实现并行批量请求
- [ ] 添加请求去重逻辑
- [ ] 添加性能监控日志
- [ ] 对比优化前后的性能数据

**验收标准**:
- ✓ API 调用次数减少 50%
- ✓ 响应时间减少 30%
- ✓ 功能测试通过

**相关文件**:
- `src/services/valuationCalculator.ts:368-437`

**预计工作量**: M (Medium)
**状态**: ⏳ 待开始

---

### ✅ [P2-2] 实现请求缓存策略
- [ ] 创建 `src/utils/cache.ts` LRU 缓存工具
- [ ] 为 Eastmoney API 添加缓存
- [ ] 为 Tencent API 添加缓存
- [ ] 实现缓存失效策略
- [ ] 添加缓存命中率监控

**验收标准**:
- ✓ 重复请求命中缓存率 > 80%
- ✓ 缓存大小可配置
- ✓ 缓存 TTL 可配置

**相关文件**:
- `src/utils/cache.ts` (新建)
- `src/services/fundApi.ts`
- `src/services/valuationCalculator.ts`

**预计工作量**: M (Medium)
**状态**: ⏳ 待开始

---

### ✅ [P2-3] 优化组件渲染
- [ ] 使用 `React.memo` 包装纯组件
- [ ] 使用 `useMemo` 缓存计算结果
- [ ] 使用 `useCallback` 稳定回调引用
- [ ] 使用 React DevTools Profiler 验证优化效果

**验收标准**:
- ✓ 减少不必要的重渲染
- ✓ 组件渲染时间减少 20%
- ✓ 无性能回归

**相关文件**:
- `src/components/FundCard.tsx`
- `src/components/HoldingsDisplay.tsx`
- `src/components/PortfolioSummary.tsx`

**预计工作量**: M (Medium)
**状态**: ⏳ 待开始

---

## 🧪 第四阶段：测试覆盖建立 (P3)

### ✅ [P3-1] 搭建测试框架
- [ ] 安装 Vitest 和相关依赖
- [ ] 配置 `vitest.config.ts`
- [ ] 配置覆盖率报告
- [ ] 创建测试工具函数 `src/test/utils.ts`
- [ ] 添加 `npm test` 脚本

**依赖安装**:
```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

**验收标准**:
- ✓ `npm test` 命令可运行
- ✓ 覆盖率报告生成
- ✓ 测试环境配置正确

**预计工作量**: M (Medium)
**状态**: ⏳ 待开始

---

### ✅ [P3-2] 编写单元测试
- [ ] 测试 `parseHoldingsFromHtml()` - 多种 HTML 格式
- [ ] 测试 `getStockPrices()` - API 调用和错误处理
- [ ] 测试 `formatTimestamp()` - 时间格式化
- [ ] 测试 `isTradingTime()` - 交易时间判断
- [ ] 测试 `validateFundCode()` - 输入验证

**验收标准**:
- ✓ 核心业务逻辑覆盖率 > 80%
- ✓ 所有边界情况有测试
- ✓ 所有测试通过

**相关文件**:
- `src/services/__tests__/valuationCalculator.test.ts` (新建)
- `src/utils/__tests__/tradingTime.test.ts` (新建)
- `src/utils/__tests__/format.test.ts` (新建)

**预计工作量**: L (Large)
**状态**: ⏳ 待开始

---

### ✅ [P3-3] 编写集成测试
- [ ] 测试 API 回退机制（官方估值 → 指数跟踪 → 持仓加权）
- [ ] 测试 iTick 缓存行为
- [ ] 测试估值计算完整流程
- [ ] 测试错误处理和重试逻辑

**验收标准**:
- ✓ 关键流程有端到端测试
- ✓ 回退机制测试覆盖所有路径
- ✓ 所有测试通过

**相关文件**:
- `src/services/__tests__/integration.test.ts` (新建)

**预计工作量**: L (Large)
**状态**: ⏳ 待开始

---

### ✅ [P3-4] 编写组件测试
- [ ] 测试 `HoldingsDisplay` - 加载/错误/成功状态
- [ ] 测试 `FundCard` - 数据展示和交互
- [ ] 测试 `Calculator` - 计算逻辑和输入验证
- [ ] 测试 `ErrorBoundary` - 错误捕获

**验收标准**:
- ✓ 所有 UI 组件有基础测试
- ✓ 用户交互有测试覆盖
- ✓ 所有测试通过

**相关文件**:
- `src/components/__tests__/HoldingsDisplay.test.tsx` (新建)
- `src/components/__tests__/FundCard.test.tsx` (新建)
- `src/components/__tests__/Calculator.test.tsx` (新建)

**预计工作量**: L (Large)
**状态**: ⏳ 待开始

---

## 📚 第五阶段：文档和工具改进 (P4)

### ✅ [P4-1] 完善 README 文档
- [ ] 添加详细的安装步骤
- [ ] 添加环境变量配置说明
- [ ] 添加 iTick API Token 获取指南
- [ ] 添加常见问题解答（FAQ）
- [ ] 添加贡献指南

**验收标准**:
- ✓ 新开发者能独立搭建环境
- ✓ 所有配置项有说明
- ✓ 常见问题有解答

**相关文件**:
- `README.md`

**预计工作量**: M (Medium)
**状态**: ⏳ 待开始

---

### ✅ [P4-2] 创建 API 文档
- [ ] 文档化所有 API 响应格式
- [ ] 添加 API 调用示例
- [ ] 说明回退策略
- [ ] 添加错误码说明

**验收标准**:
- ✓ `docs/API.md` 文件完整
- ✓ 所有 API 有示例
- ✓ 错误处理有说明

**相关文件**:
- `docs/API.md` (新建)

**预计工作量**: M (Medium)
**状态**: ⏳ 待开始

---

### ✅ [P4-3] 绘制架构图
- [ ] 创建数据流图（Mermaid 格式）
- [ ] 创建组件关系图
- [ ] 创建估值计算流程图
- [ ] 添加到文档中

**验收标准**:
- ✓ `docs/ARCHITECTURE.md` 包含可视化图表
- ✓ 图表清晰易懂
- ✓ 覆盖主要流程

**相关文件**:
- `docs/ARCHITECTURE.md` (新建)

**预计工作量**: M (Medium)
**状态**: ⏳ 待开始

---

### ✅ [P4-4] 配置代码质量工具
- [ ] 安装 Prettier
- [ ] 配置 `.prettierrc`
- [ ] 安装 Husky
- [ ] 配置 pre-commit hook
- [ ] 安装 lint-staged
- [ ] 配置 `.lintstagedrc`

**验收标准**:
- ✓ Git commit 自动运行检查
- ✓ 代码自动格式化
- ✓ 不符合规范的代码无法提交

**相关文件**:
- `.prettierrc` (新建)
- `.husky/pre-commit` (新建)
- `.lintstagedrc` (新建)

**预计工作量**: S (Small)
**状态**: ⏳ 待开始

---

## 📊 总体进度跟踪

### 按阶段统计
| 阶段 | 任务数 | 已完成 | 进行中 | 待开始 | 完成率 |
|------|--------|--------|--------|--------|--------|
| P0   | 4      | 1      | 0      | 3      | 25%    |
| P1   | 5      | 0      | 0      | 5      | 0%     |
| P2   | 3      | 0      | 0      | 3      | 0%     |
| P3   | 4      | 0      | 0      | 4      | 0%     |
| P4   | 4      | 0      | 0      | 4      | 0%     |
| **总计** | **20** | **1** | **0** | **19** | **5%** |

### 按工作量统计
| 工作量 | 任务数 | 占比 |
|--------|--------|------|
| S (Small) | 4 | 20% |
| M (Medium) | 9 | 45% |
| L (Large) | 5 | 25% |
| XL (Extra Large) | 2 | 10% |

---

## 🎯 下一步行动

### 本周任务
- [ ] P0-1: 文档化 API Token 安全风险
- [ ] P0-2: 完善输入验证
- [ ] P0-4: 修复 React Key 属性问题

### 下周任务
- [ ] P0-3: 改进错误处理机制
- [ ] P1-1: 拆分长函数
- [ ] P1-3: 使用命名常量

---

**文档维护者**: Claude Code
**最后更新**: 2026-02-05
**版本**: v1.0

**使用说明**:
- 完成任务后，将 `[ ]` 改为 `[x]`
- 更新进度统计表
- 记录完成日期和负责人
- 添加任务完成的备注（如有）
