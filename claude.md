# Fund Tracker - Claude 开发文档

## 估值计算优先级策略

### 设计原则

基金实时估值的计算应该按照以下优先级顺序：

1. **官方估值（最高优先级）** ✅ 已实现
   - 来源：天天基金网 API (`gsz`, `gszzl`, `gztime` 字段)
   - 优点：最准确，基于完整的持仓数据和专业算法
   - 缺点：部分基金可能不提供实时估值
   - 判断条件：`officialEstimatedGrowth !== undefined && officialEstimatedValue`

2. **指数跟踪法（中等优先级）** ✅ 已实现
   - 适用：指数型基金
   - 方法：跟踪指数涨跌幅 × 0.95（考虑5%现金仓位）
   - 优点：准确度高，不依赖持仓数据
   - 缺点：仅适用于指数基金
   - 判断条件：`isIndexFund && indexCode`

3. **持仓加权法（最低优先级）** ✅ 已实现
   - 适用：主动型基金，或前两种方法都不可用时
   - 方法：基于前十大重仓股的实时价格加权计算
   - 优点：不依赖官方数据
   - 缺点：覆盖率有限（通常50-70%），准确度较低

### 实现逻辑

```typescript
async calculateValuation(fundCode, netValue, fundInfo) {
  // 优先级1: 使用官方估值（最准确）
  if (fundInfo?.officialEstimatedGrowth !== undefined && fundInfo.officialEstimatedValue) {
    return {
      estimatedValue: fundInfo.officialEstimatedValue,
      estimatedGrowth: fundInfo.officialEstimatedGrowth,
      updateTime: fundInfo.officialUpdateTime,
      estimateMethod: 'official'
    };
  }

  // 优先级2: 如果是指数基金，使用指数跟踪法
  if (fundInfo?.isIndexFund && fundInfo.indexCode) {
    return await this.calculateIndexFundValuation(...);
  }

  // 优先级3: 使用持仓加权法（最后的选择）
  return await this.calculateHoldingBasedValuation(...);
}
```

### 网络问题处理

当网络问题导致无法访问外部 API 时：

1. **交易时间内**：
   - 尝试实时估值计算（按优先级：官方 > 指数 > 持仓）
   - 失败则回退到官方净值 + 历史涨跌幅

2. **非交易时间**：
   - 直接使用官方净值
   - 计算基于历史数据的涨跌幅

### 显示逻辑

界面显示优先级：
- 优先显示 `estimatedGrowth`（实时估值涨跌幅）
- 如果为 0，则显示 `dayGrowth`（历史涨跌幅）

```typescript
// FundCard.tsx 和 FundList.tsx
const displayGrowth = fund.estimatedGrowth !== 0 ? fund.estimatedGrowth : fund.dayGrowth;
```

## 数据流程图

```
用户请求基金数据
    ↓
getFundWithValuation(fundCode)
    ↓
getFundBasicInfo(fundCode) → 获取官方数据（包含 gsz, gszzl）
    ↓
calculateValuation(fundCode, netValue, fundInfo)
    ↓
    ├─→ 有官方估值？ → 使用官方估值 (estimateMethod: 'official')
    ├─→ 是指数基金？ → 指数跟踪法 (estimateMethod: 'index')
    └─→ 否则 → 持仓加权法 (estimateMethod: 'holding')
    ↓
计算 dayGrowth（基于历史净值）
    ↓
返回完整基金数据
```

## 已知问题和限制

### 1. 网络访问限制
- 当前环境无法访问部分外部 API（持仓数据、股票价格）
- 解决方案：优先使用官方估值作为主要数据源

### 2. 持仓数据滞后
- 季报披露的持仓可能已变化
- 只能获取前十大重仓股（覆盖率 50-70%）

### 3. 历史数据更新延迟
- 历史净值 API 可能不是最新的
- 导致 `dayGrowth` 计算基于过时数据
- 示例：2月2日查询，历史数据只到1月30日

