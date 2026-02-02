import { useState, useEffect } from 'react';
import { fundApi } from '../services/fundApi';
import { storage } from '../services/storage';
import type { FundSearchResult } from '../types/fund';

interface FundSearchProps {
  onFundAdded: () => void;
}

export default function FundSearch({ onFundAdded }: FundSearchProps) {
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState<FundSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [selectedFund, setSelectedFund] = useState<FundSearchResult | null>(null);
  const [shares, setShares] = useState('');
  const [cost, setCost] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setFavorites(storage.getFavorites());
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      const query = keyword.trim();
      if (query) {
        setLoading(true);
        try {
          const data = await fundApi.searchFund(query);
          if (active) {
            setResults(data);
          }
        } catch (error) {
          console.error('Search fund error:', error);
          if (active) {
            setResults([]);
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      } else {
        setResults([]);
        setLoading(false);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [keyword]);

  const handleAdd = (fund: FundSearchResult) => {
    setSelectedFund(fund);
    setShares('');
    setCost('');
    setError('');
    setShowDialog(true);
  };

  const handleConfirmAdd = () => {
    if (!selectedFund) return;

    // 验证输入
    if (!shares || parseFloat(shares) <= 0) {
      setError('请输入有效的持有份额');
      return;
    }
    if (!cost || parseFloat(cost) <= 0) {
      setError('请输入有效的成本价');
      return;
    }

    // 保存数据
    storage.addFavorite(selectedFund.code);
    storage.updateHolding(selectedFund.code, parseFloat(shares), parseFloat(cost));
    storage.updateFundMeta(selectedFund.code, selectedFund.name, selectedFund.type);
    setFavorites(storage.getFavorites());
    setShowDialog(false);
    setKeyword('');
    setResults([]);
    onFundAdded();
  };

  const isFavorite = (code: string) => favorites.includes(code);

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <div className="mb-4">
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="输入基金代码或名称搜索"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {loading && (
        <div className="text-center text-gray-500">搜索中...</div>
      )}

      {results.length > 0 && (
        <div className="bg-white rounded-lg shadow-md">
          {results.map((fund) => (
            <div
              key={fund.code}
              className="flex items-center justify-between p-4 border-b last:border-b-0 hover:bg-gray-50"
            >
              <div className="flex-1">
                <div className="font-medium">{fund.name}</div>
                <div className="text-sm text-gray-500">
                  {fund.code} | {fund.type}
                </div>
              </div>
              <button
                onClick={() => handleAdd(fund)}
                disabled={isFavorite(fund.code)}
                className={`px-4 py-2 rounded-lg ${
                  isFavorite(fund.code)
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                {isFavorite(fund.code) ? '已添加' : '添加'}
              </button>
            </div>
          ))}
        </div>
      )}

      {showDialog && selectedFund && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">添加持仓</h2>
            <div className="mb-4">
              <div className="font-medium">{selectedFund.name}</div>
              <div className="text-sm text-gray-500">{selectedFund.code}</div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  持有份额
                </label>
                <input
                  type="number"
                  value={shares}
                  onChange={(e) => setShares(e.target.value)}
                  placeholder="例如：1000"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  成本价
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  placeholder="例如：1.2345"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleConfirmAdd}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                确认添加
              </button>
              <button
                onClick={() => setShowDialog(false)}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
