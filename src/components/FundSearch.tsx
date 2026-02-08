import { useState, useEffect } from 'react';
import { fundApi } from '../services/fundApi';
import { storage } from '../services/storage';
import type { FundSearchResult } from '../types/fund';
import { Search, Plus, Check, Loader2, X } from 'lucide-react';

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
      <div className="mb-4 relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
          <Search size={20} />
        </div>
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="输入基金代码或名称搜索"
          className="w-full pl-10 pr-4 py-3 border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
        />
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-2 text-neutral-500 dark:text-neutral-400 py-4">
          <Loader2 size={20} className="animate-spin" />
          <span>搜索中...</span>
        </div>
      )}

      {results.length > 0 && (
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-md overflow-hidden animate-slide-down">
          {results.map((fund) => (
            <div
              key={fund.code}
              className="flex items-center justify-between p-4 border-b border-neutral-100 dark:border-neutral-700 last:border-b-0 hover:bg-neutral-50 dark:hover:bg-neutral-700/50 transition-colors"
            >
              <div className="flex-1">
                <div className="font-medium text-neutral-900 dark:text-neutral-50">{fund.name}</div>
                <div className="text-sm text-neutral-500 dark:text-neutral-400">
                  {fund.code} | {fund.type}
                </div>
              </div>
              <button
                onClick={() => handleAdd(fund)}
                disabled={isFavorite(fund.code)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  isFavorite(fund.code)
                    ? 'bg-neutral-200 dark:bg-neutral-700 text-neutral-500 dark:text-neutral-400 cursor-not-allowed'
                    : 'bg-primary-500 text-white hover:bg-primary-600'
                }`}
              >
                {isFavorite(fund.code) ? (
                  <>
                    <Check size={16} />
                    已添加
                  </>
                ) : (
                  <>
                    <Plus size={16} />
                    添加
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {showDialog && selectedFund && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white dark:bg-neutral-800 rounded-lg p-6 w-full max-w-md mx-4 shadow-xl animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">添加持仓</h2>
              <button
                onClick={() => setShowDialog(false)}
                className="p-1 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-4 p-3 bg-neutral-50 dark:bg-neutral-700/50 rounded-lg">
              <div className="font-medium text-neutral-900 dark:text-neutral-50">{selectedFund.name}</div>
              <div className="text-sm text-neutral-500 dark:text-neutral-400">{selectedFund.code}</div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-rise-light dark:bg-rise-dark/20 text-rise dark:text-rise-light rounded-lg text-sm flex items-start gap-2">
                <span className="flex-1">{error}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  持有份额
                </label>
                <input
                  type="number"
                  value={shares}
                  onChange={(e) => setShares(e.target.value)}
                  placeholder="例如：1000"
                  className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  成本价
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  placeholder="例如：1.2345"
                  className="w-full px-3 py-2 border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleConfirmAdd}
                className="flex-1 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-all"
              >
                确认添加
              </button>
              <button
                onClick={() => setShowDialog(false)}
                className="flex-1 px-4 py-2 bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200 rounded-lg hover:bg-neutral-300 dark:hover:bg-neutral-600 transition-all"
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
