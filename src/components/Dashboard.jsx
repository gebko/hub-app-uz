import { useEffect, useState } from 'react';
import { Plus, CheckCircle2, Circle, Trash2 } from 'lucide-react';
import InterestOnboarding from './InterestOnboarding';
import { supabase } from '../lib/supabase';
import PomodoroModule from './PomodoroModule';
import FlashcardsModule from './FlashcardsModule';
import NotesModule from './NotesModule';
import GamesModule from './GamesModule';

export default function Dashboard({ user, profile, activeTab }) {
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [sharedItems, setSharedItems] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadAll() {
    setLoading(true);
    const [tasksRes, habitsRes, sharedRes] = await Promise.all([
      supabase.from('tasks').select('*').order('created_at', { ascending: false }),
      supabase.from('habits').select('*').order('created_at', { ascending: false }),
      supabase.from('shared_items').select('*').order('created_at', { ascending: false }),
    ]);

    if (!tasksRes.error) setTasks(tasksRes.data || []);
    if (!habitsRes.error) setHabits(habitsRes.data || []);
    if (!sharedRes.error) setSharedItems(sharedRes.data || []);
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, [user.id]);

  async function addTask(e) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const { data, error } = await supabase
      .from('tasks')
      .insert({ user_id: user.id, title: newTitle.trim() })
      .select()
      .single();
    if (!error && data) {
      setTasks((prev) => [data, ...prev]);
      setNewTitle('');
    }
  }

  async function toggleTask(task) {
    const { data, error } = await supabase
      .from('tasks')
      .update({ is_done: !task.is_done })
      .eq('id', task.id)
      .select()
      .single();
    if (!error && data) {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? data : t)));
    }
  }

  async function deleteTask(id) {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (!error) setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  async function addSharedItem(e) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const { data, error } = await supabase
      .from('shared_items')
      .insert({ created_by: user.id, title: newTitle.trim(), group_code: 'family_main' })
      .select()
      .single();
    if (!error && data) {
      setSharedItems((prev) => [data, ...prev]);
      setNewTitle('');
    }
  }

  async function toggleSharedItem(item) {
    const { data, error } = await supabase
      .from('shared_items')
      .update({ is_done: !item.is_done })
      .eq('id', item.id)
      .select()
      .single();
    if (!error && data) {
      setSharedItems((prev) => prev.map((i) => (i.id === item.id ? data : i)));
    }
  }

  const completedTasks = tasks.filter((t) => t.is_done).length;

const activeModules = profile?.active_modules; // sizda o‘zgaruvchi nomi boshqacha bo‘lsa, o‘shani yozing
const modules = Array.isArray(activeModules) && activeModules.length > 0
  ? activeModules
  : ['dashboard', 'tasks_habits'];

  return (
    
  
    
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">
            Salom, {profile?.display_name || user.email?.split('@')[0]}
          </h1>
          <p className="text-sm text-slate-400">
            {activeTab === 'dashboard' && 'Bugungi ko‘rsatkichlar va tezkor boshqaruv'}
            {activeTab === 'tasks' && 'Kunlik vazifalar ro‘yxati'}
            {activeTab === 'habits' && 'Odatlar va streak holati'}
            {activeTab === 'family' && 'Oila va do‘stlar uchun umumiy ro‘yxat'}
          </p>
        </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
  {modules.includes('pomodoro') && <PomodoroModule />}
  {modules.includes('flashcards') && <FlashcardsModule />}
  {modules.includes('notes_blog') && <NotesModule />}
  {modules.includes('games') && <GamesModule />}
</div>
      
      </div>

      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <div className="text-xs text-slate-400">Vazifalar</div>
            <div className="text-2xl font-semibold mt-1">
              {completedTasks} / {tasks.length}
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <div className="text-xs text-slate-400">Faol odatlar</div>
            <div className="text-2xl font-semibold mt-1">{habits.length}</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <div className="text-xs text-slate-400">Umumiy ro‘yxat</div>
            <div className="text-2xl font-semibold mt-1">{sharedItems.length}</div>
          </div>
        </div>
      )}
{activeTab === 'dashboard' && (
  <InterestOnboarding
    onAdapted={() => {
      loadAll();
    }}
  />
)}
      {(activeTab === 'dashboard' || activeTab === 'tasks') && (
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h2 className="font-medium text-base">Vazifalar</h2>
          <form onSubmit={addTask} className="flex gap-2">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Yangi vazifa qo‘shish..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-4 py-2 rounded-xl transition"
            >
              <Plus className="w-4 h-4" />
              Qo‘shish
            </button>
          </form>

          {loading ? (
            <p className="text-sm text-slate-400">Yuklanmoqda...</p>
          ) : tasks.length === 0 ? (
            <p className="text-sm text-slate-500">Hozircha vazifa yo‘q.</p>
          ) : (
            <ul className="space-y-2">
              {tasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center justify-between bg-slate-950/70 border border-slate-800/80 rounded-xl px-3.5 py-2.5"
                >
                  <button
                    onClick={() => toggleTask(task)}
                    className="flex items-center gap-3 text-left text-sm"
                  >
                    {task.is_done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                    <span className={task.is_done ? 'line-through text-slate-500' : ''}>
                      {task.title}
                    </span>
                  </button>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-slate-500 hover:text-rose-400 transition"
                    aria-label="O‘chirish"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {activeTab === 'habits' && (
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h2 className="font-medium text-base">Odatlar</h2>
          {habits.length === 0 ? (
            <p className="text-sm text-slate-500">Hozircha odat qo‘shilmagan.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {habits.map((h) => (
                <div key={h.id} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                  <div className="font-medium text-sm">{h.title}</div>
                  <div className="text-xs text-amber-400 mt-1">Streak: {h.streak} kun</div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === 'family' && (
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h2 className="font-medium text-base">Oila va do‘stlar ro‘yxati</h2>
          <form onSubmit={addSharedItem} className="flex gap-2">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Umumiy ro‘yxatga element..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-4 py-2 rounded-xl transition"
            >
              <Plus className="w-4 h-4" />
              Qo‘shish
            </button>
          </form>

          <ul className="space-y-2">
            {sharedItems.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 bg-slate-950/70 border border-slate-800/80 rounded-xl px-3.5 py-2.5 text-sm"
              >
                <button onClick={() => toggleSharedItem(item)} className="flex items-center gap-3 text-left">
                  {item.is_done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-500" />
                  )}
                  <span className={item.is_done ? 'line-through text-slate-500' : ''}>{item.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}