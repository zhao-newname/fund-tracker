import { useState, useEffect } from 'react';
import type { Fund } from '../types/fund';
import { fundApi } from '../services/fundApi';
import { storage } from '../services/storage';
import PortfolioSummary from './PortfolioSummary';
import { formatNumber, formatPercent } from '../utils/format';
import { isTradingTime } from '../utils/tradingTime';
import { RefreshCw, Trash2, Search } from 'lucide-react';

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
        <div className="text-center py-16 bg-white dark:bg-neutral-800 rounded-lg shadow-md">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-neutral-100 dark:bg-neutral-700 rounded-full">
              <Search className="text-neutral-400 dark:text-neutral-500" size={48} />
            </div>
          </div>
          <p className="text-lg text-neutral-700 dark:text-neutral-300 mb-2 font-medium">暂无持仓</p>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">请使用搜索功能添加基金</p>
        </div>
      </div>
    );
  }

  const sortedFunds = getSortedFunds();

  return (
    <div className="w-full max-w-6xl mx-auto p-4">
      <PortfolioSummary funds={funds} holdings={holdings} />

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">持仓明细</h2>
        <div className="flex gap-3 items-center">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-4 py-2 border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
          >
            <option value="default">默认排序</option>
            <option value="growth">按涨跌幅</option>
            <option value="dailyProfit">按当日收益</option>
            <option value="totalProfit">按持有收益</option>
          </select>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:bg-neutral-300 dark:disabled:bg-neutral-700 disabled:cursor-not-allowed transition-all"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            {loading ? '刷新中...' : '刷新'}
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-md overflow-hidden">
        {/* 表头 */}
        <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-700 font-medium text-sm text-neutral-700 dark:text-neutral-300">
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
          const growthColor = isPositive ? 'text-rise dark:text-rise-light' : 'text-fall dark:text-fall-light';

          return (
            <div
              key={fund.code}
              className="grid grid-cols-12 gap-4 px-4 py-4 border-b border-neutral-100 dark:border-neutral-700 last:border-b-0 hover:bg-neutral-50 dark:hover:bg-neutral-700/50 cursor-pointer transition-colors"
              onClick={() => onFundClick(fund.code)}
            >
              <div className="col-span-4">
                <div className="font-medium text-neutral-900 dark:text-neutral-50">{fund.name}</div>
              </div>
              <div className={`col-span-2 text-right font-medium ${growthColor}`}>
                {displayGrowth >= 0 ? '+' : ''}{formatPercent(displayGrowth)}
              </div>
              <div className={`col-span-2 text-right font-medium ${dailyProfit >= 0 ? 'text-rise dark:text-rise-light' : 'text-fall dark:text-fall-light'}`}>
                {dailyProfit >= 0 ? '+' : ''}{formatNumber(dailyProfit, 2)}
              </div>
              <div className={`col-span-3 text-right font-medium ${totalProfit >= 0 ? 'text-rise dark:text-rise-light' : 'text-fall dark:text-fall-light'}`}>
                {totalProfit >= 0 ? '+' : ''}{formatNumber(totalProfit, 2)}
              </div>
              <div className="col-span-1 text-right">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove(fund.code);
                  }}
                  className="p-1 text-neutral-400 hover:text-rise dark:hover:text-rise-light transition-colors"
                  title="删除"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
