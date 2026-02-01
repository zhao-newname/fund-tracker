import type { StockHoldingDetail } from '../types/fund';
import { formatNumber } from '../utils/format';

interface HoldingsSummaryProps {
  holdings: StockHoldingDetail[];
}

export default function HoldingsSummary({ holdings }: HoldingsSummaryProps) {
  if (holdings.length === 0) {
    return null;
  }

  const totalRatio = holdings.reduce((sum, h) => sum + h.ratio, 0);
  const avgChange = holdings
    .filter(h => h.changePercent !== undefined)
    .reduce((sum, h) => sum + (h.changePercent || 0), 0) / holdings.length;

  const positiveCount = holdings.filter(h => (h.changePercent || 0) > 0).length;
  const negativeCount = holdings.filter(h => (h.changePercent || 0) < 0).length;

  return (
    <div className="mt-2 pt-2 border-t border-gray-200">
      <div className="text-xs text-gray-500 space-y-1">
        <div className="flex justify-between">
          <span>持仓覆盖率:</span>
          <span className="font-medium">{formatNumber(totalRatio, 1)}%</span>
        </div>
        <div className="flex justify-between">
          <span>重仓股涨跌:</span>
          <span className={avgChange >= 0 ? 'text-red-600' : 'text-green-600'}>
            {positiveCount}涨 {negativeCount}跌
          </span>
        </div>
      </div>
    </div>
  );
}
