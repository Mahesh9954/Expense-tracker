import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Transaction } from '../types';
import { getDailyStats, getYesterdayDateStr, getTodayDateStr, formatCurrency, getCategoryLabel, getCategoryEmoji } from '../utils/finance';

interface Props {
  transactions: Transaction[];
  onClose: () => void;
}

const DailyDigestModal: React.FC<Props> = ({ transactions, onClose }) => {
  const today = getTodayDateStr();
  const yesterday = getYesterdayDateStr();
  const todayStats = getDailyStats(transactions, today);
  const yesterdayStats = getDailyStats(transactions, yesterday);

  const todayTxns = transactions.filter(t => t.date.startsWith(today));

  const topCat = todayTxns
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);
  const topCategory = Object.entries(topCat).sort((a, b) => b[1] - a[1])[0];

  const diff = yesterdayStats.expense > 0
    ? Math.round(((todayStats.expense - yesterdayStats.expense) / yesterdayStats.expense) * 100)
    : 0;

  const isGoodDay = todayStats.income >= todayStats.expense;

  return (
    <AnimatePresence>
      <motion.div className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop px-4"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}>
        <motion.div className="w-full max-w-md rounded-3xl p-6 overflow-hidden relative"
          style={{ background: 'linear-gradient(135deg,rgba(10,10,30,0.98),rgba(15,10,25,0.98))', border: '1px solid rgba(255,255,255,0.12)' }}
          initial={{ scale: 0.85, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.85, opacity: 0 }}
          transition={{ type: 'spring', damping: 25 }}
          onClick={e => e.stopPropagation()}>

          {/* Glow */}
          <div className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl"
            style={{ background: isGoodDay ? 'linear-gradient(90deg,#22c55e,#06b6d4)' : 'linear-gradient(90deg,#ef4444,#f97316)' }} />

          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-white font-extrabold text-xl">📊 Daily Digest</h2>
              <p className="text-white/40 text-xs">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            </div>
            <button onClick={onClose} className="text-white/30 hover:text-white/70 text-2xl">×</button>
          </div>

          {/* Mood */}
          <motion.div className="text-center mb-5"
            animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }}>
            <div className="text-6xl emoji-3d mb-2">{isGoodDay ? '🎉' : '💪'}</div>
            <p className="text-white font-bold text-base">
              {isGoodDay
                ? "You're crushing it today!"
                : "Keep pushing, tomorrow is a new day!"}
            </p>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="glass rounded-2xl p-4 text-center" style={{ border: '1px solid rgba(34,197,94,0.2)' }}>
              <p className="text-white/50 text-xs mb-1">💰 Earned Today</p>
              <p className="text-green-400 font-extrabold text-xl">{formatCurrency(todayStats.income)}</p>
            </div>
            <div className="glass rounded-2xl p-4 text-center" style={{ border: '1px solid rgba(239,68,68,0.2)' }}>
              <p className="text-white/50 text-xs mb-1">💸 Spent Today</p>
              <p className="text-red-400 font-extrabold text-xl">{formatCurrency(todayStats.expense)}</p>
            </div>
          </div>

          {/* Net */}
          <div className="glass rounded-2xl p-4 mb-4 text-center" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
            <p className="text-white/40 text-xs mb-1">Net Balance Today</p>
            <p className="font-extrabold text-2xl" style={{ color: todayStats.income - todayStats.expense >= 0 ? '#22c55e' : '#ef4444' }}>
              {formatCurrency(todayStats.income - todayStats.expense)}
            </p>
          </div>

          {/* Summary text */}
          <div className="glass rounded-2xl p-4 mb-4 space-y-2" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
            {todayTxns.length > 0 ? (
              <>
                <p className="text-white/70 text-sm leading-relaxed">
                  Today you made <span className="text-green-400 font-bold">{todayTxns.filter(t => t.type === 'income').length} income</span> and <span className="text-red-400 font-bold">{todayTxns.filter(t => t.type === 'expense').length} expense</span> transactions.
                </p>
                {topCategory && (
                  <p className="text-white/70 text-sm">
                    Most spent on <span className="font-bold text-white">{getCategoryEmoji(topCategory[0] as any)} {getCategoryLabel(topCategory[0] as any)}</span> ({formatCurrency(topCategory[1])}).
                  </p>
                )}
                {diff !== 0 && yesterdayStats.expense > 0 && (
                  <p className="text-sm" style={{ color: diff > 0 ? '#f87171' : '#4ade80' }}>
                    {diff > 0 ? `🔴 Spent ${diff}% more than yesterday.` : `🟢 Spent ${Math.abs(diff)}% less than yesterday! 🎉`}
                  </p>
                )}
              </>
            ) : (
              <p className="text-white/50 text-sm text-center">No transactions recorded yet today. Start tracking!</p>
            )}
          </div>

          <motion.button whileTap={{ scale: 0.97 }} onClick={onClose}
            className="w-full py-3.5 rounded-2xl font-bold text-white text-sm"
            style={{ background: isGoodDay ? 'linear-gradient(135deg,#22c55e,#06b6d4)' : 'linear-gradient(135deg,#6366f1,#a855f7)' }}>
            {isGoodDay ? "✨ Keep it up!" : "💪 Let's go!"}
          </motion.button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default DailyDigestModal;
