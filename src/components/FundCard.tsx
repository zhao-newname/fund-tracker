import type { Fund } from '../types/fund';
import { formatNumber, formatPercent } from '../utils/format';

interface FundCardProps {
  fund: Fund;
  holding?: { shares: number; cost: number };
  onRemove: (code: string) => void;
  onClick: (code: string) => void;
}

export default function FundCard({ fund, holding, onRemove, onClick }: FundCardProps) {
  // 优先显示估值涨跌幅，如果为0则显示实际涨跌幅
  const displayGrowth = fund.estimatedGrowth !== 0 ? fund.estimatedGrowth : fund.dayGrowth;
  const isPositive = displayGrowth >= 0;
  const growthColor = isPositive ? 'text-red-600' : 'text-green-600';

  // 计算当日收益和持有收益
  const dailyProfit = holding
    ? (fund.estimatedValue - fund.netValue) * holding.shares
    : 0;
  const totalProfit = holding
    ? (fund.estimatedValue - holding.cost) * holding.shares
    : 0;

  return (
    <div
      className="bg-white rounded-lg shadow-md p-4 cursor-pointer hover:shadow-lg transition-shadow"
      onClick={() => onClick(fund.code)}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-medium text-lg">{fund.name}</h3>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove(fund.code);
          }}
          className="text-gray-400 hover:text-red-500 text-xl"
        >
          ×
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">当日涨幅</span>
          <span className={`text-lg font-medium ${growthColor}`}>
            {formatPercent(displayGrowth)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">当日收益</span>
          <span className={`text-lg font-medium ${dailyProfit >= 0 ? 'text-red-600' : 'text-green-600'}`}>
            {formatNumber(dailyProfit, 2)}
          </span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <span className="text-sm text-gray-500">持有收益</span>
          <span className={`text-lg font-medium ${totalProfit >= 0 ? 'text-red-600' : 'text-green-600'}`}>
            {formatNumber(totalProfit, 2)}
          </span>
        </div>
      </div>
    </div>
  );
}
