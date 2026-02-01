/**
 * 估值修正服务
 * 通过对比历史估值和实际净值，计算修正系数
 */

interface ValuationRecord {
  date: string;
  fundCode: string;
  estimatedValue: number;
  estimatedGrowth: number;
  actualValue: number;
  actualGrowth: number;
  error: number;
  holdingsCoverage: number;
  timestamp: number;
}

interface CorrectionFactor {
  fundCode: string;
  factor: number;
  confidence: number;
  lastUpdate: string;
  recordCount: number;
}

const STORAGE_KEY = 'valuation_records';
const CORRECTION_KEY = 'correction_factors';
const MAX_RECORDS = 30; // 保留最近30天的记录

export class ValuationCorrection {
  /**
   * 记录估值数据（盘中调用）
   */
  recordEstimation(
    fundCode: string,
    estimatedValue: number,
    estimatedGrowth: number,
    holdingsCoverage: number
  ): void {
    const today = new Date().toISOString().split('T')[0];
    const records = this.getRecords();

    // 检查今天是否已有记录
    const existingIndex = records.findIndex(
      r => r.fundCode === fundCode && r.date === today
    );

    const record: Partial<ValuationRecord> = {
      date: today,
      fundCode,
      estimatedValue,
      estimatedGrowth,
      holdingsCoverage,
      timestamp: Date.now(),
    };

    if (existingIndex >= 0) {
      // 更新现有记录
      records[existingIndex] = { ...records[existingIndex], ...record } as ValuationRecord;
    } else {
      // 添加新记录
      records.push(record as ValuationRecord);
    }

    this.saveRecords(records);
  }

  /**
   * 更新实际净值（收盘后调用）
   */
  updateActualValue(
    fundCode: string,
    actualValue: number,
    actualGrowth: number,
    date?: string
  ): void {
    const targetDate = date || new Date().toISOString().split('T')[0];
    const records = this.getRecords();

    const record = records.find(
      r => r.fundCode === fundCode && r.date === targetDate
    );

    if (record && record.estimatedValue) {
      // 更新实际值并计算误差
      record.actualValue = actualValue;
      record.actualGrowth = actualGrowth;

      // 处理 actualGrowth 为 0 的情况
      if (actualGrowth === 0) {
        // 零涨跌日：误差设为 0（表示估值准确）
        record.error = 0;
      } else {
        // 正常计算误差
        record.error = ((record.estimatedGrowth - actualGrowth) / Math.abs(actualGrowth)) * 100;
      }

      this.saveRecords(records);

      // 重新计算修正系数
      this.calculateCorrectionFactor(fundCode);

      console.log(`估值修正 [${fundCode}]:`, {
        估算涨跌: record.estimatedGrowth.toFixed(2) + '%',
        实际涨跌: actualGrowth.toFixed(2) + '%',
        误差: record.error.toFixed(2) + '%',
      });
    }
  }

  /**
   * 计算修正系数
   */
  private calculateCorrectionFactor(fundCode: string): void {
    const records = this.getRecords()
      .filter(r => r.fundCode === fundCode && r.actualValue && r.estimatedValue)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 20); // 使用最近20天的数据

    if (records.length < 3) {
      // 数据不足，不计算修正系数
      return;
    }

    // 计算加权平均误差（近期权重更高）
    let totalWeight = 0;
    let weightedError = 0;

    records.forEach((record, index) => {
      const weight = Math.pow(0.9, index); // 指数衰减权重
      const coverageWeight = record.holdingsCoverage / 100; // 持仓覆盖率权重

      totalWeight += weight * coverageWeight;
      weightedError += record.error * weight * coverageWeight;
    });

    // 防止除零错误
    if (totalWeight === 0) {
      console.log(`修正系数计算失败 [${fundCode}]: totalWeight 为 0`);
      return;
    }

    const avgError = weightedError / totalWeight;

    // 计算修正系数（1 - 平均误差率）
    const factor = 1 - (avgError / 100);

    // 计算置信度（基于样本数量和误差稳定性）
    const errorStdDev = this.calculateStdDev(records.map(r => r.error));
    const confidence = Math.min(
      (records.length / 20) * (1 - errorStdDev / 100),
      1
    );

