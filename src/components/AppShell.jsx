import { useState } from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  Flame,
  Users,
  LogOut,
  Sparkles,
  Menu,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'Vazifalar', icon: CheckSquare },
  { id: 'habits', label: 'Odatlar', icon: Flame },
  { id: 'family', label: 'Oila ro‘yxati', icon: Users },
];

export default function AppShell({ profile, activeTab, setActiveTab, onSignOut, children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const allowedModules = new Set(profile?.active_modules || ['dashboard', 'tasks_habits']);

  const visibleNav = NAV_ITEMS.filter((item) => {
    if (item.id === 'dashboard') return true;
    if (item.id === 'tasks' || item.id === 'habits') return allowedModules.has('tasks_habits');
    return true;
  });

  const activeNavItem = visibleNav.find((item) => item.id === activeTab) || visibleNav[0];

  const handleSelectTab = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <>
      <div>
        <div className="flex items-center justify-between px-2 mb-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-sm truncate">Super Hub</div>
              <div className="text-[11px] text-slate-400 truncate">
                {profile?.role || 'member'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            aria-label="Menyuni yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
                  active
                    ? 'bg-indigo-600 text-white font-medium'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-800 pt-4 mt-6">
        <div className="px-2 mb-3">
          <div className="text-sm font-medium truncate">
            {profile?.display_name || 'Foydalanuvchi'}
          </div>
          <div className="text-[11px] text-slate-400">Bulutli sinxronizatsiya faol</div>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-rose-300 hover:bg-rose-950/50 transition"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Chiqish
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row overflow-x-hidden">
      {/* Mobil yuqori panel */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-slate-900/95 backdrop-blur border-b border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 -ml-2 rounded-lg text-slate-300 hover:bg-slate-800"
            aria-label="Menyuni ochish"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-semibold text-sm truncate">
            {activeNavItem?.label || 'Super Hub'}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>Super Hub</span>
        </div>
      </header>

      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 bg-slate-900 border-r border-slate-800 p-4 flex-col justify-between shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobil drawer sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] bg-slate-900 border-r border-slate-800 p-4 flex flex-col justify-between overflow-y-auto">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Asosiy kontent */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 overflow-y-auto">
        <div className="max-w-5xl mx-auto min-w-0">{children}</div>
      </main>
    </div>
  );
}