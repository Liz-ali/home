import { useState } from 'react';
import PropertyModal from './PropertyModal';

const hotAssets = [
  {
    id: 'FR001',
    title: '北京·南锣鼓巷四合院',
    image: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&h=200&fit=crop',
    progress: 85,
    price: '14 ETH',
    shares: '已认购 17,000 份',
  },
  {
    id: 'FR002',
    title: '苏州·留园景观房',
    image: 'https://images.unsplash.com/photo-1513407030348-c983a97b98d8?w=400&h=200&fit=crop',
    progress: 60,
    price: '7.5 ETH',
    shares: '已认购 9,000 份',
  },
  {
    id: 'FR003',
    title: '杭州·西湖畔别墅',
    image: 'https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?w=400&h=200&fit=crop',
    progress: 45,
    price: '16 ETH',
    shares: '已认购 6,750 份',
  },
];

function HotAssets() {
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCardClick = (asset) => {
    setSelectedAsset(asset);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedAsset(null);
  };

  return (
    <div className="bg-background rounded-2xl p-6 glow-effect">
      <h2 className="text-2xl font-serif font-bold text-primary mb-6 flex items-center">
        <span className="w-1 h-6 bg-accent mr-3 rounded-full" />
        热门数字资产
      </h2>
      
      <div className="space-y-4">
        {hotAssets.map((asset) => (
          <div
            key={asset.id}
            onClick={() => handleCardClick(asset)}
            className="bg-white rounded-xl overflow-hidden shadow-card hover:shadow-xl transition-all duration-300 cursor-pointer group animate-fadeIn"
          >
            <div className="flex">
              <div className="w-48 h-32 flex-shrink-0 overflow-hidden bg-gray-100">
                <img
                  src={asset.image}
                  alt={asset.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = `
                      <div class="w-full h-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                        <svg class="w-12 h-12 text-primary/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
                        </svg>
                      </div>
                    `;
                  }}
                />
              </div>
              <div className="flex-1 p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                      {asset.id}
                    </span>
                  </div>
                  <h3 className="text-lg font-serif font-bold text-text mb-2 group-hover:text-primary transition-colors">
                    {asset.title}
                  </h3>
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="text-accent">{asset.price}</span>
                    <span className="text-text-light">{asset.shares}</span>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-text-light">份额认购</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 h-2 bg-border rounded-full overflow-hidden">
                        <div
                          className="h-full progress-bar rounded-full transition-all duration-500"
                          style={{ width: `${asset.progress}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-primary">{asset.progress}%</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-end pr-4">
                <button className="bg-primary/10 hover:bg-primary/20 text-primary px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                  立即认购
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <PropertyModal
        asset={selectedAsset}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}

export default HotAssets;
