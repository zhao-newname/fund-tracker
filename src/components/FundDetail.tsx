import { useState, useEffect, useCallback } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { Fund, FundHistoryItem } from '../types/fund';
import { fundApi } from '../services/fundApi';
import { formatNumber, formatPercent } from '../utils/format';
import { getTradingStatus } from '../utils/tradingTime';
import Calculator from './Calculator';
import HoldingsDisplay from './HoldingsDisplay';
import ValuationStats from './ValuationStats';
import { ArrowLeft, TrendingUp, TrendingDown, Loader2 } from 'lucide-react';

interface FundDetailProps {
  code: string;
  onBack: () => void;
}

export default function FundDetail({ code, onBack }: FundDetailProps) {
  const [fund, setFund] = useState<Fund | null>(null);
  const [history, setHistory] = useState<FundHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFundData = useCallback(async () => {
    setLoading(true);
    const [fundData, historyData] = await Promise.all([
      fundApi.getFundDetail(code),
      fundApi.getFundHistory(code, 30),
    ]);

    setFund(fundData);
    setHistory([...historyData].reverse());
    setLoading(false);
  }, [code]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadFundData();
  }, [loadFundData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex items-center gap-2 text-lg text-neutral-500 dark:text-neutral-400">
          <Loader2 size={24} className="animate-spin" />
          <span>加载中...</span>
        </div>
      </div>
    );
  }

  if (!fund) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg text-neutral-500 dark:text-neutral-400">基金数据加载失败</div>
      </div>
    );
  }

  const isPositive = fund.estimatedGrowth >= 0;
  const growthColor = isPositive ? 'text-rise dark:text-rise-light' : 'text-fall dark:text-fall-light';
  const tradingStatus = getTradingStatus();

  const chartData = history.map(item => ({
    date: item.FSRQ ? item.FSRQ.substring(5) : '',
    value: parseFloat(item.DWJZ) || 0,
  }));

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <button
        onClick={onBack}
        className="flex items-center gap-2 mb-4 px-4 py-2 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
      >
        <ArrowLeft size={20} />
        返回
      </button>

      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-md p-6 mb-4 animate-fade-in">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">{fund.name}</h2>
          <span className={`text-sm px-3 py-1 rounded-full ${
            tradingStatus.isTrading
              ? 'bg-fall-light dark:bg-fall-dark/20 text-fall dark:text-fall-light'
              : 'bg-neutral-100 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-400'
          }`}>
            {tradingStatus.description}
          </span>
        </div>
        <p className="text-neutral-500 dark:text-neutral-400 mb-4">{fund.code}</p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div>
            <div className="text-sm text-neutral-500 dark:text-neutral-400">最新净值</div>
            <div className="text-xl font-medium text-neutral-900 dark:text-neutral-50">{formatNumber(fund.netValue, 4)}</div>
          </div>
          <div>
            <div className="text-sm text-neutral-500 dark:text-neutral-400">
              {tradingStatus.isTrading ? '估算净值' : '最新净值'}
            </div>
            <div className={`text-xl font-medium ${tradingStatus.isTrading ? growthColor : 'text-neutral-900 dark:text-neutral-50'}`}>
              {formatNumber(fund.estimatedValue, 4)}
            </div>
          </div>
          <div>
            <div className="text-sm text-neutral-500 dark:text-neutral-400">
              {tradingStatus.isTrading ? '估算涨跌' : '涨跌幅'}
            </div>
            <div className={`flex items-center gap-1 text-xl font-medium ${tradingStatus.isTrading ? growthColor : 'text-neutral-400 dark:text-neutral-500'}`}>
              {tradingStatus.isTrading ? (
                <>
                  {isPositive ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                  {formatPercent(fund.estimatedGrowth)}
                </>
              ) : (
                '--'
              )}
            </div>
          </div>
          <div>
            <div className="text-sm text-neutral-500 dark:text-neutral-400">更新时间</div>
            <div className="text-sm text-neutral-700 dark:text-neutral-300">{fund.updateTime}</div>
          </div>
        </div>

        {/* 历史涨跌幅统计 */}
        {fund.weekGrowth !== undefined && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 pt-4 border-t border-neutral-100 dark:border-neutral-700">
            <div>
              <div className="text-sm text-neutral-500 dark:text-neutral-400">近7日涨跌</div>
              <div className={`text-lg font-medium ${fund.weekGrowth >= 0 ? 'text-rise dark:text-rise-light' : 'text-fall dark:text-fall-light'}`}>
                {fund.weekGrowth >= 0 ? '+' : ''}{formatPercent(fund.weekGrowth)}
              </div>
            </div>
            {fund.monthGrowth !== undefined && (
              <div>
                <div className="text-sm text-neutral-500 dark:text-neutral-400">近30日涨跌</div>
                <div className={`text-lg font-medium ${fund.monthGrowth >= 0 ? 'text-rise dark:text-rise-light' : 'text-fall dark:text-fall-light'}`}>
                  {fund.monthGrowth >= 0 ? '+' : ''}{formatPercent(fund.monthGrowth)}
                </div>
              </div>
            )}
          </div>
        )}

        {tradingStatus.isTrading && <ValuationStats fundCode={code} />}
      </div>

      {chartData.length > 0 && (
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-md p-6 mb-4">
          <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-50 mb-4">历史净值走势</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
              <XAxis dataKey="date" stroke="#737373" />
              <YAxis domain={['auto', 'auto']} stroke="#737373" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px'
                }}
              />
              <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="mb-4">
        <HoldingsDisplay fundCode={code} />
      </div>

      <Calculator key={code} fundCode={code} currentValue={fund.estimatedValue} />
    </div>
  );
}