    const correction: CorrectionFactor = {
      fundCode,
      factor: Math.max(0.8, Math.min(1.2, factor)), // 限制在0.8-1.2之间
      confidence: Math.max(0, Math.min(1, confidence)),
      lastUpdate: new Date().toISOString(),
      recordCount: records.length,
    };

    this.saveCorrectionFactor(correction);

    console.log(`修正系数更新 [${fundCode}]:`, {
      修正系数: correction.factor.toFixed(4),
      置信度: (correction.confidence * 100).toFixed(1) + '%',
      样本数: records.length,
      平均误差: avgError.toFixed(2) + '%',
    });
  }

  /**
   * 获取修正系数
   */
  getCorrectionFactor(fundCode: string): number {
    const factors = this.getCorrectionFactors();
    const factor = factors.find(f => f.fundCode === fundCode);

    if (!factor || factor.confidence < 0.3) {
      // 置信度太低，不使用修正
      return 1.0;
    }

    // 根据置信度调整修正系数
    return 1 + (factor.factor - 1) * factor.confidence;
  }

  /**
   * 应用修正系数
   */
  applyCorrection(
    fundCode: string,
    estimatedGrowth: number,
    holdingsCoverage: number
  ): number {
    const factor = this.getCorrectionFactor(fundCode);

    // 根据持仓覆盖率调整修正强度
    const coverageAdjustment = holdingsCoverage / 100;
    const adjustedFactor = 1 + (factor - 1) * coverageAdjustment;

    return estimatedGrowth * adjustedFactor;
  }

  /**
   * 获取估值统计信息
   */
  getStatistics(fundCode: string): {
    recordCount: number;
    avgError: number;
    correctionFactor: number;
    confidence: number;
    recentAccuracy: number;
  } | null {
    const records = this.getRecords()
      .filter(r => r.fundCode === fundCode && r.actualValue)
      .slice(0, 10);

    if (records.length === 0) {
      return null;
    }

    const avgError = records.reduce((sum, r) => sum + Math.abs(r.error), 0) / records.length;
    const recentAccuracy = 100 - avgError;

    const factor = this.getCorrectionFactors().find(f => f.fundCode === fundCode);

    return {
      recordCount: records.length,
      avgError,
      correctionFactor: factor?.factor || 1.0,
      confidence: factor?.confidence || 0,
      recentAccuracy,
    };
  }

  /**
   * 计算标准差
   */
  private calculateStdDev(values: number[]): number {
    if (values.length === 0) return 0;

    const avg = values.reduce((sum, v) => sum + v, 0) / values.length;
    const squaredDiffs = values.map(v => Math.pow(v - avg, 2));
    const variance = squaredDiffs.reduce((sum, v) => sum + v, 0) / values.length;

    return Math.sqrt(variance);
  }

  /**
   * 获取所有记录
   */
  private getRecords(): ValuationRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * 保存记录
   */
  private saveRecords(records: ValuationRecord[]): void {
    // 只保留最近的记录
    const sorted = records.sort((a, b) => b.timestamp - a.timestamp);
    const limited = sorted.slice(0, MAX_RECORDS * 10); // 每个基金最多保留记录

    localStorage.setItem(STORAGE_KEY, JSON.stringify(limited));
  }

  /**
   * 获取修正系数
   */
  private getCorrectionFactors(): CorrectionFactor[] {
    try {
      const data = localStorage.getItem(CORRECTION_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * 保存修正系数
   */
  private saveCorrectionFactor(factor: CorrectionFactor): void {
    const factors = this.getCorrectionFactors();
    const index = factors.findIndex(f => f.fundCode === factor.fundCode);

    if (index >= 0) {
      factors[index] = factor;
    } else {
      factors.push(factor);
    }

    localStorage.setItem(CORRECTION_KEY, JSON.stringify(factors));
  }

  /**
   * 清理过期数据
   */
  cleanupOldRecords(): void {
    const records = this.getRecords();
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;

    const filtered = records.filter(r => r.timestamp > thirtyDaysAgo);

    if (filtered.length < records.length) {
      this.saveRecords(filtered);
      console.log(`清理了 ${records.length - filtered.length} 条过期记录`);
    }
  }
}

export const valuationCorrection = new ValuationCorrection();
