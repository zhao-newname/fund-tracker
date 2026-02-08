import { useState } from 'react';
import FundSearch from './components/FundSearch';
import FundList from './components/FundList';
import FundDetail from './components/FundDetail';
import DataSourceTest from './components/DataSourceTest';
import { TestTube2, ArrowLeft } from 'lucide-react';

type View = 'list' | 'detail' | 'test';

function App() {
  const [view, setView] = useState<View>('list');
  const [selectedFundCode, setSelectedFundCode] = useState<string>('');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleFundClick = (code: string) => {
    setSelectedFundCode(code);
    setView('detail');
  };

  const handleBack = () => {
    setView('list');
    setSelectedFundCode('');
  };

  const handleFundAdded = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleFundRemoved = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <header className="bg-white dark:bg-neutral-800 shadow-sm border-b border-neutral-200 dark:border-neutral-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">基金持仓</h1>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">实时估值 · 盘中预估</p>
            </div>
            <button
              onClick={() => setView(view === 'test' ? 'list' : 'test')}
              className="flex items-center gap-2 px-4 py-2 text-sm bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 text-neutral-700 dark:text-neutral-200 rounded-lg transition-colors"
            >
              {view === 'test' ? (
                <>
                  <ArrowLeft size={16} />
                  返回主页
                </>
              ) : (
                <>
                  <TestTube2 size={16} />
                  数据源测试
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="py-6">
        {view === 'test' ? (
          <DataSourceTest />
        ) : view === 'list' ? (
          <>
            <FundSearch key={refreshKey} onFundAdded={handleFundAdded} />
            <div className="mt-6">
              <FundList key={refreshKey} onFundClick={handleFundClick} onFundRemoved={handleFundRemoved} />
            </div>
          </>
        ) : (
          <FundDetail code={selectedFundCode} onBack={handleBack} />
        )}
      </main>

      <footer className="bg-white dark:bg-neutral-800 border-t border-neutral-200 dark:border-neutral-700 py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-neutral-500 dark:text-neutral-400">
          数据来源：天天基金网 | 仅供参考，不作为投资依据
        </div>
      </footer>
    </div>
  );
}

export default App;
