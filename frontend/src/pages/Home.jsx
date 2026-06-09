import Banner from '../components/Banner';
import HotAssets from '../components/HotAssets';
import NewsList from '../components/NewsList';

function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Banner />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-gradient-to-b from-slate-800 via-slate-700 to-slate-800 rounded-2xl p-8 mb-12 text-center border border-slate-600">
          <div className="text-5xl mb-4">🎮</div>
          <h2 className="text-3xl font-serif font-bold text-amber-200 mb-2">古韵寻宝游戏</h2>
          <p className="text-slate-200 mb-6">通关获取认购券，兑换珍贵房产份额！</p>
          <a
            href="/game"
            className="bg-slate-600 hover:bg-slate-500 text-amber-200 px-8 py-3 rounded-full font-bold text-lg transition-colors inline-block border border-slate-500"
          >
            立即参与游戏
          </a>
          <div className="mt-6 flex justify-center space-x-8 text-slate-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-200">3关</div>
              <div className="text-sm">完成通关</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-200">🎫 1张</div>
              <div className="text-sm">获得认购券</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-200">🏠</div>
              <div className="text-sm">兑换房产</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <HotAssets />
          </div>
          <div className="lg:col-span-1">
            <NewsList />
          </div>
        </div>
      </main>
    </div>
  );
}

export default Home;