## 修改历史

### 2026-02-02
- ✅ 修复持仓加权法计算 bug（除以 totalWeight 而不是 100）
- ✅ 添加基金指数配置文件（手动配置指数基金）
- ✅ 实现官方估值优先级策略（官方 > 指数 > 持仓）
- ✅ 修复 `dayGrowth` 硬编码为 0 的问题
- ✅ 添加容错回退机制
- ✅ 创建 claude.md 文档记录设计决策
- ✅ 改进持仓计算器用户体验：支持三种输入方式
  - 投入金额 + 持有收益（最常用）
  - 投入金额 + 收益率
  - 份额 + 成本价（原有方式）

## 持仓计算器设计

### 用户痛点
用户通常只知道：
- 投入了多少钱
- 现在赚了/亏了多少钱
- 或者收益率是多少

但不知道：
- 持有份额是多少
- 成本价是多少

### 解决方案

提供三种输入方式，让用户选择最方便的方式：

#### 方式1: 投入金额 + 持有收益（推荐）
- 输入：投入金额（如 10000 元）、持有收益（如 +500 元或 -200 元）
- 计算逻辑：
  ```typescript
  当前市值 = 投入金额 + 收益
  份额 = 当前市值 / 当前净值
  成本价 = 投入金额 / 份额
  ```

#### 方式2: 投入金额 + 收益率
- 输入：投入金额（如 10000 元）、收益率（如 +5% 或 -2%）
- 计算逻辑：
  ```typescript
  当前市值 = 投入金额 × (1 + 收益率)
  份额 = 当前市值 / 当前净值
  成本价 = 投入金额 / 份额
  ```

#### 方式3: 份额 + 成本价（原有方式）
- 输入：持有份额、成本价
- 适用于知道具体份额和成本价的用户

### 实时预览
输入数据后，实时显示：
- 持有份额
- 成本价
- 当前净值
- 持仓市值
- 持仓收益
- 收益率

### 数据同步
保存后，三种输入方式的数据会自动同步，用户可以随时切换输入方式。

## 配置文件

### fundIndexConfig.ts
手动配置基金的跟踪指数，用于网络问题时的回退方案。

示例：
```typescript
'018132': {
  fundCode: '018132',
  indexCode: '399395',
  indexName: '中证有色金属矿业主题指数',
  isIndexFund: true,
}
```

## 开发建议

1. **优先使用官方数据**：官方估值最准确，应该作为首选
2. **谨慎使用持仓加权法**：覆盖率有限，仅作为最后的选择
3. **添加日志**：便于调试和理解估值来源
4. **容错处理**：确保任何 API 失败都有回退方案
5. **文档先行**：重要的设计决策应该先记录在 claude.md 中

## API 数据格式

### 天天基金网主接口
```javascript
// http://fundgz.1234567.com.cn/js/{fundCode}.js
jsonpgz({
  "fundcode": "002963",
  "name": "易方达黄金ETF联接C",
  "jzrq": "2026-01-30",      // 净值日期
  "dwjz": "3.7147",          // 单位净值
  "gsz": "3.3957",           // 估算净值
  "gszzl": "-8.59",          // 估算涨跌幅
  "gztime": "2026-02-02 10:55" // 估值更新时间
});
```

### 估值方法标识
- `official`: 使用官方估值（最准确）
- `index`: 指数跟踪法（适用于指数基金）
- `holding`: 持仓加权法（覆盖率有限）

## 调试技巧

### 查看估值来源
在浏览器控制台查看日志：
- "使用官方估值 [fundCode]" → 使用了官方数据
- "指数跟踪法估值 [fundCode]" → 使用了指数跟踪
- "持仓加权法估值 [fundCode]" → 使用了持仓计算

### 验证数据准确性
1. 对比官方平台（天天基金、支付宝等）的估值
2. 检查 `estimateMethod` 字段确认使用的方法
3. 查看控制台日志了解计算过程

