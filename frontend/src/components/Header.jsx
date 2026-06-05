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
    { name: '数字资产', href: '/assets' },
    { name: '添加资产', href: '/add-property' },
    { name: '市场资讯', href: '/news' },
    { name: '我的持仓', href: '/portfolio' },
    { name: '古韵寻宝', href: '/game' },
    { name: '合约管理', href: '/admin' },
    { name: '系统公告', href: '/notices' },
  ];

  const testAccounts = getTestAccounts();

  const isActive = (href) => location.pathname === href;

  return (
    <header className="bg-primary text-white shadow-lg sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-900/30 via-red-800/20 to-red-900/30 border-2 border-red-500/60 flex items-center justify-center transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-xl shadow-red-500/30 hover:shadow-red-500/50 backdrop-blur-sm">
              <svg viewBox="0 0 50 50" className="w-12 h-12">
                <defs>
                  <linearGradient id="jadeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#B22222" />
                    <stop offset="25%" stopColor="#DC143C" />
                    <stop offset="50%" stopColor="#FF4444" />
                    <stop offset="75%" stopColor="#DC143C" />
                    <stop offset="100%" stopColor="#B22222" />
                  </linearGradient>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="0.5" result="coloredBlur"/>
                    <feMerge>
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>
                <circle cx="25" cy="25" r="22" fill="none" stroke="url(#jadeGradient)" strokeWidth="2" filter="url(#glow)" />
                <circle cx="25" cy="25" r="16" fill="none" stroke="url(#jadeGradient)" strokeWidth="1.5" />
                <circle cx="25" cy="25" r="10" fill="none" stroke="url(#jadeGradient)" strokeWidth="1" />
                <path d="M25 3 L25 9 M16 25 L22 25 M28 25 L34 25 M25 41 L25 47" stroke="url(#jadeGradient)" strokeWidth="1.5" fill="none" />
                <path d="M18 6 Q21 3 24 6 M18 10 Q21 7 24 10" stroke="url(#jadeGradient)" strokeWidth="1" fill="none" />
                <path d="M26 6 Q29 3 32 6 M26 10 Q29 7 32 10" stroke="url(#jadeGradient)" strokeWidth="1" fill="none" />
                <path d="M6 18 Q3 21 6 24 M9 18 Q6 21 9 24" stroke="url(#jadeGradient)" strokeWidth="1" fill="none" />
                <path d="M44 18 Q47 21 44 24 M41 18 Q44 21 41 24" stroke="url(#jadeGradient)" strokeWidth="1" fill="none" />
                <path d="M6 26 Q3 29 6 32 M9 26 Q6 29 9 32" stroke="url(#jadeGradient)" strokeWidth="1" fill="none" />
                <path d="M44 26 Q47 29 44 32 M41 26 Q44 29 41 32" stroke="url(#jadeGradient)" strokeWidth="1" fill="none" />
                <path d="M18 44 Q21 47 24 44 M18 40 Q21 43 24 40" stroke="url(#jadeGradient)" strokeWidth="1" fill="none" />
                <path d="M26 44 Q29 47 32 44 M26 40 Q29 43 32 40" stroke="url(#jadeGradient)" strokeWidth="1" fill="none" />
                <text x="25" y="22" textAnchor="middle" fill="url(#jadeGradient)" fontSize="8" fontFamily="serif" fontWeight="bold">古</text>
                <text x="25" y="33" textAnchor="middle" fill="url(#jadeGradient)" fontSize="8" fontFamily="serif" fontWeight="bold">韵</text>
              </svg>
            </div>
            <span className="text-xl font-serif font-bold tracking-wider">古韵资产数字化平台</span>
          </Link>

          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  isActive(item.href)
                    ? 'bg-accent text-primary-light shadow-lg shadow-accent/30'
                    : 'text-white hover:text-yellow-200 hover:bg-white/10'
                }`}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center space-x-4">
            {account ? (
              <div className="relative">
                <div
                  className="flex items-center space-x-2 bg-primary-light px-4 py-2 rounded-full cursor-pointer hover:bg-primary-lighter transition-all duration-300 hover:shadow-lg hover:shadow-accent/20"
                  onClick={() => setShowAccountSwitch(!showAccountSwitch)}
                >
                  <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center text-sm font-bold">
                    {formatAddress(account)[0]}
                  </div>
                  <span className="text-sm font-medium">{formatAddress(account)}</span>
                  <svg className="w-4 h-4 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                
                {showAccountSwitch && (
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-2xl py-2 z-50 animate-fade-in">
                    <div className="px-4 py-2 text-sm text-gray-500 border-b">选择测试账户</div>
                    {testAccounts.map((acc, index) => (
                      <button
                        key={acc.address}
                        onClick={() => handleAccountSwitch(index)}
                        className={`w-full px-4 py-3 text-left hover:bg-gray-100 transition-all duration-200 ${account === acc.address ? 'bg-blue-50' : ''}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-accent/80 rounded-full flex items-center justify-center text-sm font-bold text-white">
                              {formatAddress(acc.address)[0]}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">{formatAddress(acc.address)}</div>
                              <div className="text-xs text-green-600 font-medium">
                                {(balances[acc.address] || '0').substring(0, 8)} ETH
                              </div>
                            </div>
                          </div>
                          {account === acc.address && (
                            <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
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
                className="bg-accent hover:bg-accent-light px-4 py-2 rounded-full font-medium transition-all duration-300 hover:shadow-lg hover:shadow-accent/30 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
              >
                {isConnecting ? '连接中...' : '连接账户'}
              </button>
            )}

            <button
              className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
          <div className="md:hidden bg-primary-light rounded-xl mt-2 p-4 animate-slide-down">
            <nav className="flex flex-col space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`px-4 py-3 rounded-lg font-medium transition-all duration-300 ${
                    isActive(item.href)
                      ? 'bg-accent text-primary-light'
                      : 'text-white hover:bg-white/10'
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
