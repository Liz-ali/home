import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { connectWallet, initWeb3, formatAddress, setAccountChangeCallback, getTestAccounts, getBalance } from '../utils/web3';

function Header() {
  const [account, setAccount] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [showAccountSwitch, setShowAccountSwitch] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [balances, setBalances] = useState({});
  const location = useLocation();

  useEffect(() => {
    initWeb3().then((result) => {
      if (result.success && result.account) {
        setAccount(result.account);
        loadBalances();
        console.log('Web3初始化成功，账户:', result.account);
      }
    });

    setAccountChangeCallback((newAccount) => {
      console.log('账户变化回调触发:', newAccount);
      setAccount(newAccount || '');
      loadBalances();
    });
  }, []);

  const loadBalances = async () => {
    console.log('开始加载余额...');
    const testAccounts = getTestAccounts();
    const newBalances = {};
    for (const acc of testAccounts) {
      const balance = await getBalance(acc.address);
      newBalances[acc.address] = balance;
      console.log('账户:', acc.address, '余额:', balance, 'ETH');
    }
    setBalances(newBalances);
    console.log('余额加载完成:', newBalances);
  };

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleConnect = async () => {
    setIsConnecting(true);
    const result = await connectWallet();
    if (result.success) {
      setAccount(result.account);
    } else {
      alert(result.error);
    }
    setIsConnecting(false);
  };

  const handleAccountSwitch = async (accountIndex) => {
    setIsConnecting(true);
    console.log('开始切换账户，索引:', accountIndex);
    const result = await connectWallet(accountIndex);
    console.log('切换账户结果:', result);
    if (result.success) {
      setAccount(result.account);
      loadBalances();
    } else {
      alert(result.error);
    }
    setIsConnecting(false);
    setShowAccountSwitch(false);
  };

  const navItems = [
    { name: '首页', href: '/' },
    { name: '交易市场', href: '/market' },
    { name: '添加资产', href: '/add-property' },
    { name: '合约管理', href: '/admin' },
    { name: '我的持仓', href: '/portfolio' },
    { name: '古韵寻宝', href: '/game' },
    { name: '市场资讯', href: '/news' },
    { name: '系统公告', href: '/notices' },
  ];

  const testAccounts = getTestAccounts();

  const isActive = (href) => location.pathname === href;

  return (
    <header className="bg-primary text-white shadow-lg sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center space-x-4 group flex-shrink-0">
            <div className="w-40 h-40 flex items-center justify-center">
              <img src="/src/assets/logo.png" alt="古韵Logo" className="w-36 h-36" />
            </div>
            <span className="text-2xl font-serif font-bold tracking-wider">古韵资产数字化平台</span>
          </Link>

          <nav className="hidden lg:flex items-center space-x-1 flex-1 justify-center mx-4">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`px-3 py-2 rounded-xl font-medium transition-all duration-300 relative overflow-hidden whitespace-nowrap ${
                  isActive(item.href)
                    ? 'bg-accent text-primary-light shadow-lg shadow-accent/30 transform scale-105'
                    : 'text-white hover:text-yellow-200 hover:bg-white/10 hover:transform hover:scale-105'
                }`}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center space-x-4 flex-shrink-0">
            {account ? (
              <div className="relative">
                <div
                  className="flex items-center space-x-3 bg-primary-light px-5 py-2.5 rounded-full cursor-pointer hover:bg-primary-lighter transition-all duration-300 hover:shadow-lg hover:shadow-accent/20 border border-white/10 hover:border-white/20"
                  onClick={() => setShowAccountSwitch(!showAccountSwitch)}
                >
                  <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center text-base font-bold shadow-lg">
                    {formatAddress(account)[0]}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{formatAddress(account)}</span>
                    {balances[account] && (
                      <span className="text-xs text-yellow-300">{(balances[account] || '0').substring(0, 8)} ETH</span>
                    )}
                  </div>
                  <svg className="w-5 h-5 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                
                {showAccountSwitch && (
                  <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl py-3 z-50 animate-fade-in border border-gray-100">
                    <div className="px-5 py-3 text-sm text-gray-500 border-b border-gray-100 font-medium">选择测试账户</div>
                    {testAccounts.map((acc, index) => (
                      <button
                        key={acc.address}
                        onClick={() => handleAccountSwitch(index)}
                        className={`w-full px-5 py-3.5 text-left hover:bg-gray-50 transition-all duration-200 border-l-4 ${
                          account === acc.address ? 'bg-blue-50 border-l-accent' : 'border-l-transparent'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-accent/80 rounded-full flex items-center justify-center text-base font-bold text-white shadow-md">
                              {formatAddress(acc.address)[0]}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">{formatAddress(acc.address)}</div>
                              <div className="text-xs text-green-600 font-semibold flex items-center">
                                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                                {(balances[acc.address] || '0').substring(0, 8)} ETH
                              </div>
                            </div>
                          </div>
                          {account === acc.address && (
                            <div className="flex items-center justify-center w-7 h-7 bg-green-100 rounded-full">
                              <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={handleConnect}
                disabled={isConnecting}
                className="bg-accent hover:bg-accent-light px-6 py-3 rounded-full font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-accent/30 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 shadow-md"
              >
                {isConnecting ? '连接中...' : '连接账户'}
              </button>
            )}

            <button
              className="lg:hidden p-3 rounded-xl hover:bg-white/10 transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-primary-light/95 backdrop-blur-lg rounded-2xl mt-4 p-6 animate-slide-down border border-white/10 shadow-2xl">
            <nav className="flex flex-col space-y-3">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`px-6 py-4 rounded-xl font-medium transition-all duration-300 border border-transparent whitespace-nowrap ${
                    isActive(item.href)
                      ? 'bg-accent text-primary-light border-accent/30 shadow-lg'
                      : 'text-white hover:bg-white/10 hover:border-white/20'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;