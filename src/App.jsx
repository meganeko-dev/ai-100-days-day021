import React, { useState, useEffect, useRef } from 'react';

const App = () => {
  const [queue, setQueue] = useState([]); 
  const [currentIndex, setCurrentIndex] = useState(0); 
  const [timeLeft, setTimeLeft] = useState(0); 
  const [isActive, setIsActive] = useState(false); 
  const [customInput, setCustomInput] = useState(""); 
  const [isFinished, setIsFinished] = useState(false);
  // const [debugMsg, setDebugMsg] = useState("Ready"); // デバッグ用

  const audioRef = useRef(new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'));

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0 && queue.length > 0) {
      handleTimerComplete();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, queue]);

  const handleTimerComplete = () => {
    // setDebugMsg("Timer Completed. Playing sound...");
    
    audioRef.current.play().catch(e => {
      console.error("Audio failed", e);
      // setDebugMsg("Audio blocked by browser");
    });

    try {
      if (Notification.permission === "granted") {
        const label = queue[currentIndex]?.label || "タイマー";
        new Notification(`${label}終了`, { body: "お疲れ様でした！" });
      }
    } catch (e) {
      console.error("Notification error", e);
    }

    if (currentIndex < queue.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setTimeLeft(queue[nextIndex].duration);
    } else {
      setIsActive(false);
      setIsFinished(true);
    }
  };

  const addTimer = (minutes, label = "集中") => {
    setIsFinished(false);
    const newTimer = { id: Date.now() + Math.random(), minutes, duration: minutes * 60, label };
    setQueue(prev => {
      const newQueue = [...prev, newTimer];
      if (!isActive && newQueue.length === 1) {
        setTimeLeft(newTimer.duration);
        setCurrentIndex(0);
      }
      return newQueue;
    });
  };

  const toggleStart = () => {
    if (queue.length === 0) return;
    
    if (!isActive) {
      audioRef.current.play().then(() => {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }).catch(() => {});
      // setDebugMsg("Timer Running...");
    }
    setIsActive(!isActive);
  };

  const resetAll = () => {
    setIsActive(false);
    setQueue([]);
    setCurrentIndex(0);
    setTimeLeft(0);
    setIsFinished(false);
    // setDebugMsg("Reset All");
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto p-6 bg-slate-900 text-white font-sans overflow-hidden relative">
      {isFinished && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-blue-600 px-6 text-center">
          <div>
            <h2 className="text-4xl font-bold mb-4">All Done! 🎉</h2>
            <button onClick={resetAll} className="bg-white text-blue-600 px-10 py-3 rounded-full font-bold shadow-xl">Topに戻る</button>
          </div>
        </div>
      )}

      {/* デバッグ用ミニ表示 */}
      {/* <div className="text-[10px] text-slate-700 absolute top-2 left-6">{debugMsg}</div> */}

      <div className={`flex flex-col items-center justify-center flex-1 transition-all duration-500 ${isActive ? 'text-blue-400 scale-105' : 'text-slate-500'}`}>
        <div className="text-8xl font-mono font-bold tracking-tighter">
          {formatTime(timeLeft)}
        </div>
        <div className="text-lg opacity-80 mt-2">
          {queue[currentIndex]?.label || "待機中"} ({queue.length > 0 ? currentIndex + 1 : 0}/{queue.length})
        </div>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {/* テスト用(1分)をコメントアウト */}
          {/* <button onClick={() => addTimer(1)} className="py-4 rounded-2xl font-bold border transition-all text-xs bg-orange-900/20 border-orange-700 text-orange-400">1分</button> */}
          {[10, 30, 60].map((m) => (
            <button key={m} onClick={() => addTimer(m)} className="bg-slate-800 border-slate-700 py-4 rounded-2xl font-bold border transition-all text-sm">
              {m}分
            </button>
          ))}
        </div>

        <button onClick={() => { addTimer(25, "集中"); addTimer(5, "休憩"); }} className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 py-4 rounded-2xl font-bold text-sm shadow-lg active:scale-95 transition-transform">
          🚀 ポモドーロ (25+5分)
        </button>

        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => addTimer(5, "休憩")} className="bg-emerald-800/20 py-3 rounded-2xl font-bold border border-emerald-700/40 text-xs text-emerald-400 italic">☕ 休憩 5分</button>
          <button onClick={() => addTimer(15, "休憩")} className="bg-emerald-900/20 py-3 rounded-2xl font-bold border border-emerald-700/40 text-xs text-emerald-400 italic">😴 休憩 15分</button>
        </div>

        <div className="flex gap-2">
          <input type="number" placeholder="分" className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 text-white focus:ring-1 focus:ring-blue-500 outline-none" value={customInput} onChange={(e) => setCustomInput(e.target.value)} />
          <button onClick={() => { if(customInput > 0) addTimer(parseInt(customInput)); setCustomInput(""); }} className="bg-blue-600 px-6 py-3 rounded-xl font-bold">セット</button>
        </div>

        <div className="h-28 overflow-y-auto bg-slate-800/40 rounded-xl p-3 border border-slate-800 text-[10px]">
          <div className="space-y-1">
            {queue.map((t, idx) => (
              <div key={t.id} className={`p-2 rounded flex justify-between ${idx === currentIndex && isActive ? 'bg-blue-600 text-white' : 'bg-slate-700/50 text-slate-500'}`}>
                <span>{idx + 1}. {t.label}</span>
                <span>{t.minutes}分</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pb-2">
          <button onClick={resetAll} className="flex-1 py-4 rounded-2xl border border-slate-700 font-bold text-sm opacity-60">Reset</button>
          <button onClick={toggleStart} className={`flex-[2] py-4 rounded-2xl font-bold text-lg active:scale-95 transition-all ${isActive ? 'bg-red-500' : 'bg-green-500'}`}>
            {isActive ? 'STOP' : 'START'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;