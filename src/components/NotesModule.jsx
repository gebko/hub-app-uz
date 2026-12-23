import { useState, useEffect } from 'react';
import { FileText, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase'; // yo‘lingiz boshqacha bo‘lsa moslang

export default function NotesModule() {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState('');

  const loadNotes = async () => {
    setLoading(true);
    setErrMsg('');
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('shared_items')
      .select('id, title, created_at')
      .eq('created_by', user.id)
      .eq('type', 'note')
      .order('created_at', { ascending: false });

    if (error) {
      setErrMsg(error.message);
    } else if (data) {
      setNotes(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const addNote = async (e) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean) return;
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
        type: 'note',
        title: clean,
        meta: {},
      })
      .select('id, title, created_at')
      .single();

    if (error) {
      setErrMsg(error.message);
      return;
    }

    setNotes((prev) => [data, ...prev]);
    setText('');
  };

  const removeNote = async (id) => {
    const { error } = await supabase.from('shared_items').delete().eq('id', id);
    if (error) {
      setErrMsg(error.message);
      return;
    }
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <FileText className="w-5 h-5 text-amber-400" />
        <h3 className="text-lg font-semibold text-white">Qisqa konspektlar</h3>
      </div>

      <form onSubmit={addNote} className="flex gap-2 mb-4">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Yangi konspekt yoki g‘oya..."
          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-sm font-medium flex items-center gap-1"
        >
          <Plus className="w-4 h-4" /> Saqlash
        </button>
      </form>

      {errMsg && <p className="text-xs text-rose-400 mb-3">{errMsg}</p>}

      {loading ? (
        <p className="text-sm text-slate-400">Yuklanmoqda...</p>
      ) : notes.length === 0 ? (
        <p className="text-sm text-slate-400">Hozircha konspekt yo‘q.</p>
      ) : (
        <div className="space-y-2">
          {notes.map((n) => (
            <div
              key={n.id}
              className="flex justify-between items-start gap-3 p-3 bg-slate-950/70 border border-slate-800 rounded-xl"
            >
              <p className="text-sm text-slate-200">{n.title}</p>
              <button
                onClick={() => removeNote(n.id)}
                className="text-slate-500 hover:text-rose-400"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}