import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getActiveOrders, getOrdersBySeller, createOrder, buyOrder, cancelOrder, approveShare, getAllowance, getPropertyInfo, getCurrentAccount, getPropertyById, getPropertyByIdFromChain, formatAddress, setAccountChangeCallback, getAllProperties, getOwnerProperties } from '../utils/web3';

function Marketplace() {
  const [orders, setOrders] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState('');
  const [shareAmount, setShareAmount] = useState('');
  const [pricePerShare, setPricePerShare] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info');
  const [properties, setProperties] = useState([]);

  const currentAccount = getCurrentAccount();
  const location = useLocation();
  const navigate = useNavigate();
  const hasShownModal = useRef(false);

  useEffect(() => {
    loadOrders();
    loadProperties();
    
    const searchParams = new URLSearchParams(location.search);
    const propertyId = searchParams.get('propertyId');
    const amount = searchParams.get('shareAmount');
    
    if (propertyId) {
      setSelectedProperty(propertyId);
    }
    if (amount) {
      setShareAmount(amount);
    }
    
    if (propertyId && amount && !hasShownModal.current) {
      hasShownModal.current = true;
      setTimeout(() => setShowCreateModal(true), 500);
      
      navigate({
        pathname: location.pathname,
        search: '',
      }, { replace: true });
    }
  }, [currentAccount, location, navigate]);

  useEffect(() => {
    const handleAccountChange = (newAccount) => {
      loadOrders();
      if (newAccount) {
        loadMyOrders();
      } else {
        setMyOrders([]);
      }
    };
    
    setAccountChangeCallback(handleAccountChange);
    
    return () => {
      setAccountChangeCallback(null);
    };
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const activeOrders = await getActiveOrders();
      const ordersWithInfo = await Promise.all(activeOrders.map(async (order) => {
        const propertyInfo = await getPropertyInfo(order.propertyAddress);
        const propertyData = propertyInfo || getPropertyById(order.propertyAddress);
        return {
          ...order,
          propertyName: propertyData?.name || order.propertyAddress,
          propertyId: propertyData?.id || 'Unknown',
          pricePerShareEth: (order.pricePerShare / 1e18).toFixed(6),
          totalPriceEth: ((order.pricePerShare * order.shareAmount) / 1e18).toFixed(6),
        };
      }));
      setOrders(ordersWithInfo);
    } catch (error) {
      console.error('加载挂单失败:', error);
      setMessage('加载挂单失败，请稍后重试');
      setMessageType('error');
    }
    setLoading(false);
  };

  const loadMyOrders = async () => {
    if (!currentAccount) return;
    try {
      const sellerOrders = await getOrdersBySeller(currentAccount);
      const ordersWithInfo = await Promise.all(sellerOrders.map(async (order) => {
        const propertyInfo = await getPropertyInfo(order.propertyAddress);
        const propertyData = propertyInfo || getPropertyById(order.propertyAddress);
        return {
          ...order,
          propertyName: propertyData?.name || order.propertyAddress,
          propertyId: propertyData?.id || 'Unknown',
          pricePerShareEth: (order.pricePerShare / 1e18).toFixed(6),
          totalPriceEth: ((order.pricePerShare * order.shareAmount) / 1e18).toFixed(6),
        };
      }));
      setMyOrders(ordersWithInfo);
    } catch (error) {
      console.error('加载我的挂单失败:', error);
    }
  };

  const loadProperties = async () => {
    try {
      const allProps = await getAllProperties();
      const ownerProps = currentAccount ? await getOwnerProperties(currentAccount) : [];
      
      const allAddresses = new Set();
      allProps.forEach(p => allAddresses.add(p.address));
      ownerProps.forEach(p => allAddresses.add(p.address));
      
      const propertyList = [];
      for (const addr of allAddresses) {
        const info = await getPropertyInfo(addr);
        if (info) {
          propertyList.push({
            id: info.id,
            name: info.name,
            address: info.propertyAddress,
            contractAddress: addr,
          });
        }
      }
      
      setProperties(propertyList);
    } catch (error) {
      console.error('加载房产列表失败:', error);
      const propertyList = [
        { id: 'FR001', name: '北京四合院', address: '北京·南锣鼓巷四合院' },
        { id: 'FR002', name: '留园景观房', address: '苏州·留园景观房' },
        { id: 'FR003', name: '西湖别墅', address: '杭州·西湖畔别墅' },
        { id: 'FR004', name: '上海老洋房', address: '上海·老洋房' },
        { id: 'FR005', name: '上海外滩', address: '上海·外滩' },
        { id: 'FR006', name: '虹桥机场', address: '上海·虹桥机场' },
      ];
      setProperties(propertyList);
    }
  };

  const handleCreateOrder = async () => {
    if (!selectedProperty || !shareAmount || !pricePerShare) {
      setMessage('请填写完整信息');
      setMessageType('error');
      return;
    }

    const chainProperty = await getPropertyByIdFromChain(selectedProperty);
    if (!chainProperty || !chainProperty.address) {
      setMessage('未找到该房产的链上合约地址');
      setMessageType('error');
      return;
    }

    const propertyAddress = chainProperty.address;
    const amount = parseInt(shareAmount);
    const price = Math.floor(parseFloat(pricePerShare) * 1e18);

    try {
      setMessage('正在授权份额...');
      setMessageType('info');

      const allowance = await getAllowance(propertyAddress, currentAccount);
      if (parseInt(allowance) < amount) {
        await approveShare(propertyAddress, amount);
      }

      setMessage('正在创建挂单...');
      await createOrder(propertyAddress, amount, price);

      setMessage('挂单成功！');
      setMessageType('success');
      setShowCreateModal(false);
      setSelectedProperty('');
      setShareAmount('');
      setPricePerShare('');
      
      const verifyOrder = async () => {
        try {
          const orders = await getActiveOrders();
          console.log('验证挂单 - 当前活跃订单:', orders);
          
          const myOrders = await getOrdersBySeller(currentAccount);
          console.log('验证挂单 - 我的挂单:', myOrders);
        } catch (e) {
          console.error('验证挂单失败:', e);
        }
      };
      
      setTimeout(() => {
        verifyOrder();
        loadOrders();
        loadMyOrders();
      }, 2000);
    } catch (error) {
      console.error('创建挂单失败:', error);
      setMessage('挂单失败: ' + error.message);
      setMessageType('error');
    }
  };

  const handleBuyOrder = async (orderId) => {
    try {
      setMessage('正在购买...');
      setMessageType('info');

      await buyOrder(orderId);

      setMessage('购买成功！');
      setMessageType('success');
      loadOrders();
      loadMyOrders();
    } catch (error) {
      console.error('购买失败:', error);
      setMessage('购买失败: ' + error.message);
      setMessageType('error');
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('确定要撤销此挂单吗？')) return;

    try {
      setMessage('正在撤单...');
      setMessageType('info');

      await cancelOrder(orderId);

      setMessage('撤单成功！');
      setMessageType('success');
      loadOrders();
      loadMyOrders();
    } catch (error) {
      console.error('撤单失败:', error);
      setMessage('撤单失败: ' + error.message);
      setMessageType('error');
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleString('zh-CN');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">二级市场</h1>
          <p className="text-gray-600">在这里挂单出售您的房产份额，或购买其他用户挂单的份额</p>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            messageType === 'success' ? 'bg-green-100 text-green-700' :
            messageType === 'error' ? 'bg-red-100 text-red-700' :
            'bg-blue-100 text-blue-700'
          }`}>
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">挂单列表</h2>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="bg-primary hover:bg-primary-dark text-white px-6 py-2.5 rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-primary/30 hover:scale-105"
                >
                  + 发布挂单
                </button>
              </div>

              {loading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                  <p className="mt-4 text-gray-500">加载中...</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-12">
                  <svg className="w-16 h-16 text-gray-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                  <p className="mt-4 text-gray-500">暂无挂单</p>
                  <p className="text-sm text-gray-400">点击上方按钮发布您的第一个挂单</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.orderId} className="border border-gray-200 rounded-xl p-5 hover:border-primary/50 hover:shadow-md transition-all duration-300">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                              {order.propertyId}
                            </span>
                            <h3 className="font-semibold text-gray-900">{order.propertyName}</h3>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <span className="text-gray-500">挂单数量</span>
                              <p className="font-semibold text-gray-900">{order.shareAmount} 份</p>
                            </div>
                            <div>
                              <span className="text-gray-500">单价</span>
                              <p className="font-semibold text-primary">{order.pricePerShareEth} ETH</p>
                            </div>
                            <div>
                              <span className="text-gray-500">总价</span>
                              <p className="font-semibold text-gray-900">{order.totalPriceEth} ETH</p>
                            </div>
                            <div>
                              <span className="text-gray-500">卖家</span>
                              <p className="font-medium text-gray-600">{formatAddress(order.seller)}</p>
                            </div>
                          </div>
                          <div className="mt-3 text-xs text-gray-400">
                            挂单时间: {formatTime(order.createdAt)}
                          </div>
                        </div>
                        <div className="ml-4">
                          <button
                            onClick={() => handleBuyOrder(order.orderId)}
                            disabled={loading}
                            className="bg-accent hover:bg-accent-light text-white px-5 py-2.5 rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-accent/30 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            立即购买
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">我的挂单</h2>
              
              {myOrders.length === 0 ? (
                <div className="text-center py-8">
                  <svg className="w-12 h-12 text-gray-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <p className="mt-3 text-gray-500 text-sm">暂无挂单</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myOrders.map((order) => (
                    <div key={order.orderId} className="border border-gray-200 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <span className="text-sm font-medium text-gray-900">{order.propertyName}</span>
                          <p className="text-xs text-gray-500">{order.shareAmount} 份 @ {order.pricePerShareEth} ETH</p>
                        </div>
                        <button
                          onClick={() => handleCancelOrder(order.orderId)}
                          className="text-red-500 hover:text-red-700 text-sm font-medium transition-colors"
                        >
                          撤销
                        </button>
                      </div>
                      <div className="text-xs text-gray-400">
                        {formatTime(order.createdAt)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-gradient-to-br from-primary to-primary-dark rounded-2xl shadow-lg p-6 text-white">
              <h3 className="text-lg font-bold mb-3">交易说明</h3>
              <ul className="space-y-2 text-sm text-white/80">
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-xs font-bold mr-2 flex-shrink-0">1</span>
                  <span>选择要出售的房产和数量</span>
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-xs font-bold mr-2 flex-shrink-0">2</span>
                  <span>设置每份的出售价格</span>
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-xs font-bold mr-2 flex-shrink-0">3</span>
                  <span>授权市场合约转移您的份额</span>
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-xs font-bold mr-2 flex-shrink-0">4</span>
                  <span>发布挂单，等待其他用户购买</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">发布挂单</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">选择房产</label>
                  <select
                    value={selectedProperty}
                    onChange={(e) => setSelectedProperty(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                  >
                    <option value="">请选择房产</option>
                    {properties.map((prop) => (
                      <option key={prop.id} value={prop.id}>{prop.name} - {prop.address}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">挂单数量（份）</label>
                  <input
                    type="number"
                    value={shareAmount}
                    onChange={(e) => setShareAmount(e.target.value)}
                    placeholder="输入要出售的份额数量"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">单价（ETH）</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={pricePerShare}
                    onChange={(e) => setPricePerShare(e.target.value)}
                    placeholder="输入每份的价格"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                  />
                </div>

                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">预计总收入</span>
                    <span className="font-semibold text-primary">
                      {shareAmount && pricePerShare ? (parseFloat(shareAmount) * parseFloat(pricePerShare)).toFixed(6) : '0.000000'} ETH
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex space-x-4 mt-6">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleCreateOrder}
                  disabled={loading}
                  className="flex-1 px-4 py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-primary/30 disabled:opacity-50"
                >
                  确认发布
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Marketplace;