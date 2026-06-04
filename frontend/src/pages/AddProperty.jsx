import { useState } from 'react';
import { connectWallet, getCurrentAccount, addProperty } from '../utils/web3';

function AddProperty() {
  const [formData, setFormData] = useState({
    id: '',
    address: '',
    area: '',
    value: '',
    share: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const account = getCurrentAccount();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.id || !formData.address || !formData.area || !formData.value || !formData.share) {
      alert('请填写所有必填字段');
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

    setIsSubmitting(true);
    try {
      const tx = await addProperty(
        currentAccount,
        formData.id,
        formData.address,
        parseInt(formData.area),
        parseFloat(formData.value),
        parseInt(formData.share)
      );
      console.log('Transaction hash:', tx.transactionHash);
      setShowSuccess(true);
      setFormData({ id: '', address: '', area: '', value: '', share: '' });
    } catch (error) {
      alert('添加失败: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-background rounded-2xl p-8">
        <h1 className="text-3xl font-serif font-bold text-primary mb-2">添加房产资产</h1>
        <p className="text-text-light mb-8">将您的房产资产上链，发行数字份额</p>

        {showSuccess ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-xl font-serif font-bold text-text mb-2">添加成功</h3>
            <p className="text-text-light mb-6">房产资产已成功上链</p>
            <button
              onClick={() => setShowSuccess(false)}
              className="bg-primary hover:bg-primary-light text-white px-8 py-2 rounded-lg font-medium transition-colors"
            >
              添加更多资产
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-text mb-2">资产编号 *</label>
              <input
                type="text"
                name="id"
                value={formData.id}
                onChange={handleChange}
                placeholder="例如: FR005"
                className="w-full border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-2">房产地址 *</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="例如: 上海·外滩豪宅"
                className="w-full border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-text mb-2">面积 (㎡) *</label>
                <input
                  type="number"
                  name="area"
                  value={formData.area}
                  onChange={handleChange}
                  placeholder="280"
                  min="1"
                  className="w-full border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-2">估值 (ETH) *</label>
                <input
                  type="number"
                  name="value"
                  value={formData.value}
                  onChange={handleChange}
                  placeholder="14"
                  step="0.0001"
                  min="0.0001"
                  className="w-full border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-2">总份额 *</label>
                <input
                  type="number"
                  name="share"
                  value={formData.share}
                  onChange={handleChange}
                  placeholder="20000"
                  min="100"
                  className="w-full border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="bg-white rounded-lg p-4">
              <p className="text-sm text-text-light">
                <strong>注意：</strong>提交后将调用智能合约在链上创建资产，系统将自动使用当前连接的测试账户。
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-accent hover:bg-accent-light disabled:bg-gray-300 text-white py-3 rounded-lg font-bold transition-all duration-300 hover:shadow-lg hover:shadow-accent/40 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center space-x-2">
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>提交上链...</span>
                </span>
              ) : (
                '确认提交'
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default AddProperty;
