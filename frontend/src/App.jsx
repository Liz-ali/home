import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Assets from './pages/Assets';
import Portfolio from './pages/Portfolio';
import AddProperty from './pages/AddProperty';
import PropertyDetail from './pages/PropertyDetail';
import Admin from './pages/Admin';
import Game from './pages/Game';
import Marketplace from './pages/Marketplace';
import Market from './pages/Market';

function News() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-slide-up">
      <h1 className="text-3xl font-serif font-bold text-primary mb-8">市场资讯</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl p-6 shadow-card animate-fade-in">
            <h2 className="text-xl font-serif font-bold text-text mb-4">智能合约审计报告已发布</h2>
            <p className="text-text-light leading-relaxed">
              近日，我们完成了平台智能合约的第三方安全审计。审计报告显示，所有合约代码均通过安全检测，未发现高危漏洞。这标志着古韵资产数字化平台在安全性方面达到了行业领先标准。
            </p>
            <div className="mt-4 flex items-center text-sm text-text-light">
              <span>2026-01-15</span>
              <span className="mx-2">|</span>
              <span className="bg-accent/10 text-accent px-2 py-1 rounded">公告</span>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-card animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <h2 className="text-xl font-serif font-bold text-text mb-4">历史建筑数字化保护新趋势</h2>
            <p className="text-text-light leading-relaxed">
              随着区块链技术的发展，历史建筑的数字化保护迎来了新机遇。通过将房产资产上链，可以实现资产的透明化管理和高效交易，同时为文化遗产保护提供新的资金来源。
            </p>
            <div className="mt-4 flex items-center text-sm text-text-light">
              <span>2026-01-14</span>
              <span className="mx-2">|</span>
              <span className="bg-primary/10 text-primary px-2 py-1 rounded">市场</span>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-card animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <h2 className="text-xl font-serif font-bold text-text mb-4">首批房产代币即将上线交易</h2>
            <p className="text-text-light leading-relaxed">
              经过数月的筹备，古韵资产数字化平台首批房产代币即将上线交易。这将是中国传统建筑资产首次通过区块链技术进行份额化交易，具有里程碑意义。
            </p>
            <div className="mt-4 flex items-center text-sm text-text-light">
              <span>2026-01-13</span>
              <span className="mx-2">|</span>
              <span className="bg-yellow-500/10 text-yellow-600 px-2 py-1 rounded">动态</span>
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="bg-background rounded-xl p-6 animate-fade-in" style={{ animationDelay: '0.15s' }}>
            <h3 className="font-bold text-primary mb-4">热门标签</h3>
            <div className="flex flex-wrap gap-2">
              {['房产数字化', '区块链', '资产上链', '智能合约', '数字资产', 'NFT'].map((tag) => (
                <span
                  key={tag}
                  className="bg-white text-text-light px-3 py-1 rounded-full text-sm cursor-pointer hover:bg-primary hover:text-white transition-all duration-300 hover:scale-105"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="bg-background rounded-xl p-6 animate-fade-in" style={{ animationDelay: '0.25s' }}>
            <h3 className="font-bold text-primary mb-4">最新公告</h3>
            <ul className="space-y-3">
              {[
                '新资产上链审核流程更新',
                '平台系统维护通知',
                '用户协议更新公告',
                '安全提醒：保护您的私钥',
              ].map((item, index) => (
                <li key={index} className="text-sm text-text-light hover:text-primary cursor-pointer transition-colors duration-200">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function Notices() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-slide-up">
      <h1 className="text-3xl font-serif font-bold text-primary mb-8">系统公告</h1>
      <div className="space-y-4">
        {[
          { title: '关于平台升级维护的通知', date: '2026-01-15', type: '维护' },
          { title: '新功能上线：资产份额转让', date: '2026-01-14', type: '功能' },
          { title: '智能合约升级公告', date: '2026-01-13', type: '合约' },
          { title: '用户数据安全保护声明', date: '2026-01-12', type: '安全' },
          { title: '平台手续费调整通知', date: '2026-01-11', type: '通知' },
        ].map((notice, index) => (
          <div
            key={index}
            className="bg-white rounded-xl p-6 shadow-card hover:shadow-lg transition-all duration-300 cursor-pointer hover:scale-[1.02] animate-fade-in"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-text hover:text-primary transition-colors">
                  {notice.title}
                </h3>
                <p className="text-sm text-text-light mt-1">{notice.date}</p>
              </div>
              <span className={`text-sm px-3 py-1 rounded-full ${
                notice.type === '维护' ? 'bg-yellow-500/10 text-yellow-600' :
                notice.type === '功能' ? 'bg-green-500/10 text-green-600' :
                notice.type === '合约' ? 'bg-blue-500/10 text-blue-600' :
                notice.type === '安全' ? 'bg-red-500/10 text-red-600' :
                'bg-gray-500/10 text-gray-600'
              }`}>
                {notice.type}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    setIsTransitioning(true);
    const timer = setTimeout(() => setIsTransitioning(false), 300);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div className={`relative min-h-[calc(100vh-120px)] transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/market" element={<Market />} />
        <Route path="/assets" element={<Market />} />
        <Route path="/marketplace" element={<Market />} />
        <Route path="/news" element={<News />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/notices" element={<Notices />} />
        <Route path="/add-property" element={<AddProperty />} />
        <Route path="/property/:id" element={<PropertyDetail />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/game" element={<Game />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background">
        <Header />
        <AnimatedRoutes />
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
