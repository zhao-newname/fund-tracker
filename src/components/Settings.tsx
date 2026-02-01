import { useState, useEffect } from 'react';
import { storage } from '../services/storage';

interface SettingsProps {
  onClose: () => void;
  onSave: () => void;
}

export default function Settings({ onClose, onSave }: SettingsProps) {
  const [refreshInterval, setRefreshInterval] = useState(30);

  useEffect(() => {
    const settings = storage.getSettings();
    setRefreshInterval(settings.refreshInterval);
  }, []);

  const handleSave = () => {
    storage.setSettings({ refreshInterval });
    onSave();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">设置</h2>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            刷新间隔（秒）
          </label>
          <select
            value={refreshInterval}
            onChange={(e) => setRefreshInterval(Number(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={10}>10秒</option>
            <option value={30}>30秒</option>
            <option value={60}>60秒</option>
            <option value={120}>120秒</option>
          </select>
          <p className="text-sm text-gray-500 mt-1">
            自动刷新基金估值数据的时间间隔
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            保存
          </button>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
          >
            取消
          </button>
        </div>
      </div>
    </div>
  );
}
