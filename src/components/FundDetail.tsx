import { useState, useEffect, useCallback } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { Fund, FundHistoryItem } from '../types/fund';
import { fundApi } from '../services/fundApi';
import { formatNumber, formatPercent } from '../utils/format';
import { getTradingStatus } from '../utils/tradingTime';
import Calculator from './Calculator';
import HoldingsDisplay from './HoldingsDisplay';
import ValuationStats from './ValuationStats';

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
        <div className="text-lg text-gray-500">加载中...</div>
      </div>
    );
  }

  if (!fund) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg text-gray-500">基金数据加载失败</div>
      </div>
    );
  }

  const isPositive = fund.estimatedGrowth >= 0;
  const growthColor = isPositive ? 'text-red-600' : 'text-green-600';
  const tradingStatus = getTradingStatus();

  const chartData = history.map(item => ({
    date: item.FSRQ ? item.FSRQ.substring(5) : '',
    value: parseFloat(item.DWJZ) || 0,
  }));

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <button
        onClick={onBack}
        className="mb-4 px-4 py-2 text-blue-500 hover:text-blue-600"
      >
        ← 返回
      </button>

      <div className="bg-white rounded-lg shadow-md p-6 mb-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-bold">{fund.name}</h2>
          <span className={`text-sm px-3 py-1 rounded ${
            tradingStatus.isTrading
              ? 'bg-green-100 text-green-700'
              : 'bg-gray-100 text-gray-600'
          }`}>
            {tradingStatus.description}
          </span>
        </div>
        <p className="text-gray-500 mb-4">{fund.code}</p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div>
            <div className="text-sm text-gray-500">最新净值</div>
            <div className="text-xl font-medium">{formatNumber(fund.netValue, 4)}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">
              {tradingStatus.isTrading ? '估算净值' : '最新净值'}
            </div>
            <div className={`text-xl font-medium ${tradingStatus.isTrading ? growthColor : ''}`}>
              {formatNumber(fund.estimatedValue, 4)}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500">
              {tradingStatus.isTrading ? '估算涨跌' : '涨跌幅'}
            </div>
            <div className={`text-xl font-medium ${tradingStatus.isTrading ? growthColor : 'text-gray-400'}`}>
              {tradingStatus.isTrading ? formatPercent(fund.estimatedGrowth) : '--'}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500">更新时间</div>
            <div className="text-sm">{fund.updateTime}</div>
          </div>
        </div>

        {/* 历史涨跌幅统计 */}
        {fund.weekGrowth !== undefined && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 pt-4 border-t border-gray-100">
            <div>
              <div className="text-sm text-gray-500">近7日涨跌</div>
              <div className={`text-lg font-medium ${fund.weekGrowth >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                {formatPercent(fund.weekGrowth)}
              </div>
            </div>
            {fund.monthGrowth !== undefined && (
              <div>
                <div className="text-sm text-gray-500">近30日涨跌</div>
                <div className={`text-lg font-medium ${fund.monthGrowth >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {formatPercent(fund.monthGrowth)}
                </div>
              </div>
            )}
          </div>
        )}

        {tradingStatus.isTrading && <ValuationStats fundCode={code} />}
      </div>

      {chartData.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-4">
          <h3 className="text-lg font-bold mb-4">历史净值走势</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={['auto', 'auto']} />
              <Tooltip />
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
