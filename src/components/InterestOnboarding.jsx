import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import PomodoroModule from './PomodoroModule';
import FlashcardsModule from './FlashcardsModule';
import NotesModule from './NotesModule';
import GamesModule from './GamesModule';

export default function InterestOnboarding({ onAdapted }) {
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function handleAdapt(e) {
    e.preventDefault();
    if (!rawText.trim()) return;

    setLoading(true);
    setError('');
    try {
      const { data, error: fnError } = await supabase.functions.invoke('adapt-modules', {
        body: { rawText: rawText.trim() },
      });
      if (fnError) throw fnError;
      setResult(data);
      onAdapted?.(data.modules);
    } catch (err) {
      setError(err.message || 'Modullarni moslashtirishda xatolik');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleAdapt} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Sparkles className="w-4 h-4 text-indigo-400" />
        AI orqali modullarni moslashtirish
      </div>
      <textarea
        rows={3}
        value={rawText}
        onChange={(e) => setRawText(e.target.value)}
        placeholder="Masalan: matematika, kimyo va biologiya tayyorgarligi, fokus taymer, qisqa konspektlar va oilaviy ro‘yxat..."
        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm focus:outline-none focus:border-indigo-500"
      />
      {error && <p className="text-xs text-rose-400">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm px-4 py-2 rounded-xl transition"
      >
        {loading ? 'Tahlil qilinmoqda...' : 'Modullarni yangilash'}
      </button>
      {result?.summary && (
        <p className="text-xs text-emerald-400">
          {result.summary} ({result.modules?.join(', ')})
        </p>
      )}
    </form>
  );
}

<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
  <PomodoroModule />
  <FlashcardsModule />
  <NotesModule />
  <GamesModule />
</div>