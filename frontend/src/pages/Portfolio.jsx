import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCurrentAccount, connectWallet, getOwnerProperties, getAllProperties, getPropertyInfo, calculatePortfolioReturn, calculatePropertyReturn } from '../utils/web3';

const propertyImages = {
  FR001: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&h=200&fit=crop',
  FR002: 'https://images.unsplash.com/photo-1513407030348-c983a97b98d8?w=400&h=200&fit=crop',
  FR003: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&h=200&fit=crop',
  FR004: 'https://images.unsplash.com/photo-1552581234-26160f608093?w=400&h=200&fit=crop',
  FR005: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=200&fit=crop',
  FR006: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=400&h=200&fit=crop',
};

function Portfolio() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalValue, setTotalValue] = useState(0);
  const [roi, setRoi] = useState(0);
  const [capitalGain, setCapitalGain] = useState(0);
  const [holdingIncome, setHoldingIncome] = useState(0);
  const [transactionCost, setTransactionCost] = useState(0);
  const [fundOpportunityCost, setFundOpportunityCost] = useState(0);
  const [netProfit, setNetProfit] = useState(0);
  const [gasCost, setGasCost] = useState(0);
  const [platformFee, setPlatformFee] = useState(0);
  const [hasShares, setHasShares] = useState(false);
  const [hasMarketData, setHasMarketData] = useState(false);
  const [portfolioData, setPortfolioData] = useState([]);
  const account = getCurrentAccount();
  const navigate = useNavigate();

  useEffect(() => {
    loadPortfolio();
  }, []);

  const loadPortfolio = async () => {
    setLoading(true);
    try {
      const owner = getCurrentAccount();
      if (owner) {
        const ownerProps = await getOwnerProperties(owner);
        const allProps = await getAllProperties();
        const combined = [...ownerProps, ...allProps];
        const uniqueMap = {};
        for (const prop of combined) {
          if (!uniqueMap[prop.id]) {
            uniqueMap[prop.id] = prop;
          }
        }
        const unique = Object.values(uniqueMap);
        
        const finalProps = [];
        const portfolioData = [];
        for (const prop of unique) {
          const fullInfo = await getPropertyInfo(prop.address);
          if (fullInfo) {
            const returnInfo = await calculatePropertyReturn(prop.address);
            finalProps.push({
              ...fullInfo,
              address: prop.address,
              image: propertyImages[fullInfo.id] || propertyImages.FR001,
              roi: returnInfo.roi,
              netProfit: returnInfo.netProfit,
            });
            if (fullInfo.userShare && parseInt(fullInfo.userShare) > 0) {
              portfolioData.push({
                ...fullInfo,
                address: prop.address,
                ...returnInfo,
              });
            }
          }
        }
        setProperties(finalProps);
        setPortfolioData(portfolioData);
        
        const portfolioReturn = await calculatePortfolioReturn();
        setTotalValue(portfolioReturn.totalValue);
        setRoi(portfolioReturn.roi);
        setCapitalGain(portfolioReturn.capitalGain);
        setHoldingIncome(portfolioReturn.holdingIncome);
        setTransactionCost(portfolioReturn.totalTransactionCost);
        setFundOpportunityCost(portfolioReturn.fundOpportunityCost);
        setNetProfit(portfolioReturn.netProfit);
        setGasCost(portfolioReturn.gasCost);
        setPlatformFee(portfolioReturn.platformFee);
        setHasShares(portfolioReturn.hasShares);
        setHasMarketData(portfolioReturn.hasMarketData);
      }
    } catch (error) {
      console.error('Load portfolio error:', error);
      setProperties([]);
    }
    setLoading(false);
  };

  const handleConnect = async () => {
    const result = await connectWallet();
    if (result.success) {
      loadPortfolio();
    }
  };

  const handleRefresh = () => {
    loadPortfolio();
  };

  const handleTransfer = (property) => {
    if (property.userShare && property.userShare > 0) {
      navigate(`/market?tab=secondary&propertyId=${property.id}&shareAmount=${property.userShare}`);
    } else {
      alert('您当前没有持有该资产的份额，无法转让');
    }
  };

  if (!account) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-background rounded-2xl p-12 text-center">
          <svg className="w-20 h-20 text-primary/30 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
          </svg>
          <h2 className="text-xl font-serif font-bold text-text mb-2">请连接钱包</h2>
          <p className="text-text-light mb-6">连接钱包后可查看您的资产持仓</p>
          <button
            onClick={handleConnect}
            className="bg-accent hover:bg-accent-light text-white px-8 py-3 rounded-full font-medium transition-colors"
          >
            连接钱包
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary">我的持仓</h1>
          <p className="text-text-light mt-2">查看您持有的数字资产份额</p>
        </div>
        <button
          onClick={handleRefresh}
          className="bg-primary hover:bg-primary-light text-white px-6 py-2 rounded-lg transition-colors flex items-center space-x-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>刷新持仓</span>
        </button>
      </div>

      <div className="bg-gradient-to-r from-primary to-primary-light rounded-2xl p-6 text-white mb-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/70 text-sm">总资产价值</p>
            <p className="text-3xl font-bold mt-1">{totalValue.toFixed(4)} ETH</p>
            <p className="text-white/70 text-sm mt-2">持仓份额: {properties.reduce((sum, p) => sum + (p.userShare || 0), 0)} 份</p>
          </div>
          <div className="text-right">
          <div className="bg-white/20 rounded-xl p-4">
            <p className="text-sm text-white/70">综合ROI</p>
            <p className={`text-xl font-bold ${roi > 0 ? 'text-green-300' : roi < 0 ? 'text-red-300' : 'text-gray-400'}`}>
              {roi !== 0 ? `${roi >= 0 ? '+' : ''}${roi.toFixed(2)}%` : '--'}
            </p>
            {roi !== 0 && (
              <div className="text-xs text-white/50 mt-3 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-green-300">资本利得:</span>
                  <span>{capitalGain >= 0 ? '+' : ''}{capitalGain.toFixed(4)} ETH</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-300">持有收益:</span>
                  <span>+{holdingIncome.toFixed(4)} ETH</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-red-300">交易成本:</span>
                  <span>-{transactionCost.toFixed(4)} ETH</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-yellow-300">资金占用:</span>
                  <span>-{fundOpportunityCost.toFixed(4)} ETH</span>
                </div>
                <div className="border-t border-white/20 mt-2 pt-2 flex justify-between">
                  <span className="text-white/70">净收益:</span>
                  <span className={`font-medium ${netProfit >= 0 ? 'text-green-300' : 'text-red-300'}`}>
                    {netProfit >= 0 ? '+' : ''}{netProfit.toFixed(4)} ETH
                  </span>
                </div>
              </div>
            )}
            {roi === 0 && (
              <p className="text-xs text-white/50 mt-1">
                {!hasShares ? '请先认购房产份额' : !hasMarketData ? '等待二级市场挂单' : '暂无ROI数据'}
              </p>
            )}
          </div>
        </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="mt-4 text-text-light">加载中...</p>
        </div>
      ) : properties.length === 0 ? (
        <div className="text-center py-12 bg-background rounded-2xl">
          <svg className="w-20 h-20 text-primary/30 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/>
          </svg>
          <p className="text-text-light">暂无持仓</p>
          <p className="text-sm text-text-light mt-2">快去认购数字资产吧</p>
        </div>
      ) : (
        <div className="space-y-4">
          {properties.map((property, index) => {
            const perShareValue = property.share ? parseFloat(property.value) / property.share : 0;
            const userValue = property.userShare ? perShareValue * property.userShare : 0;
            
            return (
              <div
                key={index}
                className="bg-white rounded-xl p-6 shadow-card hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                      <img 
                        src={property.image} 
                        alt={property.propertyAddress}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.parentElement.innerHTML = `
                            <svg class="w-8 h-8 text-primary/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
                            </svg>
                          `;
                        }}
                      />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm bg-primary/10 text-primary px-2 py-1 rounded-full">
                          {property.id}
                        </span>
                        <span className="text-sm text-text-light">{property.symbol}</span>
                      </div>
                      <h3 className="text-lg font-serif font-bold text-text mt-2">
                        {property.propertyAddress}
                      </h3>
                      <div className="flex items-center space-x-6 mt-2 text-sm">
                        <span className="text-text-light">面积: {property.area} ㎡</span>
                        <span className="text-accent">估值: {property.value} ETH</span>
                        <span className="text-text-light">总份额: {property.share ? property.share.toLocaleString() : '0'} 份</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-text-light">持有份额</p>
                    <p className={`text-2xl font-bold ${property.userShare > 0 ? 'text-primary' : 'text-gray-400'}`}>
                      {property.userShare || 0} 份
                    </p>
                    <p className={`text-lg mt-1 ${property.userShare > 0 ? 'text-accent' : 'text-gray-400'}`}>
                      {property.userShare > 0 ? `≈ ${userValue.toFixed(4)} ETH` : '尚未认购'}
                    </p>
                    {property.userShare > 0 && (
                      <p className={`text-sm mt-1 ${property.roi > 0 ? 'text-green-500' : property.roi < 0 ? 'text-red-500' : 'text-gray-400'}`}>
                        ROI: {property.roi !== 0 ? `${property.roi >= 0 ? '+' : ''}${property.roi.toFixed(2)}%` : '--'}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-end space-x-3 mt-4 pt-4 border-t border-border">
                  <button
                    onClick={() => handleTransfer(property)}
                    className="border border-border hover:bg-border/50 text-text px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    转让份额
                  </button>
                  <Link
                      to={`/property/${property.id}`}
                      className="bg-primary/10 hover:bg-primary/20 text-primary px-4 py-2 rounded-lg text-sm font-medium transition-colors inline-flex items-center"
                    >
                      查看详情
                    </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Portfolio;
