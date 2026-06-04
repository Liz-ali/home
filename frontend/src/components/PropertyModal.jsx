import { useState } from 'react';
import { connectWallet, buyShare, getCurrentAccount } from '../utils/web3';

function PropertyModal({ asset, isOpen, onClose }) {
  const [amount, setAmount] = useState('');
  const [isBuying, setIsBuying] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const handleBuy = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      alert('请输入有效的份额数量');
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
      const tx = await buyShare('0x1234567890abcdef1234567890abcdef12345678', parseFloat(amount));
      setTxHash(tx.transactionHash);
      setShowSuccess(true);
      setAmount('');
    } catch (error) {
      alert('购买失败: ' + error.message);
    } finally {
      setIsBuying(false);
    }
  };

  const handleClose = () => {
    setShowSuccess(false);
    setTxHash('');
    setAmount('');
    onClose();
  };

  if (!isOpen || !asset) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="relative">
          <div className="h-48 bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center">
            <img
              src={asset.image}
              alt={asset.title}
              className="w-full h-full object-cover"
            />
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 w-8 h-8 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6">
          {showSuccess ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-serif font-bold text-text mb-2">购买成功</h3>
              <p className="text-text-light mb-4">您已成功购买 {amount} 份</p>
              <div className="bg-white rounded-lg p-4 text-sm text-text-light">
                <p>交易哈希:</p>
                <p className="font-mono text-primary truncate">{txHash}</p>
              </div>
              <button
                onClick={handleClose}
                className="mt-6 bg-primary hover:bg-primary-light text-white px-8 py-2 rounded-lg font-medium transition-colors"
              >
                关闭
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                  资产ID: {asset.id}
                </span>
                <span className="text-xs bg-accent/10 text-accent px-2 py-1 rounded-full">
                  可购份额: {(1 - asset.progress / 100) * 20000} 份
                </span>
              </div>

              <h2 className="text-2xl font-serif font-bold text-text mb-2">{asset.title}</h2>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="bg-white rounded-lg p-4">
                  <p className="text-sm text-text-light mb-1">资产估值</p>
                  <p className="text-lg font-bold text-primary">{asset.price}</p>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <p className="text-sm text-text-light mb-1">已认购</p>
                  <p className="text-lg font-bold text-accent">{asset.shares}</p>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <p className="text-sm text-text-light mb-1">面积</p>
                  <p className="text-lg font-bold text-text">280 ㎡</p>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <p className="text-sm text-text-light mb-1">总份额</p>
                  <p className="text-lg font-bold text-text">20,000 份</p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-text-light">认购进度</span>
                  <span className="font-medium text-primary">{asset.progress}%</span>
                </div>
                <div className="h-3 bg-border rounded-full overflow-hidden">
                  <div
                    className="h-full progress-bar rounded-full"
                    style={{ width: `${asset.progress}%` }}
                  />
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-sm font-medium text-text mb-2">购买份额数量</label>
                <div className="flex items-center space-x-4">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="请输入购买数量"
                    min="1"
                    className="flex-1 border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                  <span className="text-text-light">份</span>
                </div>
                <p className="text-xs text-text-light mt-2">
                  每份价格: ¥{(parseFloat(asset.price.replace(/[^0-9.]/g, '')) * 10000 / 20000).toFixed(2)}
                </p>
                {amount && (
                  <p className="text-sm text-accent mt-2">
                    总计: ¥{(parseFloat(amount) * parseFloat(asset.price.replace(/[^0-9.]/g, '')) * 10000 / 20000).toLocaleString()}
                  </p>
                )}
              </div>

              <button
                onClick={handleBuy}
                disabled={isBuying}
                className="w-full mt-6 bg-accent hover:bg-accent-light disabled:bg-gray-300 text-white py-3 rounded-lg font-bold transition-all duration-300 hover:shadow-lg hover:shadow-accent/40 disabled:cursor-not-allowed"
              >
                {isBuying ? (
                  <span className="flex items-center justify-center space-x-2">
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>购买中...</span>
                  </span>
                ) : (
                  '确认购买'
                )}
              </button>

              <p className="text-xs text-text-light text-center mt-4">
                点击购买即表示您同意平台服务条款
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default PropertyModal;
