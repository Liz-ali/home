import { useState, useEffect, useCallback } from 'react';

function Game() {
  const [gameState, setGameState] = useState('welcome');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [coupons, setCoupons] = useState(() => {
    const saved = localStorage.getItem('gameCoupons');
    return saved ? parseInt(saved) : 0;
  });
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [board, setBoard] = useState([]);
  const [selectedCell, setSelectedCell] = useState(null);
  const [message, setMessage] = useState('');
  const [bestScore, setBestScore] = useState(() => {
    const saved = localStorage.getItem('gameBestScore');
    return saved ? parseInt(saved) : 0;
  });
  const [weather, setWeather] = useState('sunny');

  useEffect(() => {
    const weathers = ['sunny', 'cloudy', 'rainy'];
    setWeather(weathers[Math.floor(Math.random() * weathers.length)]);
  }, []);

  const generateBoard = () => {
    const size = Math.min(5 + Math.floor(level / 2), 7);
    const newBoard = [];
    const targetRow = Math.floor(size / 2);
    const targetCol = Math.floor(size / 2);
    const blockCount = Math.floor((size * size) * 0.2);
    
    for (let i = 0; i < size; i++) {
      const row = [];
      for (let j = 0; j < size; j++) {
        let cellType = 'empty';
        let feature = null;
        
        if (i === 0 && j === 0) {
          cellType = 'player';
        } else if (i === targetRow && j === targetCol) {
          cellType = 'target';
        } else if (Math.random() > 0.85) {
          const features = ['rock', 'bamboo', 'pond', 'stone'];
          feature = features[Math.floor(Math.random() * features.length)];
        }
        row.push({ type: cellType, row: i, col: j, feature });
      }
      newBoard.push(row);
    }

    let blocksPlaced = 0;
    while (blocksPlaced < blockCount) {
      const row = Math.floor(Math.random() * size);
      const col = Math.floor(Math.random() * size);
      if (newBoard[row][col].type === 'empty' && !newBoard[row][col].feature &&
          !(row === 0 && col === 1) && !(row === 1 && col === 0) &&
          !(row === targetRow && col === targetCol + 1) && 
          !(row === targetRow && col === targetCol - 1) &&
          !(row === targetRow + 1 && col === targetCol) && 
          !(row === targetRow - 1 && col === targetCol)) {
        newBoard[row][col].type = 'block';
        blocksPlaced++;
      }
    }
    
    return newBoard;
  };

  useEffect(() => {
    if (gameState === 'playing') {
      setBoard(generateBoard());
      setMoves(0);
      setTime(0);
      setMessage('');
    }
  }, [gameState, level]);

  useEffect(() => {
    let timer;
    if (gameState === 'playing') {
      timer = setInterval(() => {
        setTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [gameState]);

  useEffect(() => {
    localStorage.setItem('gameCoupons', coupons.toString());
    if (score > bestScore) {
      setBestScore(score);
      localStorage.setItem('gameBestScore', score.toString());
    }
  }, [coupons, score, bestScore]);

  const movePlayer = useCallback((dr, dc) => {
    if (gameState !== 'playing' || !board.length) return;
    
    let playerPos = null;
    for (let i = 0; i < board.length; i++) {
      for (let j = 0; j < board[i].length; j++) {
        if (board[i][j].type === 'player') {
          playerPos = { row: i, col: j };
          break;
        }
      }
      if (playerPos) break;
    }

    if (!playerPos) return;
    
    const newRow = playerPos.row + dr;
    const newCol = playerPos.col + dc;
    
    if (newRow < 0 || newRow >= board.length || newCol < 0 || newCol >= board[0].length) return;
    
    const targetCell = board[newRow][newCol];
    if (targetCell.type === 'block') return;

    const newBoard = board.map(r => r.map(c => ({ ...c })));
    newBoard[playerPos.row][playerPos.col].type = 'empty';
    newBoard[newRow][newCol].type = 'player';
    setBoard(newBoard);
    setMoves(prev => prev + 1);
    setSelectedCell(null);

    if (targetCell.type === 'target') {
      const timeBonus = Math.max(0, 90 - time) * 2;
      const levelScore = Math.max(150 - moves * 5 + timeBonus, 30);
      const newScore = score + levelScore;
      setScore(newScore);
      
      if (level >= 3) {
        setCoupons(prev => {
          const newCount = prev + 1;
          localStorage.setItem('gameCoupons', newCount.toString());
          return newCount;
        });
        setMessage(`🎊 恭喜通关！获得 1 张认购券！得分: ${levelScore}`);
        setGameState('win');
      } else {
        setMessage(`🌿 通过第 ${level} 关！得分: ${levelScore}`);
        setLevel(prev => prev + 1);
      }
    }
  }, [gameState, board, score, level, moves, time]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          movePlayer(-1, 0);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          movePlayer(1, 0);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          movePlayer(0, -1);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          movePlayer(0, 1);
          break;
        case 'Escape':
          if (gameState === 'playing') {
            setSelectedCell(null);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer, gameState]);

  const handleCellClick = (row, col) => {
    if (gameState !== 'playing') return;
    
    const clickedCell = board[row][col];
    
    if (clickedCell.type === 'block') return;
    
    if (!selectedCell) {
      if (clickedCell.type === 'player') {
        setSelectedCell({ row, col });
      }
      return;
    }
    
    if (selectedCell.row === row && selectedCell.col === col) {
      setSelectedCell(null);
      return;
    }
    
    const dx = Math.abs(row - selectedCell.row);
    const dy = Math.abs(col - selectedCell.col);
    
    if ((dx === 1 && dy === 0) || (dx === 0 && dy === 1)) {
      const newBoard = board.map(r => r.map(c => ({ ...c })));
      newBoard[selectedCell.row][selectedCell.col].type = 'empty';
      newBoard[row][col].type = 'player';
      setBoard(newBoard);
      setMoves(prev => prev + 1);
      
      if (clickedCell.type === 'target') {
        const timeBonus = Math.max(0, 90 - time) * 2;
        const levelScore = Math.max(150 - moves * 5 + timeBonus, 30);
        const newScore = score + levelScore;
        setScore(newScore);
        
        if (level >= 3) {
          setCoupons(prev => {
            const newCount = prev + 1;
            localStorage.setItem('gameCoupons', newCount.toString());
            return newCount;
          });
          setMessage(`🎊 恭喜通关！获得 1 张认购券！得分: ${levelScore}`);
          setGameState('win');
        } else {
          setMessage(`🌿 通过第 ${level} 关！得分: ${levelScore}`);
          setLevel(prev => prev + 1);
        }
      }
    }
    
    setSelectedCell(null);
  };

  const startGame = () => {
    setGameState('playing');
    setLevel(1);
    setScore(0);
  };

  const resetGame = () => {
    setGameState('welcome');
    setLevel(1);
    setScore(0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getWeatherEffect = () => {
    switch (weather) {
      case 'rainy':
        return 'opacity-30';
      case 'cloudy':
        return 'opacity-50';
      default:
        return 'opacity-10';
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${weather === 'rainy' ? 'from-slate-700 via-slate-600 to-slate-800' : weather === 'cloudy' ? 'from-emerald-800 via-teal-700 to-cyan-800' : 'from-emerald-900 via-green-800 to-teal-900'} py-8 px-4 relative overflow-hidden`}>
      <div className={`absolute inset-0 pointer-events-none ${getWeatherEffect()}`}>
        {weather === 'rainy' && (
          <div className="absolute inset-0">
            {[...Array(50)].map((_, i) => (
              <div
                key={i}
                className="absolute w-px bg-blue-400"
                style={{
                  left: `${Math.random() * 100}%`,
                  height: `${10 + Math.random() * 20}px`,
                  animation: `rain ${0.5 + Math.random() * 0.5}s linear infinite`,
                  animationDelay: `${Math.random() * 2}s`
                }}
              />
            ))}
          </div>
        )}
        {weather === 'cloudy' && (
          <div className="absolute inset-0">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="absolute bg-white/20 rounded-full blur-3xl"
                style={{
                  left: `${i * 15}%`,
                  top: `${10 + (i % 3) * 15}%`,
                  width: `${150 + Math.random() * 100}px`,
                  height: `${60 + Math.random() * 40}px`
                }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-full mb-4 shadow-lg shadow-amber-500/30">
            <span className="text-4xl">🏮</span>
          </div>
          <h1 className="text-5xl font-serif font-bold text-amber-200 mb-2 drop-shadow-lg">拙政园寻宝</h1>
          <p className="text-green-200 text-lg">漫步江南园林，探寻传世珍宝</p>
        </div>

        {gameState === 'welcome' && (
          <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg rounded-3xl p-8 text-center shadow-2xl border border-white/10">
            <div className="text-7xl mb-6">🎑</div>
            <h2 className="text-2xl font-serif font-bold text-white mb-6">游园规则</h2>
            
            <div className="grid md:grid-cols-2 gap-4 mb-8">
              <div className="bg-white/5 rounded-xl p-4 text-left">
                <div className="flex items-start space-x-3">
                  <span className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center text-white text-sm flex-shrink-0 mt-0.5">1</span>
                  <div>
                    <h3 className="text-white font-medium mb-1">寻路游园</h3>
                    <p className="text-green-200 text-sm">操控古代文人，穿越江南园林，找到藏宝阁</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white/5 rounded-xl p-4 text-left">
                <div className="flex items-start space-x-3">
                  <span className="w-8 h-8 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-full flex items-center justify-center text-white text-sm flex-shrink-0 mt-0.5">2</span>
                  <div>
                    <h3 className="text-white font-medium mb-1">巧避障碍</h3>
                    <p className="text-green-200 text-sm">避开假山、竹林等障碍，选择最佳路径</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white/5 rounded-xl p-4 text-left">
                <div className="flex items-start space-x-3">
                  <span className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-full flex items-center justify-center text-white text-sm flex-shrink-0 mt-0.5">3</span>
                  <div>
                    <h3 className="text-white font-medium mb-1">限时挑战</h3>
                    <p className="text-green-200 text-sm">用时越短、步数越少，得分越高</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white/5 rounded-xl p-4 text-left">
                <div className="flex items-start space-x-3">
                  <span className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white text-sm flex-shrink-0 mt-0.5">4</span>
                  <div>
                    <h3 className="text-white font-medium mb-1">获取宝券</h3>
                    <p className="text-green-200 text-sm">连续通关三关，获得珍贵认购券</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-amber-500/20 to-yellow-500/20 rounded-xl p-4 mb-8 border border-amber-500/30">
              <div className="flex items-center justify-center space-x-4">
                <span className="text-2xl">🏆</span>
                <div className="text-left">
                  <div className="text-amber-200 text-sm">最佳游园记录</div>
                  <div className="text-2xl font-bold text-amber-300">{bestScore} 分</div>
                </div>
              </div>
            </div>
            
            <button
              onClick={startGame}
              className="bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 hover:from-amber-400 hover:via-yellow-400 hover:to-orange-400 text-emerald-900 px-12 py-4 rounded-full font-bold text-xl transition-all hover:shadow-xl hover:shadow-amber-500/40 hover:scale-105 transform shadow-lg"
            >
              🚶 入园寻宝
            </button>
          </div>
        )}

        {gameState === 'playing' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-white/10 to-white/5 backdrop-blur rounded-2xl p-5 border border-white/10">
              <div className="flex flex-wrap justify-between items-center gap-4">
                <div className="flex flex-wrap gap-6">
                  <div className="text-center">
                    <div className="text-xs text-amber-300 uppercase tracking-wider">关卡</div>
                    <div className="text-2xl font-bold text-amber-200">第 {level} 景</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-amber-300 uppercase tracking-wider">雅分</div>
                    <div className="text-2xl font-bold text-white">{score}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-amber-300 uppercase tracking-wider">步数</div>
                    <div className="text-2xl font-bold text-white">{moves}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-amber-300 uppercase tracking-wider">辰光</div>
                    <div className="text-2xl font-bold text-white font-mono">{formatTime(time)}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-amber-300 uppercase tracking-wider">宝券</div>
                    <div className="text-2xl font-bold text-amber-300">🎫 {coupons}</div>
                  </div>
                </div>
                <button
                  onClick={resetGame}
                  className="bg-red-500/30 hover:bg-red-500/50 text-white px-4 py-2 rounded-lg transition-all flex items-center space-x-2 border border-red-500/30"
                >
                  <span>🔄</span>
                  <span>出园</span>
                </button>
              </div>
            </div>

            {message && (
              <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/40 rounded-xl p-4 text-center">
                <p className="text-green-300 font-medium text-lg">{message}</p>
              </div>
            )}

            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg rounded-3xl p-6 shadow-2xl border border-white/10">
              <div className="text-center mb-4">
                <span className="text-amber-200 text-sm">
                  {level === 1 ? '✨ 第一景：拙政园门' : level === 2 ? '🌿 第二景：远香堂' : '🏯 第三景：藏宝阁'}
                </span>
              </div>
              
              <div 
                className="grid gap-2 mx-auto"
                style={{ 
                  gridTemplateColumns: `repeat(${board.length}, minmax(0, 1fr))`,
                  maxWidth: `${Math.min(board.length * 80, 560)}px`
                }}
              >
                {board.map((row, rowIndex) =>
                  row.map((cell, colIndex) => (
                    <button
                      key={`${rowIndex}-${colIndex}`}
                      onClick={() => handleCellClick(rowIndex, colIndex)}
                      className={`
                        aspect-square rounded-xl transition-all duration-200 transform relative overflow-hidden
                        ${cell.type === 'player' ? 'bg-gradient-to-br from-emerald-600 to-green-700 shadow-lg shadow-green-500/50 ring-2 ring-white/50' : ''}
                        ${cell.type === 'target' ? 'bg-gradient-to-br from-amber-500 to-yellow-600 shadow-lg shadow-amber-500/50 animate-pulse' : ''}
                        ${cell.type === 'block' ? 'bg-gradient-to-br from-stone-600 to-stone-800 cursor-not-allowed' : ''}
                        ${cell.type === 'empty' && !cell.feature ? 'bg-gradient-to-br from-green-800/40 to-emerald-900/40 hover:bg-green-700/50 hover:scale-105' : ''}
                        ${cell.type === 'empty' && cell.feature ? 'bg-gradient-to-br from-green-800/30 to-emerald-900/30' : ''}
                        ${selectedCell?.row === rowIndex && selectedCell?.col === colIndex ? 'ring-4 ring-amber-400 ring-opacity-80 scale-105' : ''}
                        ${selectedCell && Math.abs(rowIndex - selectedCell.row) + Math.abs(colIndex - selectedCell.col) === 1 && cell.type === 'empty' ? 'ring-2 ring-amber-400/60' : ''}
                      `}
                    >
                      <div className="absolute inset-0 flex items-center justify-center">
                        {cell.type === 'player' && (
                          <div className="text-center">
                            <span className="text-3xl md:text-4xl">🧑‍🎨</span>
                            <div className="text-xs text-white/70 mt-1">文人</div>
                          </div>
                        )}
                        {cell.type === 'target' && (
                          <div className="text-center">
                            <span className="text-3xl md:text-4xl">🏮</span>
                            <div className="text-xs text-white/70 mt-1">藏宝阁</div>
                          </div>
                        )}
                        {cell.type === 'block' && (
                          <div className="text-center">
                            <span className="text-2xl md:text-3xl">🪨</span>
                            <div className="text-xs text-white/70 mt-1">假山</div>
                          </div>
                        )}
                        {cell.type === 'empty' && cell.feature === 'rock' && (
                          <span className="text-2xl opacity-60">🪨</span>
                        )}
                        {cell.type === 'empty' && cell.feature === 'bamboo' && (
                          <span className="text-2xl opacity-60">🎋</span>
                        )}
                        {cell.type === 'empty' && cell.feature === 'pond' && (
                          <span className="text-2xl opacity-60">🪷</span>
                        )}
                        {cell.type === 'empty' && cell.feature === 'stone' && (
                          <span className="text-xl opacity-50">🪴</span>
                        )}
                      </div>
                      
                      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white/30 rounded-full" />
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white/5 rounded-xl p-4">
              <div className="flex flex-wrap justify-center gap-6 text-green-200 text-sm">
                <span className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-emerald-600 to-green-700 rounded-lg flex items-center justify-center">
                    <span className="text-lg">🧑‍🎨</span>
                  </div>
                  <span>你的化身</span>
                </span>
                <span className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-lg flex items-center justify-center">
                    <span className="text-lg">🏮</span>
                  </div>
                  <span>藏宝阁</span>
                </span>
                <span className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-stone-600 to-stone-800 rounded-lg flex items-center justify-center">
                    <span className="text-lg">🪨</span>
                  </div>
                  <span>假山(不可通行)</span>
                </span>
                <span className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-green-800/30 to-emerald-900/30 rounded-lg flex items-center justify-center">
                    <span className="text-lg">🎋</span>
                  </div>
                  <span>园林装饰</span>
                </span>
              </div>
              <p className="text-center text-green-300 mt-4 text-sm">
                💡 操作：点击选中角色，再点击相邻位置移动；或使用 <kbd className="bg-white/20 px-2 py-1 rounded text-xs">↑↓←→</kbd> / <kbd className="bg-white/20 px-2 py-1 rounded text-xs">WASD</kbd> 键盘控制
              </p>
            </div>
          </div>
        )}

        {gameState === 'win' && (
          <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg rounded-3xl p-8 text-center shadow-2xl border border-white/10">
            <div className="relative">
              <div className="text-8xl mb-4 animate-bounce">🏆</div>
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-4xl animate-ping">🎉</div>
            </div>
            
            <h2 className="text-3xl font-serif font-bold text-amber-200 mb-2">恭喜寻得珍宝！</h2>
            <p className="text-green-200 mb-6">您已成功穿越拙政园，获得珍贵认购券！</p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gradient-to-br from-amber-500/20 to-yellow-500/20 rounded-xl p-4 border border-amber-500/30">
                <div className="text-sm text-amber-300">总雅分</div>
                <div className="text-3xl font-bold text-amber-200">{score}</div>
              </div>
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl p-4 border border-green-500/30">
                <div className="text-sm text-green-300">宝券</div>
                <div className="text-3xl font-bold text-green-200">🎫 {coupons}</div>
              </div>
              <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl p-4 border border-blue-500/30">
                <div className="text-sm text-blue-300">总步数</div>
                <div className="text-3xl font-bold text-blue-200">{moves}</div>
              </div>
              <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl p-4 border border-purple-500/30">
                <div className="text-sm text-purple-300">用时</div>
                <div className="text-3xl font-bold text-purple-200 font-mono">{formatTime(time)}</div>
              </div>
            </div>

            {score >= bestScore && score > 0 && (
              <div className="bg-gradient-to-r from-amber-500/30 to-yellow-500/30 border border-amber-500/50 rounded-xl p-4 mb-6 animate-pulse">
                <div className="flex items-center justify-center space-x-2">
                  <span className="text-2xl">🎊</span>
                  <p className="text-amber-200 font-bold">新纪录！您已成为游园大师！</p>
                  <span className="text-2xl">🎊</span>
                </div>
              </div>
            )}
            
            <div className="bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-500/30 rounded-xl p-4 mb-6">
              <p className="text-amber-200">
                🎟️ 您可持认购券前往「数字资产」页面，兑换珍贵房产份额！
              </p>
            </div>
            
            <div className="flex flex-wrap gap-4 justify-center">
              <button
                onClick={startGame}
                className="bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 hover:from-amber-400 hover:via-yellow-400 hover:to-orange-400 text-emerald-900 px-8 py-3 rounded-full font-bold text-lg transition-all hover:shadow-xl hover:shadow-amber-500/40 hover:scale-105 transform"
              >
                🔄 再次游园
              </button>
              <button
                onClick={resetGame}
                className="bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-full font-bold text-lg transition-all hover:scale-105 transform border border-white/20"
              >
                🏠 返回首页
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes rain {
          0% { transform: translateY(-20px); opacity: 1; }
          100% { transform: translateY(100vh); opacity: 0.3; }
        }
      `}</style>
    </div>
  );
}

export default Game;
