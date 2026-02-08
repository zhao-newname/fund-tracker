import type { Fund } from '../types/fund';
import { formatNumber, formatPercent } from '../utils/format';
import { isTradingTime } from '../utils/tradingTime';
import { TrendingUp, TrendingDown, Wallet, Target } from 'lucide-react';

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
    <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-md p-6 mb-6 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="flex items-start space-x-3">
          <div className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
            <Wallet className="text-primary-600 dark:text-primary-400" size={24} />
          </div>
          <div className="flex-1">
            <div className="text-sm text-neutral-500 dark:text-neutral-400 mb-1">账户资产</div>
            <div className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">{formatNumber(totalAssets, 2)}</div>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className={`p-3 rounded-lg ${dailyProfit >= 0 ? 'bg-rise-light dark:bg-rise-dark/20' : 'bg-fall-light dark:bg-fall-dark/20'}`}>
            {dailyProfit >= 0 ? (
              <TrendingUp className="text-rise dark:text-rise-light" size={24} />
            ) : (
              <TrendingDown className="text-fall dark:text-fall-light" size={24} />
            )}
          </div>
          <div className="flex-1">
            <div className="text-sm text-neutral-500 dark:text-neutral-400 mb-1">当日收益</div>
            <div className={`text-2xl font-bold ${dailyProfit >= 0 ? 'text-rise dark:text-rise-light' : 'text-fall dark:text-fall-light'}`}>
              {dailyProfit >= 0 ? '+' : ''}{formatNumber(dailyProfit, 2)}
            </div>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className={`p-3 rounded-lg ${totalProfit >= 0 ? 'bg-rise-light dark:bg-rise-dark/20' : 'bg-fall-light dark:bg-fall-dark/20'}`}>
            <Target className={totalProfit >= 0 ? 'text-rise dark:text-rise-light' : 'text-fall dark:text-fall-light'} size={24} />
          </div>
          <div className="flex-1">
            <div className="text-sm text-neutral-500 dark:text-neutral-400 mb-1">持仓盈亏</div>
            <div className={`text-2xl font-bold ${totalProfit >= 0 ? 'text-rise dark:text-rise-light' : 'text-fall dark:text-fall-light'}`}>
              {totalProfit >= 0 ? '+' : ''}{formatNumber(totalProfit, 2)}
            </div>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className={`p-3 rounded-lg ${returnRate >= 0 ? 'bg-rise-light dark:bg-rise-dark/20' : 'bg-fall-light dark:bg-fall-dark/20'}`}>
            {returnRate >= 0 ? (
              <TrendingUp className="text-rise dark:text-rise-light" size={24} />
            ) : (
              <TrendingDown className="text-fall dark:text-fall-light" size={24} />
            )}
          </div>
          <div className="flex-1">
            <div className="text-sm text-neutral-500 dark:text-neutral-400 mb-1">收益率</div>
            <div className={`text-2xl font-bold ${returnRate >= 0 ? 'text-rise dark:text-rise-light' : 'text-fall dark:text-fall-light'}`}>
              {returnRate >= 0 ? '+' : ''}{formatPercent(returnRate)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
