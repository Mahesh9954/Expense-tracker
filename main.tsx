import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Transaction, Budget, Category, AppPage } from './types';
import { getTotalStats } from './utils/finance';
import DashboardPage from './pages/DashboardPage';
import TransactionsPage from './pages/TransactionsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import BudgetPage from './pages/BudgetPage';
import GoalsPage from './pages/GoalsPage';
import SettingsPage from './pages/SettingsPage';
import AddTransactionModal from './components/AddTransactionModal';
import DailyDigestModal from './components/DailyDigestModal';

const STORAGE_KEY = 'floating-wallet-txns-v2';
const BUDGET_KEY = 'floating-wallet-budgets';
const SETTINGS_KEY = 'floating-wallet-settings';

const NAV_ITEMS: { page: AppPage; emoji: string; label: string }[] = [
  { page: 'dashboard', emoji: '🏠', label: 'Home' },
  { page: 'transactions', emoji: '🧾', label: 'Txns' },
  { page: 'analytics', emoji: '📊', label: 'Analytics' },
  { page: 'budget', emoji: '🎯', label: 'Budget' },
  { page: 'goals', emoji: '🌟', label: 'Goals' },
  { page: 'settings', emoji: '⚙️', label: 'Settings' },
];

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    try { return JSON.parse(localStorage.getItem(BUDGET_KEY) || '[]'); } catch { return []; }
  });

  const [settings, setSettings] = useState<{ currency: string; userName: string }>(() => {
    try { return JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{"currency":"USD","userName":"My Wallet"}'); }
    catch { return { currency: 'USD', userName: 'My Wallet' }; }
  });

  const [activePage, setActivePage] = useState<AppPage>('dashboard');
  const [showAdd, setShowAdd] = useState(false);
  const [showDigest, setShowDigest] = useState(false);
  const [prevPage, setPrevPage] = useState<AppPage>('dashboard');

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem(BUDGET_KEY, JSON.stringify(budgets)); }, [budgets]);
  useEffect(() => { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }, [settings]);

  const { balance } = getTotalStats(transactions);

  const bgGradient = useMemo(() => {
    if (balance > 5000) return 'linear-gradient(160deg,#020c18 0%,#04131f 40%,#020e16 100%)';
    if (balance > 1000) return 'linear-gradient(160deg,#070b1a 0%,#0a0f20 40%,#060c1a 100%)';
    if (balance > 0) return 'linear-gradient(160deg,#100a00 0%,#150e00 40%,#0f0900 100%)';
    if (balance === 0) return 'linear-gradient(160deg,#080810 0%,#0c0c18 40%,#080810 100%)';
    return 'linear-gradient(160deg,#120404 0%,#180606 40%,#120404 100%)';
  }, [balance]);

  const orbColors = useMemo(() => {
    if (balance > 1000) return ['#06b6d4', '#3b82f6', '#6366f1'];
    if (balance > 0) return ['#6366f1', '#8b5cf6', '#a855f7'];
    if (balance === 0) return ['#475569', '#334155', '#1e293b'];
    return ['#ef4444', '#dc2626', '#f97316'];
  }, [balance]);

  const handleAdd = (t: Transaction) => { setTransactions(p => [t, ...p]); setShowAdd(false); };
  const handleDelete = (id: string) => setTransactions(p => p.filter(t => t.id !== id));
  const handleSetBudget = (b: Budget) => setBudgets(p => { const f = p.filter(x => x.category !== b.category); return [...f, b]; });
  const handleDeleteBudget = (cat: Category) => setBudgets(p => p.filter(b => b.category !== cat));
  const handleClearAll = () => setTransactions([]);

  const navigateTo = (page: AppPage) => {
    setPrevPage(activePage);
    setActivePage(page);
  };

  const pageDirection = NAV_ITEMS.findIndex(n => n.page === activePage) > NAV_ITEMS.findIndex(n => n.page === prevPage) ? 1 : -1;

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: bgGradient }}>
      {/* Background Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {orbColors.map((color, i) => (
          <motion.div key={i}
            className="absolute rounded-full blur-3xl"
            style={{
              width: i === 0 ? 500 : i === 1 ? 400 : 250,
              height: i === 0 ? 500 : i === 1 ? 400 : 250,
              top: i === 0 ? -120 : i === 1 ? '55%' : '25%',
              left: i === 0 ? '40%' : i === 1 ? -100 : '60%',
              background: `radial-gradient(circle, ${color}35, transparent)`,
            }}
            animate={{
              scale: [1, 1.12 + i * 0.05, 1],
              opacity: [0.6, 0.9, 0.6],
              x: i === 2 ? [0, 20, 0] : 0,
            }}
            transition={{ duration: 8 + i * 3, repeat: Infinity, ease: 'easeInOut', delay: i * 2 }} />
        ))}
        {/* Star particles */}
        {[...Array(12)].map((_, i) => (
          <motion.div key={`star-${i}`}
            className="absolute rounded-full bg-white"
            style={{
              width: Math.random() * 2 + 1,
              height: Math.random() * 2 + 1,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              opacity: 0,
            }}
            animate={{ opacity: [0, 0.6, 0] }}
            transition={{ duration: 3 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 5 }} />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-md mx-auto min-h-screen flex flex-col">
        {/* Scrollable Page Content */}
        <div className="flex-1 overflow-y-auto px-4 pt-6 pb-28">
          <AnimatePresence mode="wait">
            <motion.div key={activePage}
              initial={{ opacity: 0, x: pageDirection * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -pageDirection * 40 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}>
              {activePage === 'dashboard' && (
                <DashboardPage transactions={transactions} onDelete={handleDelete}
                  onOpenAdd={() => setShowAdd(true)} onOpenDigest={() => setShowDigest(true)} />
              )}
              {activePage === 'transactions' && (
                <TransactionsPage transactions={transactions} onDelete={handleDelete}
                  onOpenAdd={() => setShowAdd(true)} />
              )}
              {activePage === 'analytics' && (
                <AnalyticsPage transactions={transactions} />
              )}
              {activePage === 'budget' && (
                <BudgetPage transactions={transactions} budgets={budgets}
                  onSetBudget={handleSetBudget} onDeleteBudget={handleDeleteBudget} />
              )}
              {activePage === 'goals' && (
                <GoalsPage />
              )}
              {activePage === 'settings' && (
                <SettingsPage transactions={transactions} onClearAll={handleClearAll}
                  currency={settings.currency} onCurrencyChange={c => setSettings(s => ({ ...s, currency: c }))}
                  userName={settings.userName} onUserNameChange={n => setSettings(s => ({ ...s, userName: n }))} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md px-3 pb-4 z-40">
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, type: 'spring', damping: 25 }}
            className="glass-dark rounded-3xl px-2 py-2.5 flex items-center"
            style={{ border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(5,5,15,0.85)', backdropFilter: 'blur(30px)' }}>

            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.page;
              return (
                <motion.button
                  key={item.page}
                  onClick={() => navigateTo(item.page)}
                  whileTap={{ scale: 0.85 }}
                  className="flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-2xl transition-all relative"
                  style={{ color: isActive ? 'white' : 'rgba(255,255,255,0.35)' }}>
                  {isActive && (
                    <motion.div layoutId="nav-indicator"
                      className="absolute inset-0 rounded-2xl"
                      style={{ background: 'rgba(255,255,255,0.1)' }}
                      transition={{ type: 'spring', damping: 30, stiffness: 300 }} />
                  )}
                  <motion.span
                    className="text-xl relative z-10"
                    animate={isActive ? { scale: [1, 1.2, 1] } : { scale: 1 }}
                    transition={{ duration: 0.3 }}>
                    {item.emoji}
                  </motion.span>
                  <span className="text-xs font-semibold relative z-10" style={{ fontSize: '0.6rem' }}>
                    {item.label}
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        </div>

        {/* FAB */}
        <div className="fixed bottom-24 right-4 z-50">
          <motion.button
            whileTap={{ scale: 0.88 }}
            whileHover={{ scale: 1.06 }}
            onClick={() => setShowAdd(true)}
            className="relative w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-2xl"
            style={{
              background: 'linear-gradient(135deg,#6366f1 0%,#a855f7 50%,#ec4899 100%)',
              boxShadow: '0 8px 32px rgba(99,102,241,0.6)',
            }}
            animate={{
              boxShadow: [
                '0 8px 32px rgba(99,102,241,0.6)',
                '0 8px 40px rgba(168,85,247,0.8)',
                '0 8px 32px rgba(99,102,241,0.6)',
              ],
            }}
            transition={{ duration: 3, repeat: Infinity }}>
            <span className="relative z-10">+</span>
            {/* Ripple */}
            <motion.div className="absolute inset-0 rounded-full border-2"
              style={{ borderColor: 'rgba(99,102,241,0.5)' }}
              animate={{ scale: [1, 1.6], opacity: [0.7, 0] }}
              transition={{ duration: 2, repeat: Infinity }} />
          </motion.button>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showAdd && <AddTransactionModal onAdd={handleAdd} onClose={() => setShowAdd(false)} />}
        {showDigest && <DailyDigestModal transactions={transactions} onClose={() => setShowDigest(false)} />}
      </AnimatePresence>
    </div>
  );
}
