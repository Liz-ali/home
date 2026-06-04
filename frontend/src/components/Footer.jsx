function Footer() {
  const friendLinks = [
    { name: '区块链浏览器', href: '#' },
    { name: '智能合约审计', href: '#' },
    { name: '数字资产交易', href: '#' },
    { name: '行业报告', href: '#' },
  ];

  return (
    <footer className="bg-primary text-white mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center">
                <span className="text-xl font-serif font-bold">古</span>
              </div>
              <span className="text-xl font-serif font-bold">古韵资产数字化平台</span>
            </div>
            <p className="text-white/70 text-sm leading-relaxed">
              基于区块链技术的房地产份额交易平台，致力于将中国传统建筑文化遗产通过数字化方式进行保护与传承，为投资者提供安全、透明的资产投资渠道。
            </p>
          </div>

          <div>
            <h4 className="font-bold mb-4">快速链接</h4>
            <ul className="space-y-2">
              <li>
                <a href="/" className="text-white/70 hover:text-white transition-colors text-sm">首页</a>
              </li>
              <li>
                <a href="/assets" className="text-white/70 hover:text-white transition-colors text-sm">数字资产</a>
              </li>
              <li>
                <a href="/news" className="text-white/70 hover:text-white transition-colors text-sm">市场资讯</a>
              </li>
              <li>
                <a href="/portfolio" className="text-white/70 hover:text-white transition-colors text-sm">我的持仓</a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">友情链接</h4>
            <ul className="space-y-2">
              {friendLinks.map((link) => (
                <li key={link.name}>
                  <a href={link.href} className="text-white/70 hover:text-white transition-colors text-sm">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/20 mt-8 pt-8 text-center text-white/50 text-sm">
          <p>Copyright 2024 古韵资产数字化平台 版权所有</p>
          <p className="mt-2">
            <a href="#" className="hover:text-white/70 transition-colors">用户协议</a>
            <span className="mx-3">|</span>
            <a href="#" className="hover:text-white/70 transition-colors">隐私政策</a>
            <span className="mx-3">|</span>
            <a href="#" className="hover:text-white/70 transition-colors">联系我们</a>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
