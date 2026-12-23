import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Timer } from 'lucide-react';

function playDoneChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.7);
  } catch (_) {}
}

export default function PomodoroModule() {
  const [seconds, setSeconds] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState('work');
  const finishedRef = useRef(false);

  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setIsActive(false);
          if (!finishedRef.current) {
            finishedRef.current = true;
            playDoneChime();
            if ('Notification' in window) {
              const msg = mode === 'work' ? 'Fokus sessiyasi tugadi! 5 min tanaffus.' : 'Tanaffus tugadi! Qayta boshlaymiz.';
              if (Notification.permission === 'granted') {
                new Notification('Pomodoro', { body: msg });
              } else if (Notification.permission !== 'denied') {
                Notification.requestPermission().then((perm) => {
                  if (perm === 'granted') new Notification('Pomodoro', { body: msg });
                });
              }
            }
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isActive, mode]);

  const switchMode = (newMode) => {
    setIsActive(false);
    finishedRef.current = false;
    setMode(newMode);
    setSeconds(newMode === 'work' ? 25 * 60 : 5 * 60);
  };

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <Timer className="w-5 h-5 text-indigo-400" />
        <h3 className="text-lg font-semibold text-white">Fokus Taymer</h3>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => switchMode('work')}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
            mode === 'work' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
          }`}
        >
          O‘qish (25m)
        </button>
        <button
          onClick={() => switchMode('break')}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
            mode === 'break' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'
          }`}
        >
          Tanaffus (5m)
        </button>
      </div>

      <div className="text-5xl font-mono font-bold text-white text-center my-6">
        {mins}:{secs}
      </div>

      <div className="flex justify-center gap-3">
        <button
          onClick={() => {
            finishedRef.current = false;
            if ('Notification' in window && Notification.permission === 'default') {
              Notification.requestPermission();
            }
            setIsActive(!isActive);
          }}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium"
        >
          {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {isActive ? 'Pauza' : 'Boshlash'}
        </button>
        <button
          onClick={() => switchMode(mode)}
          className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}