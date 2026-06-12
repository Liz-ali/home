import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { connectWallet, getCurrentAccount, getPropertyInfo, buyShare, getWeb3, getCoupons, getPropertyByIdFromChain, redeemShare, getChainTransactionHistory } from '../utils/web3';

const propertyImages = {
  FR001: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800&h=400&fit=crop',
  FR002: 'https://images.unsplash.com/photo-1513407030348-c983a97b98d8?w=800&h=400&fit=crop',
  FR003: 'https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?w=800&h=400&fit=crop',
  FR004: 'https://images.unsplash.com/photo-1552581234-26160f608093?w=800&h=400&fit=crop',
  FR005: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&h=400&fit=crop',
  FR006: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&h=400&fit=crop',
};

function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [userCoupons, setUserCoupons] = useState(0);
  const [actionType, setActionType] = useState('buy');
  const [amount, setAmount] = useState('');
  const [useCoupon, setUseCoupon] = useState(false);
  const [couponAmount, setCouponAmount] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);
  const account = getCurrentAccount();

  useEffect(() => {
    loadProperty();
    loadCoupons();
  }, [id]);

  useEffect(() => {
    if (property && property.address) {
      loadTransactions();
    }
  }, [property]);

  const loadProperty = async () => {
    const propertyFromChain = await getPropertyByIdFromChain(id);
    if (propertyFromChain) {
      setProperty(propertyFromChain);
    } else {
      console.error('未找到房产:', id);
    }
  };

  const loadCoupons = async () => {
    const coupons = await getCoupons();
    setUserCoupons(coupons);
  };

  const loadTransactions = async () => {
    setIsLoadingTransactions(true);
    const history = await getChainTransactionHistory(property.address);
    setTransactions(history);
    setIsLoadingTransactions(false);
  };

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      alert('请输入有效的份额数量');
      return;
    }

    let currentAccount = getCurrentAccount();
    if (!currentAccount) {
      const result = await connectWallet();
      if (!result.success) {
        alert(result.error);
        return;
      }
      currentAccount = result.account;
    }

    setIsProcessing(true);
    try {
      if (actionType === 'buy') {
        if (parseFloat(amount) > property.availableShare) {
          alert('购买数量超过可购买份额');
          setIsProcessing(false);
          return;
        }
        const pricePerShare = parseFloat(property.value) / property.share;
        const totalPrice = pricePerShare * parseFloat(amount);
        const web3 = getWeb3();
        const tx = await buyShare(property.address, parseFloat(amount), {
          value: web3.utils.toWei(totalPrice.toString(), 'ether')
        });
        console.log('购买成功:', tx.transactionHash);

        if (useCoupon && couponAmount > 0) {
          const newCoupons = userCoupons - couponAmount;
          setUserCoupons(newCoupons);
          localStorage.setItem('gameCoupons', newCoupons.toString());
        }
        
        setShowSuccess(true);
        setAmount('');
        loadProperty();
      } else {
        // 赎回逻辑
        if (parseFloat(amount) > property.userShare) {
          alert('赎回数量超过您的持仓份额');
          setIsProcessing(false);
          return;
        }
        
        const tx = await redeemShare(property.address, parseFloat(amount));
        console.log('赎回成功:', tx.transactionHash);
        
        setShowSuccess(true);
        setAmount('');
        loadProperty();
      }
    } catch (error) {
      alert(`${actionType === 'buy' ? '购买' : '赎回'}失败: ` + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!property) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="mt-4 text-text-light">加载中...</p>
        </div>
      </div>
    );
  }

  const perShareValue = parseFloat(property.value) / property.share;
  const totalPrice = amount ? (parseFloat(amount) * perShareValue) : 0;
  const discountedPrice = useCoupon ? Math.max(totalPrice - couponAmount, 0.0000001) : totalPrice;
  const propertyImage = propertyImages[property.id] || propertyImages.FR001;

  return (
    <div className="min-h-screen bg-background">
      {showSuccess ? (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center py-12 bg-white rounded-2xl shadow-card animate-scale-in">
            <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/30">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-2xl font-serif font-bold text-text mb-2">
              {actionType === 'buy' ? '购买成功' : '赎回成功'}
            </h3>
            <p className="text-text-light mb-8">您已成功{actionType === 'buy' ? '购买' : '赎回'} {amount} 份</p>
            <div className="flex flex-wrap justify-center gap-4">
              <button
                onClick={() => setShowSuccess(false)}
                className="bg-primary hover:bg-primary-light text-white px-8 py-3 rounded-full font-medium transition-all hover:shadow-lg hover:shadow-primary/30"
              >
                返回详情
              </button>
              <Link
                to="/portfolio"
                className="border-2 border-primary text-primary hover:bg-primary hover:text-white px-8 py-3 rounded-full font-medium transition-all"
              >
                查看持仓
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl overflow-hidden shadow-card">
                <div className="relative aspect-video bg-gradient-to-br from-primary/20 to-accent/10">
                  <img
                    src={propertyImage}
                    alt={property.propertyAddress}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium text-primary">
                    商业地产
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-card">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => window.location.href = '/market?tab=primary'}
                    className="text-text-light hover:text-primary transition-colors cursor-pointer p-0 bg-transparent border-none flex items-center"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                  </button>
                  <span className="text-text-light">/</span>
                  <button
                    onClick={() => window.location.href = '/market?tab=primary'}
                    className="text-text-light hover:text-primary transition-colors cursor-pointer p-0 bg-transparent border-none"
                  >
                    一级市场
                  </button>
                  <span className="text-text-light">/</span>
                  <span className="text-primary font-medium">{property.id}</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-8 shadow-card">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <div className="flex items-center space-x-3 mb-3">
                      <span className="bg-gradient-to-r from-primary to-primary-light text-white px-3 py-1 rounded-full text-sm font-medium">
                        {property.id}
                      </span>
                      <span className="text-text-light text-sm">{property.symbol}</span>
                    </div>
                    <h1 className="text-3xl font-serif font-bold text-text">{property.propertyAddress}</h1>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-text-light">估值</p>
                    <p className="text-2xl font-bold text-accent">{property.value} ETH</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-background rounded-xl p-4 text-center">
                    <p className="text-sm text-text-light mb-1">建筑面积</p>
                    <p className="text-lg font-bold text-primary">{property.area} ㎡</p>
                  </div>
                  <div className="bg-background rounded-xl p-4 text-center">
                    <p className="text-sm text-text-light mb-1">总份额</p>
                    <p className="text-lg font-bold text-primary">{property.share.toLocaleString()} 份</p>
                  </div>
                  <div className="bg-background rounded-xl p-4 text-center">
                    <p className="text-sm text-text-light mb-1">可购份额</p>
                    <p className="text-lg font-bold text-accent">{property.availableShare.toLocaleString()} 份</p>
                  </div>
                  <div className="bg-background rounded-xl p-4 text-center">
                    <p className="text-sm text-text-light mb-1">我的持仓</p>
                    <p className="text-lg font-bold text-primary">{property.userShare} 份</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-card sticky top-24">
                <h2 className="text-xl font-serif font-bold text-text mb-6">份额交易</h2>

                <div className="flex space-x-2 mb-6">
                  <button
                    onClick={() => setActionType('buy')}
                    className={`flex-1 py-3 rounded-xl font-bold transition-all duration-300 ${
                      actionType === 'buy'
                        ? 'bg-gradient-to-r from-primary to-primary-light text-white shadow-lg shadow-primary/30'
                        : 'bg-background text-text-light hover:bg-border'
                    }`}
                  >
                    购买份额
                  </button>
                  <button
                    onClick={() => setActionType('sell')}
                    className={`flex-1 py-3 rounded-xl font-bold transition-all duration-300 ${
                      actionType === 'sell'
                        ? 'bg-gradient-to-r from-accent to-yellow-500 text-white shadow-lg shadow-accent/30'
                        : 'bg-background text-text-light hover:bg-border'
                    }`}
                  >
                    赎回份额
                  </button>
                </div>

                <div className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-xl p-4 mb-6">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm text-text-light">每份价格</span>
                    <span className="font-bold text-accent">{perShareValue.toFixed(6)} ETH</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-text-light">可购份额</span>
                    <span className="font-bold text-primary">{property.availableShare.toLocaleString()} 份</span>
                  </div>
                  {actionType === 'sell' && (
                    <div className="flex justify-between items-center mt-3 pt-3 border-t border-border">
                      <span className="text-sm text-text-light">当前持仓</span>
                      <span className="font-bold text-primary">{property.userShare} 份</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-text mb-2">
                    {actionType === 'buy' ? '购买数量' : '赎回数量'}（份）
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder={`请输入${actionType === 'buy' ? '购买' : '赎回'}数量`}
                    min="1"
                    className="w-full border-2 border-border rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors mb-4"
                  />
                  {amount && (
                    <div className="bg-background rounded-xl p-4 mb-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-text-light">总计</span>
                        <span className="font-bold text-accent">{totalPrice.toFixed(6)} ETH</span>
                      </div>
                      {actionType === 'buy' && useCoupon && couponAmount > 0 && (
                        <div className="flex justify-between items-center mb-2 text-green-600">
                          <span className="text-sm">认购券抵扣</span>
                          <span className="font-medium">-{couponAmount} ETH</span>
                        </div>
                      )}
                      {actionType === 'buy' && useCoupon && (
                        <div className="flex justify-between items-center pt-2 border-t border-border">
                          <span className="font-medium text-text">实际支付</span>
                          <span className="font-bold text-primary text-lg">{discountedPrice.toFixed(6)} ETH</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {actionType === 'buy' && (
                  <div className="mb-6">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={useCoupon}
                        onChange={(e) => {
                          setUseCoupon(e.target.checked);
                          if (e.target.checked && couponAmount === 0) {
                            setCouponAmount(1);
                          }
                        }}
                        disabled={userCoupons === 0}
                        className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
                      />
                      <span className="text-sm text-text">
                        使用认购券兑换（当前持有: 🎫 {userCoupons} 张）
                      </span>
                    </label>
                    {useCoupon && userCoupons > 0 && (
                      <div className="mt-3 flex items-center space-x-3">
                        <span className="text-sm text-text-light">使用数量:</span>
                        <input
                          type="number"
                          value={couponAmount}
                          onChange={(e) => setCouponAmount(Math.min(parseInt(e.target.value) || 0, userCoupons))}
                          min="1"
                          max={userCoupons}
                          className="w-20 border border-border rounded-lg px-3 py-1 text-center focus:outline-none focus:ring-2 focus:ring-primary/50"
                        />
                        <span className="text-sm text-text-light">张 (每张抵扣 1 ETH)</span>
                      </div>
                    )}
                  </div>
                )}

                <button
                  onClick={handleSubmit}
                  disabled={isProcessing}
                  className={`w-full py-4 rounded-xl font-bold text-lg transition-all duration-300 ${
                    actionType === 'buy'
                      ? 'bg-gradient-to-r from-primary to-primary-light hover:shadow-xl hover:shadow-primary/30 hover:scale-[1.02]'
                      : 'bg-gradient-to-r from-accent to-yellow-500 hover:shadow-xl hover:shadow-accent/30 hover:scale-[1.02]'
                  } disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 text-white`}
                >
                  {isProcessing ? (
                    <span className="flex items-center justify-center space-x-2">
                      <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      <span>{actionType === 'buy' ? '购买中...' : '赎回中...'}</span>
                    </span>
                  ) : (
                    actionType === 'buy' ? '确认购买' : '确认赎回'
                  )}
                </button>
              </div>

              <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl p-6 border border-primary/20">
                <h3 className="font-bold text-primary mb-4">📈 认购进度</h3>
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-text-light">已认购</span>
                    <span className="font-bold text-primary">{property.progress}%</span>
                  </div>
                  <div className="h-3 bg-white/50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
                      style={{ width: `${property.progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-text-light mt-2">
                    <span>已认购: {(property.share - property.availableShare).toLocaleString()} 份</span>
                    <span>剩余: {property.availableShare.toLocaleString()} 份</span>
                  </div>
                </div>
                <div className="bg-white/50 rounded-xl p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-text-light">预计收益</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-6 shadow-card">
              <h2 className="text-xl font-serif font-bold text-text mb-6 flex items-center">
                <span className="w-1 h-6 bg-accent mr-3 rounded-full" />
                链上交易记录
              </h2>
              
              {isLoadingTransactions ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
                  <p className="mt-4 text-text-light">加载交易记录...</p>
                </div>
              ) : transactions.length === 0 ? (
                <div className="text-center py-12 text-text-light">
                  <svg className="w-16 h-16 mx-auto mb-4 text-text-light/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <p>暂无链上交易记录</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4 text-sm font-medium text-text-light">时间</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-text-light">类型</th>
                        <th className="text-right py-3 px-4 text-sm font-medium text-text-light">数量（份）</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-text-light">交易哈希</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((tx) => (
                        <tr key={tx.id} className="border-b border-border last:border-0 hover:bg-background/50 transition-colors">
                          <td className="py-4 px-4 text-sm text-text">{tx.timestamp}</td>
                          <td className="py-4 px-4">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                              tx.type === 'buy' 
                                ? 'bg-green-100 text-green-700' 
                                : 'bg-red-100 text-red-700'
                            }`}>
                              {tx.type === 'buy' ? '买入' : '赎回'}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-sm font-medium text-text text-right">
                            {parseFloat(tx.amount).toLocaleString()}
                          </td>
                          <td className="py-4 px-4">
                            <code className="text-xs text-accent break-all max-w-[200px] block truncate hover:text-primary transition-colors cursor-pointer" title={tx.hash}>
                              {tx.hash}
                            </code>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PropertyDetail;
