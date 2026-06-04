import { useNavigate } from 'react-router-dom';

function Banner() {
  const navigate = useNavigate();

  const handleSubscribe = () => {
    navigate('/assets');
  };

  return (
    <section className="relative h-[400px] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-accent/20">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover opacity-80"
          poster="https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=1920&h=800&fit=crop"
        >
          <source src="/video_373827164907449.mp4" type="video/mp4" />
          <img
            src="https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=1920&h=800&fit=crop"
            alt="江南园林"
            className="w-full h-full object-cover opacity-80"
          />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-black/30" />
      </div>

      <div className="absolute right-10 top-10 w-32 h-48 opacity-15">
        <svg viewBox="0 0 100 150" className="w-full h-full">
          <defs>
            <linearGradient id="vaseGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1a5f4a" />
              <stop offset="50%" stopColor="#2d8f6e" />
              <stop offset="100%" stopColor="#1a5f4a" />
            </linearGradient>
          </defs>
          <ellipse cx="50" cy="140" rx="30" ry="5" fill="#333" opacity="0.3" />
          <path d="M25 30 Q20 30 20 40 L20 120 Q20 135 50 135 Q80 135 80 120 L80 40 Q80 30 75 30 Z" fill="url(#vaseGradient)" />
          <path d="M30 50 Q30 45 50 45 Q70 45 70 50" stroke="#fff" strokeWidth="1" fill="none" opacity="0.3" />
          <circle cx="50" cy="70" r="12" stroke="#fff" strokeWidth="1" fill="none" opacity="0.3" />
          <circle cx="50" cy="70" r="6" stroke="#fff" strokeWidth="0.5" fill="none" opacity="0.2" />
          <path d="M35 90 Q50 85 65 90" stroke="#fff" strokeWidth="0.5" fill="none" opacity="0.2" />
        </svg>
      </div>

      <div className="relative z-10 h-full flex flex-col items-center justify-center">
        <h1 className="text-5xl md:text-6xl font-serif font-bold text-white mb-4 tracking-wider animate-fadeIn">
          江南园林 · 拙政别院
        </h1>
        <p className="text-white/80 text-lg mb-8 font-serif">
          传世经典 · 数字珍藏
        </p>
        <button
          onClick={handleSubscribe}
          className="bg-accent hover:bg-accent-light text-white px-10 py-4 rounded-full text-lg font-bold transition-all duration-300 hover:shadow-xl hover:shadow-accent/40 hover:scale-105 animate-pulse-glow"
        >
          正在认购份额
        </button>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}

export default Banner;
