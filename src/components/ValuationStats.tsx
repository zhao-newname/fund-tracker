import { useState, useEffect } from 'react';
import { valuationCorrection } from '../services/valuationCorrection';
import { formatNumber } from '../utils/format';

interface ValuationStatsProps {
  fundCode: string;
}

export default function ValuationStats({ fundCode }: ValuationStatsProps) {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    loadStats();
  }, [fundCode]);

  const loadStats = () => {
    const data = valuationCorrection.getStatistics(fundCode);
    setStats(data);
  };

  if (!stats || stats.recordCount === 0) {
    return null;
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
      <h4 className="text-sm font-medium text-blue-900 mb-2">估值修正统计</h4>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
        <div>
          <div className="text-blue-600">样本数量</div>
          <div className="font-medium text-blue-900">{stats.recordCount} 天</div>
        </div>
        <div>
          <div className="text-blue-600">平均误差</div>
          <div className="font-medium text-blue-900">
            {formatNumber(stats.avgError, 2)}%
          </div>
        </div>
        <div>
          <div className="text-blue-600">修正系数</div>
          <div className="font-medium text-blue-900">
            {formatNumber(stats.correctionFactor, 4)}
          </div>
        </div>
        <div>
          <div className="text-blue-600">准确度</div>
          <div className="font-medium text-blue-900">
            {formatNumber(stats.recentAccuracy, 1)}%
          </div>
        </div>
      </div>
      <div className="mt-2 text-xs text-blue-700">
        * 基于最近{stats.recordCount}天的估值数据自动修正
      </div>
    </div>
  );
}
