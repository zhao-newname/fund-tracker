import { useState } from 'react';
import { storage } from '../services/storage';
import { formatPercent, formatCurrency } from '../utils/format';

interface CalculatorProps {
  fundCode: string;
  currentValue: number;
}

type InputMode = 'amount-profit' | 'amount-rate' | 'shares-cost';

interface InitialCalculatorValues {
  shares: string;
  cost: string;
  investAmount: string;
  profitAmount: string;
  investAmount2: string;
  profitRate: string;
}

export default function Calculator({ fundCode, currentValue }: CalculatorProps) {
  const [inputMode, setInputMode] = useState<InputMode>('amount-profit');

  const buildInitialValues = (): InitialCalculatorValues => {
    const holdings = storage.getHoldings();
    const holding = holdings[fundCode];

    if (!holding) {
      return {
        shares: '',
        cost: '',
        investAmount: '',
        profitAmount: '',
        investAmount2: '',
        profitRate: '',
      };
    }

    const investAmt = holding.shares * holding.cost;
    const currentMarketValue = holding.shares * currentValue;
    const profit = currentMarketValue - investAmt;
    const rate = investAmt > 0 ? (profit / investAmt) * 100 : 0;

    return {
      shares: holding.shares.toString(),
      cost: holding.cost.toString(),
      investAmount: investAmt.toFixed(2),
      profitAmount: profit.toFixed(2),
      investAmount2: investAmt.toFixed(2),
      profitRate: rate.toFixed(2),
    };
  };

  const [initialValues] = useState<InitialCalculatorValues>(() => buildInitialValues());

  // 方式1: 投入金额 + 持有收益
  const [investAmount, setInvestAmount] = useState(initialValues.investAmount);
  const [profitAmount, setProfitAmount] = useState(initialValues.profitAmount);

  // 方式2: 投入金额 + 收益率
  const [investAmount2, setInvestAmount2] = useState(initialValues.investAmount2);
  const [profitRate, setProfitRate] = useState(initialValues.profitRate);

  // 方式3: 份额 + 成本价（原有方式）
  const [shares, setShares] = useState(initialValues.shares);
  const [cost, setCost] = useState(initialValues.cost);

  const calculateFromAmountAndProfit = (silent: boolean = false) => {
    const invest = parseFloat(investAmount);
    const profit = parseFloat(profitAmount);

    if (isNaN(invest) || invest <= 0) {
      if (!silent) {
        alert('请输入有效的投入金额（必须大于0）');
      }
      return null;
    }

    if (isNaN(profit)) {
      if (!silent) {
        alert('请输入有效的收益金额（可以为负数）');
      }
      return null;
    }

    // 当前市值 = 投入金额 + 收益
    const marketValue = invest + profit;

    // 市值不能为负数或0
    if (marketValue <= 0) {
      if (!silent) {
        alert('当前市值不能为负数或0（投入金额 + 收益 > 0）');
      }
      return null;
    }

    // 份额 = 当前市值 / 当前净值
    const calculatedShares = marketValue / currentValue;
    // 成本价 = 投入金额 / 份额
    const calculatedCost = invest / calculatedShares;

    return { shares: calculatedShares, cost: calculatedCost };
  };

  const calculateFromAmountAndRate = (silent: boolean = false) => {
    const invest = parseFloat(investAmount2);
    const rate = parseFloat(profitRate);

    if (isNaN(invest) || invest <= 0) {
      if (!silent) {
        alert('请输入有效的投入金额（必须大于0）');
      }
      return null;
    }

    if (isNaN(rate)) {
      if (!silent) {
        alert('请输入有效的收益率（可以为负数）');
      }
      return null;
    }

    // 当前市值 = 投入金额 × (1 + 收益率)
    const marketValue = invest * (1 + rate / 100);

    // 市值不能为负数或0
    if (marketValue <= 0) {
      if (!silent) {
        alert('当前市值不能为负数或0（收益率不能低于-100%）');
      }
      return null;
    }

    // 份额 = 当前市值 / 当前净值
    const calculatedShares = marketValue / currentValue;
    // 成本价 = 投入金额 / 份额
    const calculatedCost = invest / calculatedShares;

    return { shares: calculatedShares, cost: calculatedCost };
  };

  const calculateFromSharesAndCost = (silent: boolean = false) => {
    const sharesNum = parseFloat(shares);
    const costNum = parseFloat(cost);

    if (isNaN(sharesNum) || isNaN(costNum) || sharesNum <= 0 || costNum <= 0) {
      if (!silent) {
        alert('请输入有效的份额和成本价');
      }
      return null;
    }

    return { shares: sharesNum, cost: costNum };
  };

  const handleSave = () => {
    let result = null;

    switch (inputMode) {
      case 'amount-profit':
        result = calculateFromAmountAndProfit();
        break;
      case 'amount-rate':
        result = calculateFromAmountAndRate();
        break;
      case 'shares-cost':
        result = calculateFromSharesAndCost();
        break;
    }

    if (!result) return;

    storage.updateHolding(fundCode, result.shares, result.cost);
    alert('保存成功');

    // 更新所有输入框
    setShares(result.shares.toString());
    setCost(result.cost.toString());

    const investAmt = result.shares * result.cost;
    const currentMarketValue = result.shares * currentValue;
    const profit = currentMarketValue - investAmt;
    const rate = investAmt > 0 ? (profit / investAmt) * 100 : 0;

    setInvestAmount(investAmt.toFixed(2));
    setProfitAmount(profit.toFixed(2));
    setInvestAmount2(investAmt.toFixed(2));
    setProfitRate(rate.toFixed(2));
  };

  // 计算预览数据
  let previewData = null;
  switch (inputMode) {
    case 'amount-profit':
      previewData = calculateFromAmountAndProfit(true);
      break;
    case 'amount-rate':
      previewData = calculateFromAmountAndRate(true);
      break;
    case 'shares-cost':
      previewData = calculateFromSharesAndCost(true);
      break;
  }

  const sharesNum = previewData?.shares || 0;
  const costNum = previewData?.cost || 0;
  const marketValue = currentValue * sharesNum;
  const profit = (currentValue - costNum) * sharesNum;
  const profitRateCalc = costNum > 0 ? ((currentValue - costNum) / costNum) * 100 : 0;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-bold mb-4">持仓计算器</h3>

      {/* 输入方式选择 */}
      <div className="mb-4">
        <label className="block text-sm text-gray-600 mb-2">输入方式</label>
        <div className="flex gap-2">
          <button
            onClick={() => setInputMode('amount-profit')}
            className={`flex-1 px-3 py-2 text-sm rounded-lg border ${
              inputMode === 'amount-profit'
                ? 'bg-blue-500 text-white border-blue-500'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            投入金额+收益
          </button>
          <button
            onClick={() => setInputMode('amount-rate')}
            className={`flex-1 px-3 py-2 text-sm rounded-lg border ${
              inputMode === 'amount-rate'
                ? 'bg-blue-500 text-white border-blue-500'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            投入金额+收益率
          </button>
          <button
            onClick={() => setInputMode('shares-cost')}
            className={`flex-1 px-3 py-2 text-sm rounded-lg border ${
              inputMode === 'shares-cost'
                ? 'bg-blue-500 text-white border-blue-500'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            份额+成本价
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {/* 方式1: 投入金额 + 持有收益 */}
        {inputMode === 'amount-profit' && (
          <>
            <div>
              <label className="block text-sm text-gray-600 mb-1">投入金额（元）</label>
              <input
                type="number"
                value={investAmount}
                onChange={(e) => setInvestAmount(e.target.value)}
                placeholder="请输入投入金额"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">持有收益（元）</label>
              <input
                type="number"
                value={profitAmount}
                onChange={(e) => setProfitAmount(e.target.value)}
                placeholder="请输入持有收益（可为负数）"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">提示：盈利输入正数，亏损输入负数</p>
            </div>
          </>
        )}

        {/* 方式2: 投入金额 + 收益率 */}
        {inputMode === 'amount-rate' && (
          <>
            <div>
              <label className="block text-sm text-gray-600 mb-1">投入金额（元）</label>
              <input
                type="number"
                value={investAmount2}
                onChange={(e) => setInvestAmount2(e.target.value)}
                placeholder="请输入投入金额"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">收益率（%）</label>
              <input
                type="number"
                value={profitRate}
                onChange={(e) => setProfitRate(e.target.value)}
                placeholder="请输入收益率"
                step="0.01"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">提示：盈利输入正数，亏损输入负数</p>
            </div>
          </>
        )}

        {/* 方式3: 份额 + 成本价 */}
        {inputMode === 'shares-cost' && (
          <>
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
              <label className="block text-sm text-gray-600 mb-1">成本价（元）</label>
              <input
                type="number"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder="请输入成本价"
                step="0.0001"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </>
        )}

        <button
          onClick={handleSave}
          className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          保存持仓
        </button>

        {/* 计算结果预览 */}
        {previewData && sharesNum > 0 && costNum > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
            <h4 className="text-sm font-medium text-gray-700 mb-3">持仓信息</h4>

            <div className="flex justify-between text-sm">
              <span className="text-gray-600">持有份额</span>
              <span className="font-medium">{sharesNum.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-600">成本价</span>
              <span className="font-medium">{formatCurrency(costNum)}</span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-600">当前净值</span>
              <span className="font-medium">{formatCurrency(currentValue)}</span>
            </div>

            <div className="h-px bg-gray-200 my-2"></div>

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
              <span className={`font-medium ${profitRateCalc >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                {formatPercent(profitRateCalc)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
