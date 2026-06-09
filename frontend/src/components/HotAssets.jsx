import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PropertyModal from './PropertyModal';
import { getAllProperties, getPropertyInfo } from '../utils/web3';

const propertyImages = {
  FR001: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&h=200&fit=crop',
  FR002: 'https://images.unsplash.com/photo-1513407030348-c983a97b98d8?w=400&h=200&fit=crop',
  FR003: 'https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?w=400&h=200&fit=crop',
  FR004: 'https://images.unsplash.com/photo-1552581234-26160f608093?w=400&h=200&fit=crop',
  FR005: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=200&fit=crop',
  FR006: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=400&h=200&fit=crop',
};

function HotAssets() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      const allProps = await getAllProperties();
      const propertyList = [];
      for (const prop of allProps) {
        const info = await getPropertyInfo(prop.address);
        if (info) {
          const totalShare = parseInt(info.share) || 0;
          const availableShare = parseInt(info.availableShare) || 0;
          const soldShare = totalShare - availableShare;
          const progress = totalShare > 0 ? Math.round((soldShare / totalShare) * 100) : 0;
          
          propertyList.push({
            id: info.id,
            title: info.propertyAddress,
            address: prop.address,
            image: propertyImages[info.id] || propertyImages.FR001,
            progress: progress,
            price: `${info.value} ETH`,
            shares: `已认购 ${soldShare.toLocaleString()} 份`,
            totalShare: totalShare,
            availableShare: availableShare,
            value: info.value,
          });
        }
      }
      setProperties(propertyList);
    } catch (error) {
      console.error('加载热门资产失败:', error);
    } finally {
      setLoading(false);
    }
  };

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
      
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="mt-4 text-text-light">加载中...</p>
        </div>
      ) : properties.length === 0 ? (
        <div className="text-center py-12">
          <svg className="w-20 h-20 text-primary/30 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
          </svg>
          <p className="text-text-light">暂无链上资产</p>
          <p className="text-sm text-text-light mt-2">快去添加数字资产吧</p>
        </div>
      ) : (
        <div className="space-y-4">
          {properties.map((asset) => (
            <div
              key={asset.address}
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
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate('/market?tab=primary');
                    }}
                    className="bg-primary/10 hover:bg-primary/20 text-primary px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    立即认购
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <PropertyModal
        asset={selectedAsset}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}

export default HotAssets;
