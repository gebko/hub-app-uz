import { useState, useRef } from 'react';
import { Gamepad2, Trophy } from 'lucide-react';

const BEST_KEY = 'f1_reaction_best_ms';

export default function GamesModule() {
  const [state, setState] = useState('idle'); // 'idle' | 'waiting' | 'ready' | 'done' | 'early'
  const [time, setTime] = useState(null);
  const [best, setBest] = useState(() => {
    const saved = Number(localStorage.getItem(BEST_KEY));
    return Number.isFinite(saved) && saved > 0 ? saved : null;
  });
  const startRef = useRef(0);
  const timerRef = useRef(null);

  const start = () => {
    setState('waiting');
    setTime(null);
    const delay = 1500 + Math.random() * 2500;
    timerRef.current = setTimeout(() => {
      startRef.current = performance.now();
      setState('ready');
    }, delay);
  };

  const handleClick = () => {
    if (state === 'waiting') {
      clearTimeout(timerRef.current);
      setState('early');
    } else if (state === 'ready') {
      const ms = Math.round(performance.now() - startRef.current);
      setTime(ms);
      setState('done');
      setBest((prev) => {
        const next = prev === null ? ms : Math.min(prev, ms);
        localStorage.setItem(BEST_KEY, String(next));
        return next;
      });
    } else {
      start();
    }
  };

  const bg =
    state === 'waiting'
      ? 'bg-rose-600'
      : state === 'ready'
      ? 'bg-emerald-500'
      : 'bg-slate-800';

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Gamepad2 className="w-5 h-5 text-fuchsia-400" />
          <h3 className="text-lg font-semibold text-white">F1 Reaksiya testi</h3>
        </div>
        {best !== null && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-full">
            <Trophy className="w-3.5 h-3.5" />
            <span>Rekord: {best} ms</span>
          </div>
        )}
      </div>

      <button
        onClick={handleClick}
        className={`w-full h-36 rounded-2xl ${bg} text-white font-bold text-lg transition flex flex-col items-center justify-center`}
      >
        {state === 'idle' && 'Boshlash uchun bosing'}
        {state === 'waiting' && 'Yashil rangni kuting...'}
        {state === 'ready' && 'HOZIR BOSING!'}
        {state === 'early' && 'Erta bosdingiz! Yana urinib ko‘ring'}
        {state === 'done' && (
          <>
            <span className="text-3xl">{time} ms</span>
            <span className="text-xs font-normal mt-1 opacity-80">Yana o‘ynash uchun bosing</span>
          </>
        )}
      </button>
    </div>
  );
}