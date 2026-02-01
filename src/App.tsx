import { useState } from 'react';
import FundSearch from './components/FundSearch';
import FundList from './components/FundList';
import FundDetail from './components/FundDetail';

type View = 'list' | 'detail';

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
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-800">基金持仓</h1>
          <p className="text-sm text-gray-500 mt-1">实时估值 · 盘中预估</p>
        </div>
      </header>

      <main className="py-6">
        {view === 'list' ? (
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

      <footer className="bg-white border-t border-gray-200 py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
          数据来源：天天基金网 | 仅供参考，不作为投资依据
        </div>
      </footer>
    </div>
  );
}

export default App;
