import type { Fund } from '../types/fund';
import { formatNumber, formatPercent } from '../utils/format';
import { isTradingTime } from '../utils/tradingTime';

interface PortfolioSummaryProps {
  funds: Fund[];
  holdings: Record<string, { shares: number; cost: number }>;
}

export default function PortfolioSummary({ funds, holdings }: PortfolioSummaryProps) {
  // 计算总资产、当日收益、总收益
  let totalAssets = 0;
  let totalCost = 0;
  let dailyProfit = 0;
  const isTrading = isTradingTime();

  funds.forEach(fund => {
    const holding = holdings[fund.code];
    if (holding) {
      const currentValue = fund.estimatedValue * holding.shares;
      const costValue = holding.cost * holding.shares;
      let prevValue = fund.netValue * holding.shares;
      if (!isTrading && fund.dayGrowth) {
        const prevNetValue = fund.netValue / (1 + fund.dayGrowth / 100);
        prevValue = prevNetValue * holding.shares;
      }

      totalAssets += currentValue;
      totalCost += costValue;
      dailyProfit += (currentValue - prevValue);
    }
  });

  const totalProfit = totalAssets - totalCost;
  const returnRate = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <div className="text-sm text-gray-500">账户资产</div>
          <div className="text-2xl font-bold">{formatNumber(totalAssets, 2)}</div>
        </div>
        <div>
          <div className="text-sm text-gray-500">当日收益</div>
          <div className={`text-2xl font-bold ${dailyProfit >= 0 ? 'text-red-600' : 'text-green-600'}`}>
            {formatNumber(dailyProfit, 2)}
          </div>
        </div>
        <div>
          <div className="text-sm text-gray-500">持仓盈亏</div>
          <div className={`text-2xl font-bold ${totalProfit >= 0 ? 'text-red-600' : 'text-green-600'}`}>
            {formatNumber(totalProfit, 2)}
          </div>
        </div>
        <div>
          <div className="text-sm text-gray-500">收益率</div>
          <div className={`text-2xl font-bold ${returnRate >= 0 ? 'text-red-600' : 'text-green-600'}`}>
            {formatPercent(returnRate)}
          </div>
        </div>
      </div>
    </div>
  );
}
