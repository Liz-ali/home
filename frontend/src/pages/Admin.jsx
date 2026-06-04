import { useState, useEffect } from 'react';
import { connectWallet, getCurrentAccount, getContracts, disconnectWallet, getWeb3, getAllProperties, getPropertyInfo, withdraw } from '../utils/web3';

function Admin() {
  const [actionType, setActionType] = useState('withdraw');
  const [newLogicAddress, setNewLogicAddress] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState('');
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const account = getCurrentAccount();

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    const props = await getAllProperties();
    
    if (props.length === 0) {
      setProperties([
        {
          id: 'FR001',
          address: '0x1234567890abcdef1234567890abcdef12345678',
          propertyAddress: '北京·南锣鼓巷四合院',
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
          address: '0xabcdef1234567890abcdef1234567890abcdef12',
          propertyAddress: '苏州·留园景观房',
          area: 180,
          value: '7.5',
          share: 15000,
          availableShare: 6000,
          name: '留园景观房',
          symbol: 'FR002',
          progress: 60,
        },
        {
          id: 'FR006',
          address: '0x0000000000000000000000000000000000000001',
          propertyAddress: '上海虹桥机场',
          area: 5000,
          value: '50',
          share: 100,
          availableShare: 1,
          name: '上海虹桥机场',
          symbol: 'FR006',
          progress: 99,
        },
      ]);
    } else {
      setProperties(props);
    }
  };

  const handleWithdraw = async () => {
    if (!selectedProperty) {
      setMessage('错误: 请先选择要提现的房产');
      return;
    }

    if (!account) {
      const result = await connectWallet();
      if (!result.success) {
        setMessage(`错误: ${result.error}`);
        return;
      }
    }

    setIsProcessing(true);
    setMessage('');
    
    try {
      const tx = await withdraw(selectedProperty.address);
      setMessage(`提款成功！交易哈希: ${tx.transactionHash}`);
      loadProperties();
    } catch (error) {
      setMessage(`提款失败: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateLogic = async () => {
    const web3 = getWeb3();
    if (!newLogicAddress || !web3.utils.isAddress(newLogicAddress)) {
      setMessage('错误: 请输入有效的合约地址');
      return;
    }

    if (!account) {
      const result = await connectWallet();
      if (!result.success) {
        setMessage(`错误: ${result.error}`);
        return;
      }
    }

    setIsProcessing(true);
    setMessage('');
    
    try {
      const contracts = getContracts();
      if (contracts.tokenFactory) {
        const tx = await contracts.tokenFactory.methods.update(newLogicAddress).send({
          from: account,
          gasLimit: web3.utils.toHex(600000),
        });
        setMessage(`更新成功！交易哈希: ${tx.transactionHash}`);
        setNewLogicAddress('');
      } else {
        setMessage('错误: 合约未初始化');
      }
    } catch (error) {
      setMessage(`更新失败: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-background rounded-2xl p-8">
        <h1 className="text-3xl font-serif font-bold text-primary mb-2">合约管理</h1>
        <p className="text-text-light mb-8">房主及合约Owner专属管理功能</p>

        {message && (
          <div className={`p-4 rounded-lg mb-6 ${
            message.includes('成功') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {message}
          </div>
        )}

        <div className="flex space-x-2 mb-6">
          <button
            onClick={() => setActionType('withdraw')}
            className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
              actionType === 'withdraw' ? 'bg-accent text-white' : 'bg-white text-text-light hover:bg-border'
            }`}
          >
            合约提款
          </button>
          <button
            onClick={() => setActionType('update')}
            className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
              actionType === 'update' ? 'bg-accent text-white' : 'bg-white text-text-light hover:bg-border'
            }`}
          >
            更新逻辑合约
          </button>
        </div>

        {actionType === 'withdraw' ? (
          <div className="bg-white rounded-xl p-6">
            <h3 className="text-lg font-serif font-bold text-text mb-4">房主提现</h3>
            <p className="text-sm text-text-light mb-4">
              提取指定房产合约中的资金到房主钱包地址。<strong>仅限房产Owner执行</strong>。
            </p>
            <div className="mb-6">
              <label className="block text-sm font-medium text-text mb-2">选择房产</label>
              <select
                value={selectedProperty ? selectedProperty.address : ''}
                onChange={(e) => {
                  const prop = properties.find(p => p.address === e.target.value);
                  setSelectedProperty(prop);
                }}
                className="w-full border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="">请选择房产</option>
                {properties.map((prop, index) => (
                  <option key={index} value={prop.address}>
                    {prop.id} - {prop.propertyAddress || prop.address}
                  </option>
                ))}
              </select>
            </div>
            {selectedProperty && (
              <div className="bg-background rounded-lg p-4 mb-6">
                <p className="text-sm text-text-light mb-1">合约地址</p>
                <p className="font-mono text-sm text-primary break-all">{selectedProperty.address}</p>
              </div>
            )}
            <button
              onClick={handleWithdraw}
              disabled={isProcessing || !selectedProperty}
              className="w-full bg-accent hover:bg-accent-light disabled:bg-gray-300 text-white py-3 rounded-lg font-bold transition-all disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <span className="flex items-center justify-center space-x-2">
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>提现中...</span>
                </span>
              ) : (
                '确认提现'
              )}
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl p-6">
            <h3 className="text-lg font-serif font-bold text-text mb-4">更新逻辑合约地址</h3>
            <p className="text-sm text-text-light mb-4">
              更新TokenFactory使用的逻辑合约模板地址。<strong>仅限合约Owner执行</strong>。
            </p>
            <div className="mb-6">
              <label className="block text-sm font-medium text-text mb-2">新逻辑合约地址</label>
              <input
                type="text"
                value={newLogicAddress}
                onChange={(e) => setNewLogicAddress(e.target.value)}
                placeholder="0x..."
                className="w-full border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50 font-mono text-sm"
              />
            </div>
            <button
              onClick={handleUpdateLogic}
              disabled={isProcessing}
              className="w-full bg-accent hover:bg-accent-light disabled:bg-gray-300 text-white py-3 rounded-lg font-bold transition-all disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <span className="flex items-center justify-center space-x-2">
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>更新中...</span>
                </span>
              ) : (
                '确认更新'
              )}
            </button>
          </div>
        )}

        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h4 className="font-bold text-yellow-800 mb-2">⚠️ 安全提醒</h4>
          <ul className="text-sm text-yellow-700 space-y-1">
            <li>• 房主提现：仅限对应房产的Owner执行</li>
            <li>• 更新逻辑合约：仅限TokenFactory合约Owner执行</li>
            <li>• 提现将提取对应房产合约中的全部资金</li>
            <li>• 请确保在测试网络上先验证操作</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Admin;
