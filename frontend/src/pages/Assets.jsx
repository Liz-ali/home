import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllProperties, getCurrentAccount, connectWallet, buyShare, getWeb3 } from '../utils/web3';

const propertyImages = {
  FR001: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&h=200&fit=crop',
  FR002: 'https://images.unsplash.com/photo-1513407030348-c983a97b98d8?w=400&h=200&fit=crop',
  FR003: 'https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?w=400&h=200&fit=crop',
  FR004: 'https://images.unsplash.com/photo-1552581234-26160f608093?w=400&h=200&fit=crop',
  FR005: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=200&fit=crop',
  FR006: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=400&h=200&fit=crop',
};

function Assets() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [buyAmount, setBuyAmount] = useState('');
  const [isBuying, setIsBuying] = useState(false);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [coupons, setCoupons] = useState(0);
  const [useCoupon, setUseCoupon] = useState(false);
  const [couponAmount, setCouponAmount] = useState(0);

  useEffect(() => {
    const savedCoupons = localStorage.getItem('gameCoupons');
    if (savedCoupons) {
      setCoupons(parseInt(savedCoupons));
    }
  }, []);

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    setLoading(true);
    const props = await getAllProperties();
    if (props.length === 0) {
      setProperties([
        {
          id: 'FR001',
          address: '北京·南锣鼓巷四合院',
          image: propertyImages.FR001,
          area: 280,
          value: '14',
          share: 20000,
          availableShare: 3000,
          name: '北京四合院',
          symbol: 'FR001',
          progress: 85,
        },
        {
          id: 'FR002',
          address: '苏州·留园景观房',
          image: propertyImages.FR002,
          area: 180,
          value: '7.5',
          share: 15000,
          availableShare: 6000,
          name: '留园景观房',
          symbol: 'FR002',
          progress: 60,
        },
        {
          id: 'FR003',
          address: '杭州·西湖畔别墅',
          image: propertyImages.FR003,
          area: 350,
          value: '16',
          share: 32000,
          availableShare: 17600,
          name: '西湖别墅',
          symbol: 'FR003',
          progress: 45,
        },
        {
          id: 'FR004',
          address: '上海·老洋房',
          image: propertyImages.FR004,
          area: 220,
          value: '22.5',
          share: 45000,
          availableShare: 27000,
          name: '上海老洋房',
          symbol: 'FR004',
          progress: 40,
        },
        {
          id: 'FR005',
          address: '上海·外滩',
          image: propertyImages.FR005,
          area: 280,
          value: '14',
          share: 100,
          availableShare: 0,
          name: '上海外滩',
          symbol: 'FR005',
          progress: 100,
        },
        {
          id: 'FR006',
          propertyAddress: '上海·虹桥机场',
          image: propertyImages.FR006,
          area: 5000,
          value: '50',
          share: 100000,
          availableShare: 98000,
          name: '虹桥机场',
          symbol: 'FR006',
          progress: 2,
        },
      ]);
    } else {
      setProperties(props.map(p => ({ ...p, image: propertyImages[p.id] || propertyImages.FR001 })));
    }
    setLoading(false);
  };

  const handleRefresh = () => {
    loadProperties();
  };

  const handleBuyClick = (property) => {
    setSelectedProperty(property);
    setBuyAmount('');
    setShowBuyModal(true);
  };

  const handleConfirmBuy = async () => {
    if (!buyAmount || parseFloat(buyAmount) <= 0) {
      alert('请输入有效的份额数量');
      return;
    }

    if (parseFloat(buyAmount) > selectedProperty.availableShare) {
      alert('购买数量超过可购买份额');
      return;
    }

    const pricePerShare = parseFloat(selectedProperty.value) / selectedProperty.share;
    const totalPrice = pricePerShare * parseFloat(buyAmount);

    const actualCouponAmount = useCoupon ? Math.max(1, Math.min(coupons, couponAmount)) : 0;
    
    if (actualCouponAmount > coupons) {
      alert('认购券数量不足');
      return;
    }

    let account = getCurrentAccount();
    if (!account) {
      const result = await connectWallet();
      if (!result.success) {
        alert(result.error);
        return;
      }
      account = result.account;
    }

    setIsBuying(true);
    try {
      // 关键修复：确保支付金额足够购买指定数量的份额
      // 认购券只是一个记录，实际支付金额必须能买到指定份额
      const finalPrice = totalPrice;
      
      const web3 = getWeb3();
      const tx = await buyShare(selectedProperty.address, parseFloat(buyAmount), {
        value: web3.utils.toWei(finalPrice.toString(), 'ether')
      });

      if (actualCouponAmount > 0) {
        const newCoupons = coupons - actualCouponAmount;
        setCoupons(newCoupons);
        localStorage.setItem('gameCoupons', newCoupons.toString());
      }

      alert(`购买成功！交易哈希: ${tx.transactionHash}`);
      setShowBuyModal(false);
      setBuyAmount('');
      setUseCoupon(false);
      setCouponAmount(0);
      loadProperties();
    } catch (error) {
      alert('购买失败: ' + error.message);
    } finally {
      setIsBuying(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary">数字资产</h1>
          <p className="text-text-light mt-2">浏览平台上所有可认购的房产数字资产</p>
        </div>
        <button
          onClick={handleRefresh}
          className="bg-primary hover:bg-primary-light text-white px-6 py-2 rounded-lg transition-colors flex items-center space-x-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>刷新列表</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="mt-4 text-text-light">加载中...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property, index) => (
            <div
              key={index}
              className="bg-white rounded-xl overflow-hidden shadow-card hover:shadow-xl transition-all duration-300 group"
            >
              <div className="h-48 overflow-hidden relative">
                <img
                  src={property.image}
                  alt={property.propertyAddress}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = `
                      <div class="w-full h-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                        <svg class="w-20 h-20 text-primary/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
                        </svg>
                      </div>
                    `;
                  }}
                />
                <div className="absolute top-3 left-3">
                  <span className="bg-white/90 backdrop-blur-sm text-primary px-2 py-1 rounded-full text-xs font-medium">
                    {property.id}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <Link to={`/property/${property.id}`} className="block text-lg font-serif font-bold text-text mb-2 group-hover:text-primary transition-colors">
                  {property.propertyAddress}
                </Link>
                <div className="space-y-2 text-sm text-text-light">
                  <div className="flex justify-between">
                    <span>面积</span>
                    <span>{property.area} ㎡</span>
                  </div>
                  <div className="flex justify-between">
                    <span>估值</span>
                    <span className="text-accent">{property.value} ETH</span>
                  </div>
                  <div className="flex justify-between">
                    <span>总份额</span>
                    <span>{property.share.toLocaleString()} 份</span>
                  </div>
                  <div className="flex justify-between">
                    <span>可购份额</span>
                    <span className="text-accent font-medium">{property.availableShare.toLocaleString()} 份</span>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-text-light">认购进度</span>
                    <span className="font-medium text-primary">{property.progress}%</span>
                  </div>
                  <div className="h-2 bg-border rounded-full overflow-hidden">
                    <div
                      className="h-full progress-bar rounded-full"
                      style={{ width: `${property.progress}%` }}
                    />
                  </div>
                </div>
                <button
                  onClick={() => handleBuyClick(property)}
                  className="w-full mt-4 bg-accent hover:bg-accent-light text-white py-2 rounded-lg font-medium transition-all duration-300 hover:shadow-lg hover:shadow-accent/40"
                >
                  立即认购
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showBuyModal && selectedProperty && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-2xl w-full max-w-md">
            <div className="p-6">
              <h3 className="text-xl font-serif font-bold text-text mb-4">购买份额</h3>
              <div className="bg-white rounded-lg p-4 mb-4">
                <p className="text-sm text-text-light mb-1">资产名称</p>
                <p className="font-bold text-text">{selectedProperty.address}</p>
              </div>
              <div className="bg-white rounded-lg p-4 mb-4">
                <p className="text-sm text-text-light mb-1">可购份额</p>
                <p className="font-bold text-accent">{selectedProperty.availableShare.toLocaleString()} 份</p>
              </div>
              <div className="bg-white rounded-lg p-4 mb-4">
                <p className="text-sm text-text-light mb-1">每份价格</p>
                <p className="font-bold text-accent text-lg">{(parseFloat(selectedProperty.value) / selectedProperty.share).toFixed(8)} ETH</p>
                <p className="text-xs text-text-light mt-1">({selectedProperty.value} ETH ÷ {selectedProperty.share.toLocaleString()} 份)</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-2">购买数量（份）</label>
                <input
                  type="number"
                  value={buyAmount}
                  onChange={(e) => setBuyAmount(e.target.value)}
                  placeholder="请输入购买数量"
                  min="1"
                  max={selectedProperty.availableShare}
                  className="w-full border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              {buyAmount && (
                <div className="space-y-2">
                  <p className="text-sm text-text-light">
                    总计: <span className="text-accent font-medium">{(parseFloat(buyAmount) * parseFloat(selectedProperty.value) / selectedProperty.share).toFixed(6)} ETH</span>
                  </p>
                </div>
              )}
              <div className="mt-4">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useCoupon}
                      onChange={(e) => {
                        setUseCoupon(e.target.checked);
                        if (e.target.checked && couponAmount === 0 && coupons > 0) {
                          setCouponAmount(1);
                        }
                      }}
                      disabled={coupons === 0}
                      className="w-4 h-4 text-primary rounded disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <span className="text-sm text-text-light">使用认购券兑换 (当前持有: 🎫 {coupons} 张)</span>
                  </label>
                  {useCoupon && coupons > 0 && (
                    <div className="mt-2 flex items-center space-x-2">
                      <input
                        type="number"
                        value={couponAmount}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || 0;
                          setCouponAmount(Math.max(1, Math.min(coupons, value)));
                        }}
                        placeholder="输入使用数量"
                        min="1"
                        max={coupons}
                        className="w-32 border border-border rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      />
                      <span className="text-sm text-text-light">张</span>
                    </div>
                  )}
                  {useCoupon && (
                    <p className="text-xs text-text-light mt-2">
                      💡 认购券是参与活动的奖励证明，使用后将被记录消耗
                    </p>
                  )}
                </div>
              <div className="flex space-x-4 mt-6">
                <button
                  onClick={() => setShowBuyModal(false)}
                  className="flex-1 border border-border hover:bg-border/50 text-text px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleConfirmBuy}
                  disabled={isBuying}
                  className="flex-1 bg-accent hover:bg-accent-light disabled:bg-gray-300 text-white px-4 py-2 rounded-lg font-medium transition-all disabled:cursor-not-allowed"
                >
                  {isBuying ? '购买中...' : '确认购买'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Assets;
