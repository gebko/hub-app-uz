import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import AuthScreen from './components/AuthScreen';
import AppShell from './components/AppShell';
import Dashboard from './components/Dashboard';

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [authLoading, setAuthLoading] = useState(true);

  async function loadProfile(userId) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    setProfile(data || null);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const currentSession = data.session ?? null;
      setSession(currentSession);
      if (currentSession?.user) loadProfile(currentSession.user.id);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        loadProfile(nextSession.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function handleSignOut() {
    await supabase.auth.signOut();
    setActiveTab('dashboard');
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center text-sm">
        Yuklanmoqda...
      </div>
    );
  }

  if (!session) {
    return <AuthScreen />;
  }

  return (
    <AppShell profile={profile} activeTab={activeTab} setActiveTab={setActiveTab} onSignOut={handleSignOut}>
      <Dashboard user={session.user} profile={profile} activeTab={activeTab} />
    </AppShell>
  );
}