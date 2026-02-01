# 估值修正功能说明

## 功能概述

系统会自动记录每日的估值数据和实际净值，通过对比历史误差，计算修正系数，提高估值准确性。

## 工作原理

### 1. 数据收集

#### 盘中（交易时间）
- 记录估算净值
- 记录估算涨跌幅
- 记录持仓覆盖率

#### 盘后（非交易时间）
- 获取官方净值
- 计算实际涨跌幅
- 计算估值误差

### 2. 误差计算

```
误差率 = (估算涨跌幅 - 实际涨跌幅) / |实际涨跌幅| × 100%
```

### 3. 修正系数计算

#### 加权平均
- 使用最近20天的数据
- 近期数据权重更高（指数衰减）
- 考虑持仓覆盖率权重

```typescript
权重 = 0.9^天数 × (持仓覆盖率 / 100)
加权误差 = Σ(误差 × 权重) / Σ权重
修正系数 = 1 - (平均误差 / 100)
```

#### 置信度计算
```typescript
置信度 = (样本数 / 20) × (1 - 误差标准差 / 100)
```

#### 修正系数限制
- 范围：0.8 - 1.2
- 最小置信度：0.3

### 4. 应用修正

```typescript
修正后涨跌幅 = 原始涨跌幅 × 修正系数
```

根据置信度调整：
```typescript
实际修正系数 = 1 + (修正系数 - 1) × 置信度
```

## 数据存储

### 估值记录
```typescript
interface ValuationRecord {
  date: string;              // 日期
  fundCode: string;          // 基金代码
  estimatedValue: number;    // 估算净值
  estimatedGrowth: number;   // 估算涨跌幅
  actualValue: number;       // 实际净值
  actualGrowth: number;      // 实际涨跌幅
  error: number;             // 误差率
  holdingsCoverage: number;  // 持仓覆盖率
  timestamp: number;         // 时间戳
}
```

### 修正系数
```typescript
interface CorrectionFactor {
  fundCode: string;      // 基金代码
  factor: number;        // 修正系数
  confidence: number;    // 置信度
  lastUpdate: string;    // 最后更新时间
  recordCount: number;   // 样本数量
}
```

## 统计信息

### 显示内容
- **样本数量**：用于计算的历史天数
- **平均误差**：历史估值的平均误差率
- **修正系数**：当前使用的修正系数
- **准确度**：100% - 平均误差

### 显示位置
- 基金详情页
- 交易时间内显示
- 蓝色信息框

## 使用示例

### 第一天
```
原始估算: +1.50%
修正系数: 1.0000 (无历史数据)
最终估算: +1.50%
实际涨跌: +1.20%
误差: +25.0%
```

### 第二天
```
原始估算: +0.80%
修正系数: 0.8000 (基于昨日误差)
最终估算: +0.64%
实际涨跌: +0.70%
误差: -8.6%
```

### 第十天
```
原始估算: +1.20%
修正系数: 0.9200 (基于10天数据)
置信度: 75%
最终估算: +1.10%
实际涨跌: +1.08%
误差: +1.9%
```

## 优势

1. **自动学习**
   - 无需手动配置
   - 自动适应基金特性
   - 持续优化

2. **个性化修正**
   - 每个基金独立修正
   - 考虑持仓覆盖率
   - 近期数据权重更高

3. **置信度控制**
   - 样本不足时不修正
   - 误差波动大时降低修正强度
   - 避免过度拟合

4. **透明可见**
   - 显示修正统计
   - 日志输出详细信息
   - 可追溯历史数据

## 注意事项

1. **数据积累**
   - 需要至少3天数据才开始修正
   - 数据越多，修正越准确
   - 建议使用10天以上数据

2. **市场变化**
   - 基金调仓会影响修正准确性
   - 极端行情可能导致误差增大
   - 定期清理过期数据（30天）

3. **修正限制**
   - 修正系数限制在0.8-1.2
   - 置信度低于0.3不修正
   - 避免过度修正

4. **数据存储**
   - 使用 localStorage 存储
   - 最多保留300条记录
   - 自动清理过期数据

## 控制台日志

### 估值计算
```
估值计算 [000001]:
  原始涨跌: 1.50%
  修正后: 1.38%
  覆盖率: 65.2%
```

### 修正系数更新
```
修正系数更新 [000001]:
  修正系数: 0.9200
  置信度: 75.0%
  样本数: 10
  平均误差: -8.00%
```

### 估值修正
```
估值修正 [000001]:
  估算涨跌: 1.38%
  实际涨跌: 1.20%
  误差: +15.00%
```

## API 接口

### 记录估值
```typescript
valuationCorrection.recordEstimation(
  fundCode: string,
  estimatedValue: number,
  estimatedGrowth: number,
  holdingsCoverage: number
): void
```

### 更新实际值
```typescript
valuationCorrection.updateActualValue(
  fundCode: string,
  actualValue: number,
  actualGrowth: number,
  date?: string
): void
```

### 获取修正系数
```typescript
valuationCorrection.getCorrectionFactor(
  fundCode: string
): number
```

### 应用修正
```typescript
valuationCorrection.applyCorrection(
  fundCode: string,
  estimatedGrowth: number,
  holdingsCoverage: number
): number
```

### 获取统计信息
```typescript
valuationCorrection.getStatistics(
  fundCode: string
): {
  recordCount: number;
  avgError: number;
  correctionFactor: number;
  confidence: number;
  recentAccuracy: number;
} | null
```

## 扩展功能

### 可以添加的功能

1. **机器学习优化**
   - 使用更复杂的算法
   - 考虑更多特征
   - 预测未来误差

2. **市场环境识别**
   - 识别牛市/熊市
   - 调整修正策略
   - 适应不同行情

3. **持仓变化检测**
   - 检测基金调仓
   - 重置修正系数
   - 避免失效数据

4. **多维度修正**
   - 按行业分类修正
   - 按市场风格修正
   - 按波动率修正

## 测试方法

### 查看修正效果
1. 添加基金到自选
2. 等待几天积累数据
3. 查看估值统计信息
4. 对比修正前后准确度

### 查看日志
打开浏览器控制台，查看：
- 估值计算日志
- 修正系数更新日志
- 估值修正日志

### 查看存储数据
```javascript
// 查看估值记录
JSON.parse(localStorage.getItem('valuation_records'))

// 查看修正系数
JSON.parse(localStorage.getItem('correction_factors'))
```
