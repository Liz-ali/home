const newsItems = [
  {
    id: 1,
    type: '公告',
    title: '智能合约审计报告已发布',
    date: '2026-01-15',
    typeColor: 'bg-accent',
  },
  {
    id: 2,
    type: '市场',
    title: '历史建筑数字化保护新趋势',
    date: '2026-01-14',
    typeColor: 'bg-primary',
  },
  {
    id: 3,
    type: '动态',
    title: '首批房产代币即将上线交易',
    date: '2026-01-13',
    typeColor: 'bg-yellow-500',
  },
  {
    id: 4,
    type: '公告',
    title: '新资产上链审核流程更新',
    date: '2026-01-12',
    typeColor: 'bg-accent',
  },
  {
    id: 5,
    type: '市场',
    title: '区块链技术赋能文化遗产保护',
    date: '2026-01-11',
    typeColor: 'bg-primary',
  },
];

function NewsList() {
  const handleNewsClick = (news) => {
    alert(`查看资讯: ${news.title}`);
  };

  return (
    <div className="bg-background rounded-2xl p-6 glow-effect">
      <h2 className="text-2xl font-serif font-bold text-primary mb-6 flex items-center">
        <span className="w-1 h-6 bg-accent mr-3 rounded-full" />
        资产上链资讯
      </h2>
      
      <div className="space-y-3">
        {newsItems.map((news) => (
          <div
            key={news.id}
            onClick={() => handleNewsClick(news)}
            className="bg-white rounded-lg p-4 shadow-card hover:shadow-lg transition-all duration-200 cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className={`${news.typeColor} text-white text-xs px-2 py-1 rounded-full`}>
                  [{news.type}]
                </span>
                <span className="text-text group-hover:text-primary transition-colors font-medium">
                  {news.title}
                </span>
              </div>
              <span className="text-xs text-text-light">
                {news.date}
              </span>
            </div>
          </div>
        ))}
      </div>

      <a
        href="/news"
        className="w-full mt-4 py-2 text-primary hover:text-primary-light transition-colors font-medium flex items-center justify-center space-x-2"
      >
        <span>查看更多</span>
        <span className="text-sm">→</span>
      </a>
    </div>
  );
}

export default NewsList;
