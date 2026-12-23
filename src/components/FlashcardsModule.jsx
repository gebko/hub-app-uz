import { useState, useEffect } from 'react';
import { BookOpen, Plus, RotateCw, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase'; // yo‘lingiz boshqacha bo‘lsa moslang

const DEFAULT_CARDS = [
  { id: 'def-1', title: 'H2SO4 nima?', meta: { answer: 'Sulfat kislota' }, isDefault: true },
  { id: 'def-2', title: 'Mitoxondriyaning asosiy vazifasi?', meta: { answer: 'ATF (energiya) ishlab chiqarish' }, isDefault: true },
];

export default function FlashcardsModule() {
  const [cards, setCards] = useState(DEFAULT_CARDS);
  const [q, setQ] = useState('');
  const [a, setA] = useState('');
  const [flipped, setFlipped] = useState({});
  const [errMsg, setErrMsg] = useState('');

  const loadCards = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('shared_items')
      .select('id, title, meta, created_at')
      .eq('created_by', user.id)
      .eq('type', 'flashcard')
      .order('created_at', { ascending: false });

    if (error) {
      setErrMsg(error.message);
    } else if (data && data.length > 0) {
      setCards(data);
    }
  };

  useEffect(() => {
    loadCards();
  }, []);

  const addCard = async (e) => {
    e.preventDefault();
    if (!q.trim() || !a.trim()) return;
    setErrMsg('');

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setErrMsg('Avval tizimga kiring.');
      return;
    }

    const { data, error } = await supabase
      .from('shared_items')
      .insert({
        created_by: user.id,
        type: 'flashcard',
        title: q.trim(),
        meta: { answer: a.trim() },
      })
      .select('id, title, meta, created_at')
      .single();

    if (error) {
      setErrMsg(error.message);
      return;
    }

    setCards((prev) => [data, ...prev.filter((c) => !c.isDefault)]);
    setQ('');
    setA('');
  };

  const removeCard = async (id, isDefault) => {
    if (isDefault) {
      setCards((prev) => prev.filter((c) => c.id !== id));
      return;
    }
    const { error } = await supabase.from('shared_items').delete().eq('id', id);
    if (error) {
      setErrMsg(error.message);
      return;
    }
    setCards((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <BookOpen className="w-5 h-5 text-emerald-400" />
        <h3 className="text-lg font-semibold text-white">Flashcards</h3>
      </div>

      <form onSubmit={addCard} className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Savol / Formula..."
          className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
        />
        <div className="flex gap-2">
          <input
            value={a}
            onChange={(e) => setA(e.target.value)}
            placeholder="Javob..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
          />
          <button
            type="submit"
            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </form>

      {errMsg && <p className="text-xs text-rose-400 mb-3">{errMsg}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cards.map((card) => {
          const isFlipped = !!flipped[card.id];
          const answer = card.meta?.answer || '';
          return (
            <div
              key={card.id}
              className="p-4 rounded-xl border border-slate-700/60 bg-slate-950/70 hover:border-emerald-500/50 transition"
            >
              <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                <button
                  type="button"
                  onClick={() => setFlipped({ ...flipped, [card.id]: !isFlipped })}
                  className="flex items-center gap-1 hover:text-emerald-400"
                >
                  <span>{isFlipped ? 'JAVOB' : 'SAVOL'}</span>
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeCard(card.id, card.isDefault)}
                  className="text-slate-500 hover:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setFlipped({ ...flipped, [card.id]: !isFlipped })}
                className="text-left w-full"
              >
                <p className="text-white text-sm font-medium">
                  {isFlipped ? answer : card.title}
                </p>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}