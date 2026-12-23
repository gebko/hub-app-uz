import { LayoutDashboard, CheckSquare, Flame, Users, LogOut, Sparkles } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'Vazifalar', icon: CheckSquare },
  { id: 'habits', label: 'Odatlar', icon: Flame },
  { id: 'family', label: 'Oila ro‘yxati', icon: Users },
];

export default function AppShell({ profile, activeTab, setActiveTab, onSignOut, children }) {
  const allowedModules = new Set(profile?.active_modules || ['dashboard', 'tasks_habits']);

  const visibleNav = NAV_ITEMS.filter((item) => {
    if (item.id === 'dashboard') return true;
    if (item.id === 'tasks' || item.id === 'habits') return allowedModules.has('tasks_habits');
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      <aside className="w-64 bg-slate-900 border-r border-slate-800 p-4 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center gap-2.5 px-2 mb-6">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-semibold text-sm">Super Hub</div>
              <div className="text-[11px] text-slate-400">{profile?.role || 'member'}</div>
            </div>
          </div>

          <nav className="space-y-1">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
                    active
                      ? 'bg-indigo-600 text-white font-medium'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-800 pt-4">
          <div className="px-2 mb-3">
            <div className="text-sm font-medium truncate">{profile?.display_name || 'Foydalanuvchi'}</div>
            <div className="text-[11px] text-slate-400">Bulutli sinxronizatsiya faol</div>
          </div>
          <button
            onClick={onSignOut}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-rose-300 hover:bg-rose-950/50 transition"
          >
            <LogOut className="w-4 h-4" />
            Chiqish
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-5xl mx-auto">{children}</div>
      </main>
    </div>
  );
}