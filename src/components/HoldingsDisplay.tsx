import { useState, useEffect, useCallback } from 'react';
import type { StockHoldingDetail } from '../types/fund';
import { valuationCalculator } from '../services/valuationCalculator';
import { formatNumber, formatPercent, formatTimestamp } from '../utils/format';

interface HoldingsDisplayProps {
  fundCode: string;
}

export default function HoldingsDisplay({ fundCode }: HoldingsDisplayProps) {
  const [holdings, setHoldings] = useState<StockHoldingDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHoldings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await valuationCalculator.getFundHoldingsWithPrice(fundCode);
      setHoldings(data);
    } catch (err) {
      setError('加载持仓数据失败');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [fundCode]);

  useEffect(() => {
    void loadHoldings();
  }, [loadHoldings]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold mb-4">持仓明细</h3>
        <div className="text-center text-gray-500">加载中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold mb-4">持仓明细</h3>
        <div className="text-center text-red-500">{error}</div>
      </div>
    );
  }

  if (holdings.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold mb-4">持仓明细</h3>
        <div className="text-center text-gray-500">暂无持仓数据</div>
      </div>
    );
  }

  const totalRatio = holdings.reduce((sum, h) => sum + h.ratio, 0);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold">持仓明细（前十大重仓股）</h3>
        <button
          onClick={loadHoldings}
          className="text-sm text-blue-500 hover:text-blue-600"
        >
          刷新
        </button>
      </div>

      <div className="mb-4 text-sm text-gray-500">
        持仓覆盖率: {formatNumber(totalRatio, 2)}%
        <span className="ml-2 text-xs">
          （数据来源：最新季报）
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 px-2">序号</th>
              <th className="text-left py-2 px-2">股票代码</th>
              <th className="text-left py-2 px-2">股票名称</th>
              <th className="text-right py-2 px-2">持仓比例</th>
                <th className="text-right py-2 px-2">最新价</th>
                <th className="text-right py-2 px-2">涨跌幅</th>
                <th className="text-right py-2 px-2">来源</th>
                <th className="text-right py-2 px-2">更新时间</th>
            </tr>
          </thead>
          <tbody>
            {holdings.map((holding, index) => {
              const hasPrice = holding.currentPrice !== undefined;
              const changeColor = holding.changePercent
                ? holding.changePercent >= 0
                  ? 'text-red-600'
                  : 'text-green-600'
                : '';

              return (
                <tr
                  key={holding.code || `${holding.name}-${index}`}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="py-2 px-2">{index + 1}</td>
                  <td className="py-2 px-2 font-mono text-xs">{holding.code || '--'}</td>
                  <td className="py-2 px-2">{holding.name}</td>
                  <td className="py-2 px-2 text-right font-medium">
                    {formatNumber(holding.ratio, 2)}%
                  </td>
                  <td className="py-2 px-2 text-right">
                    {hasPrice ? formatNumber(holding.currentPrice!, 2) : '--'}
                  </td>
                  <td className={`py-2 px-2 text-right font-medium ${changeColor}`}>
                    {holding.changePercent !== undefined
                      ? formatPercent(holding.changePercent)
                      : '--'}
                  </td>
                  <td className="py-2 px-2 text-right text-xs text-gray-500">
                    {holding.quoteSource ? holding.quoteSource.toUpperCase() : '--'}
                  </td>
                  <td className="py-2 px-2 text-right text-xs text-gray-500">
                    {formatTimestamp(holding.quoteTime)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 text-xs text-gray-400">
        <p>* 持仓数据来自基金最新季报，可能与实际持仓有差异</p>
        <p>* 股票价格为实时数据，仅供参考</p>
      </div>
    </div>
  );
}
