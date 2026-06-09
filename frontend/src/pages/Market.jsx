import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Assets from './Assets';
import Marketplace from './Marketplace';

function Market() {
  const [activeTab, setActiveTab] = useState('primary');
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'secondary') {
      setActiveTab('secondary');
    }
  }, [searchParams]);

  return (
    <div className="min-h-[calc(100vh-120px)] animate-slide-up">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold text-primary">交易市场</h1>
            <p className="text-text-light mt-2">浏览和交易数字资产份额</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-card overflow-hidden">
          <div className="flex border-b border-border">
            <button
              onClick={() => setActiveTab('primary')}
              className={`flex-1 px-8 py-4 font-medium text-lg transition-all duration-300 relative ${
                activeTab === 'primary'
                  ? 'text-primary bg-primary/5'
                  : 'text-text-light hover:text-text hover:bg-gray-50'
              }`}
            >
              一级市场
              <span className="text-sm ml-2 text-text-light">| 资产认购</span>
              {activeTab === 'primary' && (
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-primary rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('secondary')}
              className={`flex-1 px-8 py-4 font-medium text-lg transition-all duration-300 relative ${
                activeTab === 'secondary'
                  ? 'text-primary bg-primary/5'
                  : 'text-text-light hover:text-text hover:bg-gray-50'
              }`}
            >
              二级市场
              <span className="text-sm ml-2 text-text-light">| 份额交易</span>
              {activeTab === 'secondary' && (
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-primary rounded-full" />
              )}
            </button>
          </div>

          <div className="p-4">
            {activeTab === 'primary' ? <Assets /> : <Marketplace />}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Market;