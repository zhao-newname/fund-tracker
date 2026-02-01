# 基金实时估值计算说明

## 功能概述

本项目实现了自己的基金实时估值计算功能，不依赖第三方估值数据。

## 计算原理

### 1. 数据来源

#### A. 基金持仓数据
- **来源**: 天天基金网持仓API
- **数据**: 基金季报披露的前十大重仓股
- **包含**: 股票代码、名称、持仓比例

#### B. 股票实时价格
- **来源**: 腾讯财经API
- **数据**: 重仓股的实时价格和涨跌幅

### 2. 计算公式

```
估算涨跌幅 = Σ(持仓股票i的涨跌幅 × 持仓比例i)
估算净值 = 昨日净值 × (1 + 估算涨跌幅)
```

### 3. 计算步骤

1. 获取基金最新净值（官方公布）
2. 获取基金持仓数据（前十大重仓股）
3. 获取重仓股实时价格
4. 计算加权涨跌幅
5. 计算估算净值

## 使用方法

### 启用/禁用自定义估值

在 `src/services/fundApi.ts` 中修改配置：

```typescript
// 设置为 true 使用自己的估值计算
// 设置为 false 使用第三方API的估值
const USE_CUSTOM_VALUATION = true;
```

### API代理配置

项目使用 Vite 代理解决跨域问题，配置在 `vite.config.ts`：

```typescript
proxy: {
  '/api/holdings': {
    target: 'http://fundf10.eastmoney.com',  // 持仓数据
    changeOrigin: true,
  },
  '/api/stock': {
    target: 'http://qt.gtimg.cn',  // 股票价格
    changeOrigin: true,
  },
}
```

## 数据准确性说明

### 优点
- 不依赖第三方估值服务
- 计算逻辑透明可控
- 可以自定义计算方法

### 局限性

1. **持仓数据滞后**
   - 季报披露时持仓可能已变化
   - 只能看到前十大重仓股（通常占50-70%）

2. **无法反映调仓**
   - 基金经理的实时调仓无法体现
   - 新买入/卖出的股票不在计算范围

3. **覆盖率有限**
   - 债券、现金等其他资产无法计算
   - 小盘股持仓无法获取

4. **计算误差**
   - 实际估值可能与计算值有偏差
   - 仅供参考，不作为交易依据

## 合规性说明

### 监管要求

2021年，中国证监会要求基金销售平台下架实时估值功能，原因：
- 估值不准确可能误导投资者
- 鼓励短期交易，违背长期投资理念
- 数据滞后，参考价值有限

### 使用建议

1. **个人学习**: 可以使用，但要理解局限性
2. **公开发布**: 建议移除估值功能，只保留官方净值
3. **商业使用**: 必须遵守监管要求

### 免责声明

**重要提示**：
- 本工具仅供学习和研究使用
- 估算数据仅供参考，不作为投资依据
- 投资有风险，决策需谨慎
- 请以基金公司公布的官方净值为准

## 技术实现

### 核心类

`ValuationCalculator` 类提供以下方法：

```typescript
// 获取基金持仓数据
getFundHoldings(fundCode: string): Promise<StockHolding[]>

// 获取股票实时价格
getStockPrices(stockCodes: string[]): Promise<Map<string, StockPrice>>

// 计算基金估值
calculateValuation(fundCode: string, lastNetValue: number): Promise<{
  estimatedValue: number;
  estimatedGrowth: number;
  updateTime: string;
}>

// 获取基金完整信息（包含估值）
getFundWithValuation(fundCode: string): Promise<Fund | null>
```

### 数据结构

```typescript
interface StockHolding {
  code: string;      // 股票代码
  name: string;      // 股票名称
  ratio: number;     // 持仓比例（%）
}

interface StockPrice {
  code: string;           // 股票代码
  currentPrice: number;   // 当前价
  prevClose: number;      // 昨收价
  changePercent: number;  // 涨跌幅（%）
}
```

## 测试方法

### 1. 测试持仓数据API

```bash
curl "http://localhost:5173/api/holdings/FundArchivesDatas.aspx?type=jjcc&code=000001&topline=10"
```

### 2. 测试股票价格API

```bash
curl "http://localhost:5173/api/stock/q=sz300308,sz002475"
```

### 3. 在浏览器中测试

1. 启用自定义估值：`USE_CUSTOM_VALUATION = true`
2. 搜索并添加基金（如：000001）
3. 查看估值数据
4. 打开浏览器控制台查看计算日志

## 常见问题

### Q: 为什么估值和第三方平台不一样？

A: 因为：
- 持仓数据来源不同
- 计算方法可能不同
- 数据更新时间不同

### Q: 估值准确吗？

A: 仅供参考，存在以下误差：
- 持仓数据滞后（季报）
- 只计算前十大重仓股
- 无法反映基金经理调仓

### Q: 可以用于实际交易吗？

A: **不建议**。原因：
- 数据准确性有限
- 监管要求下架估值功能
- 应以官方净值为准

## 扩展功能

### 可以添加的功能

1. **持仓覆盖率显示**
   - 显示前十大重仓股占比
   - 提示估值可信度

2. **历史估值准确度**
   - 对比估值和实际净值
   - 计算历史误差率

3. **多数据源对比**
   - 同时使用多个估值算法
   - 显示估值区间

4. **自定义持仓权重**
   - 允许用户调整持仓比例
   - 模拟不同持仓情况

## 参考资料

- [天天基金网](http://fund.eastmoney.com/)
- [腾讯财经](http://finance.qq.com/)
- [基金估值计算方法](https://baike.baidu.com/item/基金估值)

## License

MIT
