import { useState, useEffect } from 'react';
import type { Fund } from '../types/fund';
import { fundApi } from '../services/fundApi';
import { storage } from '../services/storage';
import PortfolioSummary from './PortfolioSummary';
import { formatNumber, formatPercent } from '../utils/format';
import { isTradingTime } from '../utils/tradingTime';

interface FundListProps {
  onFundClick: (code: string) => void;
  onFundRemoved: () => void;
}

type SortOption = 'default' | 'growth' | 'dailyProfit' | 'totalProfit';

export default function FundList({ onFundClick, onFundRemoved }: FundListProps) {
  const [funds, setFunds] = useState<Fund[]>([]);
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [holdings, setHoldings] = useState<Record<string, { shares: number; cost: number }>>({});
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const isTrading = isTradingTime();

  useEffect(() => {
    loadFavorites();
    const interval = setInterval(loadFavorites, 30000); // 固定30秒刷新
    return () => clearInterval(interval);
  }, []);

  const loadFavorites = async () => {
    const codes = storage.getFavorites();
    setFavorites(codes);
    setHoldings(storage.getHoldings());
    const meta = storage.getFundMeta();

    const missingMetaCodes = codes.filter(code => !meta[code]);
    if (missingMetaCodes.length > 0) {
      try {
        const metaResults = await Promise.allSettled(
          missingMetaCodes.map(code => fundApi.searchFund(code))
        );

        missingMetaCodes.forEach((code, index) => {
          const result = metaResults[index];
          if (result && result.status === 'fulfilled') {
            const exactMatch = result.value.find(item => item.code === code);
            if (exactMatch) {
              storage.updateFundMeta(code, exactMatch.name, exactMatch.type);
              meta[code] = { name: exactMatch.name, type: exactMatch.type };
            }
          }
        });
      } catch (error) {
        console.error('Load fund meta error:', error);
      }
    }

    if (codes.length === 0) {
      setFunds([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const fundPromises = codes.map(code => fundApi.getFundDetail(code));
      const results = await Promise.allSettled(fundPromises);
      const resolvedFunds: Fund[] = [];

      codes.forEach((code, index) => {
        const result = results[index];
        if (result && result.status === 'fulfilled' && result.value) {
          resolvedFunds.push(result.value);
          return;
        }

        const metaInfo = meta[code];
        resolvedFunds.push({
          code,
          name: metaInfo?.name || code,
          type: metaInfo?.type || '',
          netValue: 0,
          estimatedValue: 0,
          dayGrowth: 0,
          estimatedGrowth: 0,
          updateTime: '',
          estimateMethod: 'holding',
        });
      });

      setFunds(resolvedFunds);
    } catch (error) {
      console.error('Load favorites error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = (code: string) => {
    storage.removeFavorite(code);
    storage.removeHolding(code);
    storage.removeFundMeta(code);
    loadFavorites();
    onFundRemoved();
  };

  const handleRefresh = () => {
    loadFavorites();
  };

  const calculateDailyProfit = (fund: Fund, holding?: { shares: number; cost: number }) => {
    if (!holding) return 0;

    if (isTrading) {
      return (fund.estimatedValue - fund.netValue) * holding.shares;
    }

    if (!fund.dayGrowth) {
      return 0;
    }

    const prevNetValue = fund.netValue / (1 + fund.dayGrowth / 100);
    return (fund.netValue - prevNetValue) * holding.shares;
  };

  // 排序函数
  const getSortedFunds = () => {
    const fundsWithProfit = funds.map(fund => {
      const holding = holdings[fund.code];
      const dailyProfit = calculateDailyProfit(fund, holding);
      const totalProfit = holding ? (fund.estimatedValue - holding.cost) * holding.shares : 0;
      return { fund, dailyProfit, totalProfit };
    });

    switch (sortBy) {
      case 'growth':
        return fundsWithProfit.sort((a, b) => b.fund.estimatedGrowth - a.fund.estimatedGrowth);
      case 'dailyProfit':
        return fundsWithProfit.sort((a, b) => b.dailyProfit - a.dailyProfit);
      case 'totalProfit':
        return fundsWithProfit.sort((a, b) => b.totalProfit - a.totalProfit);
      default:
        return fundsWithProfit;
    }
  };

  if (favorites.length === 0) {
    return (
      <div className="w-full max-w-4xl mx-auto p-4">
        <div className="text-center py-12">
          <p className="text-lg text-gray-500 mb-4">暂无持仓</p>
          <p className="text-sm text-gray-400">请使用搜索功能添加基金</p>
        </div>
      </div>
    );
  }

  const sortedFunds = getSortedFunds();

  return (
    <div className="w-full max-w-6xl mx-auto p-4">
      <PortfolioSummary funds={funds} holdings={holdings} />

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">持仓明细</h2>
        <div className="flex gap-2 items-center">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="default">默认排序</option>
            <option value="growth">按涨跌幅</option>
            <option value="dailyProfit">按当日收益</option>
            <option value="totalProfit">按持有收益</option>
          </select>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300"
          >
            {loading ? '刷新中...' : '刷新'}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* 表头 */}
        <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-gray-50 border-b border-gray-200 font-medium text-sm text-gray-700">
          <div className="col-span-4">基金名称</div>
          <div className="col-span-2 text-right">当日涨幅</div>
          <div className="col-span-2 text-right">当日收益</div>
          <div className="col-span-3 text-right">持有收益</div>
          <div className="col-span-1 text-right">操作</div>
        </div>

        {/* 列表内容 */}
        {sortedFunds.map(({ fund, dailyProfit, totalProfit }) => {
          // 优先显示估值涨跌幅，如果为0则显示实际涨跌幅
          const displayGrowth = fund.estimatedGrowth !== 0 ? fund.estimatedGrowth : fund.dayGrowth;
          const isPositive = displayGrowth >= 0;
          const growthColor = isPositive ? 'text-red-600' : 'text-green-600';

          return (
            <div
              key={fund.code}
              className="grid grid-cols-12 gap-4 px-4 py-4 border-b last:border-b-0 hover:bg-gray-50 cursor-pointer"
              onClick={() => onFundClick(fund.code)}
            >
              <div className="col-span-4">
                <div className="font-medium">{fund.name}</div>
              </div>
              <div className={`col-span-2 text-right font-medium ${growthColor}`}>
                {formatPercent(displayGrowth)}
              </div>
              <div className={`col-span-2 text-right font-medium ${dailyProfit >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                {formatNumber(dailyProfit, 2)}
              </div>
              <div className={`col-span-3 text-right font-medium ${totalProfit >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                {formatNumber(totalProfit, 2)}
              </div>
              <div className="col-span-1 text-right">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove(fund.code);
                  }}
                  className="text-gray-400 hover:text-red-500 text-xl"
                >
                  ×
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
