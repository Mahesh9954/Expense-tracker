import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Transaction } from '../types';
import { getTotalStats, getDailyStats, getTodayDateStr, getYesterdayDateStr, formatCurrency, formatDate, getCategoryEmoji, getCategoryColor, getCategoryLabel } from '../utils/finance';
import BalanceCard from '../components/BalanceCard';
import TransactionItem from '../components/TransactionItem';

interface Props {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onOpenAdd: () => void;
  onOpenDigest: () => void;
}

const DashboardPage: React.FC<Props> = ({ transactions, onDelete, onOpenDigest }) => {
  const [activeTab, setActiveTab] = useState<'today' | 'all'>('today');

  const today = getTodayDateStr();
  const yesterday = getYesterdayDateStr();
  const todayStats = getDailyStats(transactions, today);
  const yesterdayStats = getDailyStats(transactions, yesterday);
  const { income, expense } = getTotalStats(transactions);
  const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;
  const isUnderBudget = todayStats.expense <= (yesterdayStats.expense || todayStats.expense + 1);

  const recentTxns = useMemo(() => {
    const list = activeTab === 'today'
      ? transactions.filter((t) => t.date.startsWith(today))
      : [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 15);
    return list;
  }, [transactions, activeTab, today]);

  const groupedByDate = useMemo(() => {
    if (activeTab === 'today') return null;
    const groups: Record<string, Transaction[]> = {};
    recentTxns.forEach((t) => {
      const dk = t.date.split('T')[0];
      if (!groups[dk]) groups[dk] = [];
      groups[dk].push(t);
    });
    return groups;
  }, [recentTxns, activeTab]);

  const topCategories = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.filter(t => t.type === 'expense').forEach((t) => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [transactions]);

  const totalExpense = topCategories.reduce((s, [, v]) => s + v, 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div>
          <h1 className="text-white font-extrabold text-2xl">💳 Floating Wallet</h1>
          <p className="text-white/40 text-xs mt-0.5">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <motion.button whileTap={{ scale: 0.9 }} onClick={onOpenDigest}
          className="glass px-3 py-2 rounded-xl text-xs font-semibold text-white/70 hover:text-white flex items-center gap-1.5"
          style={{ border: '1px solid rgba(255,255,255,0.12)' }}>
          <span>📊</span><span>Digest</span>
        </motion.button>
      </motion.div>

      {/* Balance Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <BalanceCard transactions={transactions} />
      </motion.div>

      {/* Stats Row */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}
        className="grid grid-cols-3 gap-3">
        {[
          { label: "Today's In", value: formatCurrency(todayStats.income), emoji: '💰', color: '#22c55e' },
          { label: "Today's Out", value: formatCurrency(todayStats.expense), emoji: '🛒', color: '#ef4444' },
          { label: 'Savings Rate', value: `${Math.max(0, savingsRate)}%`, emoji: savingsRate >= 20 ? '🚀' : savingsRate >= 0 ? '📊' : '⚠️', color: savingsRate >= 20 ? '#22c55e' : savingsRate >= 0 ? '#f59e0b' : '#ef4444' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.22 + i * 0.05 }}
            className="glass rounded-2xl p-3 text-center" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="text-2xl emoji-3d mb-1">{stat.emoji}</div>
            <p className="font-bold text-sm balance-amount" style={{ color: stat.color }}>{stat.value}</p>
            <p className="text-white/30 text-xs mt-0.5 leading-tight">{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Daily Pulse */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        className="glass rounded-2xl p-4 flex items-center gap-4"
        style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
        <motion.div className="w-12 h-12 rounded-full flex items-center justify-center text-xl flex-shrink-0"
          style={{ background: isUnderBudget ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)' }}
          animate={{ boxShadow: isUnderBudget ? ['0 0 0 0 rgba(34,197,94,0.4)', '0 0 0 12px rgba(34,197,94,0)', '0 0 0 0 rgba(34,197,94,0)'] : ['0 0 0 0 rgba(239,68,68,0.4)', '0 0 0 12px rgba(239,68,68,0)', '0 0 0 0 rgba(239,68,68,0)'] }}
          transition={{ duration: 2, repeat: Infinity }}>
          {isUnderBudget ? '🟢' : '🔴'}
        </motion.div>
        <div>
          <p className="text-white font-semibold text-sm">Daily Pulse</p>
          <p className="text-white/50 text-xs mt-0.5">
            {isUnderBudget
              ? `Spending ${formatCurrency(Math.max(0, yesterdayStats.expense - todayStats.expense))} less than yesterday 🎉`
              : `Spending ${formatCurrency(todayStats.expense - yesterdayStats.expense)} more than yesterday 🔥`}
          </p>
        </div>
      </motion.div>

      {/* Top Spending Categories */}
      {topCategories.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="glass rounded-2xl p-4" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
          <p className="text-white/60 text-xs font-semibold uppercase tracking-wider mb-3">🔥 Top Spending</p>
          <div className="space-y-2.5">
            {topCategories.map(([cat, amt], i) => {
              const pct = totalExpense > 0 ? (amt / totalExpense) * 100 : 0;
              return (
                <div key={cat}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{getCategoryEmoji(cat as any)}</span>
                      <span className="text-white/70 text-xs">{getCategoryLabel(cat as any)}</span>
                    </div>
                    <span className="text-white font-semibold text-xs">{formatCurrency(amt)}</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                    <motion.div className="h-full rounded-full"
                      style={{ background: getCategoryColor(cat as any) }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ delay: 0.4 + i * 0.05, duration: 0.6 }} />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Transactions */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-white font-bold text-base">Recent Activity</h2>
          <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)' }}>
            {(['today', 'all'] as const).map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${activeTab === tab ? 'bg-white/15 text-white' : 'text-white/40 hover:text-white/60'}`}>
                {tab === 'today' ? 'Today' : 'Recent'}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2.5">
          <AnimatePresence>
            {activeTab === 'today' ? (
              recentTxns.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="glass rounded-2xl py-10 text-center" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
                  <div className="text-5xl mb-3 emoji-3d">💫</div>
                  <p className="text-white/50 font-medium">No transactions today</p>
                  <p className="text-white/30 text-sm mt-1">Tap + to add your first one</p>
                </motion.div>
              ) : (
                recentTxns.map((t, i) => (
                  <TransactionItem key={t.id} transaction={t} onDelete={onDelete} index={i} />
                ))
              )
            ) : (
              groupedByDate && Object.entries(groupedByDate).map(([dk, txns]) => (
                <div key={dk}>
                  <div className="flex items-center gap-2 mb-2 mt-3">
                    <div className="h-px flex-1 bg-white/10" />
                    <span className="text-white/30 text-xs">
                      {dk === today ? '📅 Today' : dk === yesterday ? '🕐 Yesterday' : `📆 ${formatDate(dk + 'T00:00:00')}`}
                    </span>
                    <div className="h-px flex-1 bg-white/10" />
                  </div>
                  {txns.map((t, i) => (
                    <div key={t.id} className="mb-2.5">
                      <TransactionItem transaction={t} onDelete={onDelete} index={i} />
                    </div>
                  ))}
                </div>
              ))
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default DashboardPage;
