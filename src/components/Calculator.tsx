import { useState, useEffect } from 'react';
import { storage } from '../services/storage';
import { formatPercent, formatCurrency } from '../utils/format';

interface CalculatorProps {
  fundCode: string;
  currentValue: number;
}

export default function Calculator({ fundCode, currentValue }: CalculatorProps) {
  const [shares, setShares] = useState('');
  const [cost, setCost] = useState('');

  useEffect(() => {
    const holdings = storage.getHoldings();
    const holding = holdings[fundCode];
    if (holding) {
      setShares(holding.shares.toString());
      setCost(holding.cost.toString());
    }
  }, [fundCode]);

  const handleSave = () => {
    const sharesNum = parseFloat(shares);
    const costNum = parseFloat(cost);

    if (isNaN(sharesNum) || isNaN(costNum) || sharesNum <= 0 || costNum <= 0) {
      alert('请输入有效的数字');
      return;
    }

    storage.updateHolding(fundCode, sharesNum, costNum);
    alert('保存成功');
  };

  const sharesNum = parseFloat(shares) || 0;
  const costNum = parseFloat(cost) || 0;
  const marketValue = currentValue * sharesNum;
  const profit = (currentValue - costNum) * sharesNum;
  const profitRate = costNum > 0 ? ((currentValue - costNum) / costNum) * 100 : 0;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-bold mb-4">持仓计算器</h3>

      <div className="space-y-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">持有份额</label>
          <input
            type="number"
            value={shares}
            onChange={(e) => setShares(e.target.value)}
            placeholder="请输入持有份额"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">成本价</label>
          <input
            type="number"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            placeholder="请输入成本价"
            step="0.0001"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button
          onClick={handleSave}
          className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          保存持仓
        </button>

        {sharesNum > 0 && costNum > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">持仓市值</span>
              <span className="font-medium">{formatCurrency(marketValue)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">持仓收益</span>
              <span className={`font-medium ${profit >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                {formatCurrency(profit)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">收益率</span>
              <span className={`font-medium ${profitRate >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                {formatPercent(profitRate)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
