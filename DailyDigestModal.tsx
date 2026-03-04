import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Transaction } from '../types';
import { getTotalStats, getDailyStats, getTodayDateStr, getYesterdayDateStr, formatCurrency } from '../utils/finance';

interface Props {
  transactions: Transaction[];
}

const BalanceCard: React.FC<Props> = ({ transactions }) => {
  const [flipped, setFlipped] = useState(false);

  const { income, expense, balance } = getTotalStats(transactions);
  const today = getTodayDateStr();
  const yesterday = getYesterdayDateStr();
  const todayStats = getDailyStats(transactions, today);
  const yesterdayStats = getDailyStats(transactions, yesterday);

  const isUnderBudget = todayStats.expense <= (yesterdayStats.expense || todayStats.expense + 1);
  const spentMorePct =
    yesterdayStats.expense > 0
      ? Math.round(((todayStats.expense - yesterdayStats.expense) / yesterdayStats.expense) * 100)
      : 0;

  return (
    <div className="flip-card w-full cursor-pointer" style={{ height: 220 }} onClick={() => setFlipped((f) => !f)}>
      <div className={`flip-card-inner ${flipped ? 'flipped' : ''}`}>
        {/* FRONT — Total Balance */}
        <div
          className={`flip-card-front glass ${balance >= 0 ? 'glow-green' : 'glow-red'}`}
          style={{
            background: balance >= 0
              ? 'linear-gradient(135deg, rgba(16,185,129,0.25) 0%, rgba(6,182,212,0.2) 100%)'
              : 'linear-gradient(135deg, rgba(239,68,68,0.25) 0%, rgba(245,158,11,0.2) 100%)',
          }}
        >
          <div className="flex flex-col h-full p-7 justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <motion.div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: isUnderBudget ? '#4ade80' : '#f87171' }}
                  animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <span className="text-white/60 text-sm font-medium uppercase tracking-widest">
                  Total Balance
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-white/40 text-xs">
                <span>Tap to flip</span>
                <span>↩</span>
              </div>
            </div>

            <div>
              <div className="shimmer-text balance-amount font-extrabold" style={{ fontSize: '2.8rem', lineHeight: 1.1 }}>
                {formatCurrency(balance)}
              </div>
              <p className="text-white/50 text-sm mt-1">
                {isUnderBudget ? '✅ Under budget today' : '⚠️ Spending fast today'}
              </p>
            </div>

            <div className="flex gap-6">
              <div className="flex items-center gap-2">
                <span className="text-2xl emoji-3d">💰</span>
                <div>
                  <p className="text-white/40 text-xs">Total Income</p>
                  <p className="text-green-400 font-semibold text-sm">{formatCurrency(income)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl emoji-3d">💸</span>
                <div>
                  <p className="text-white/40 text-xs">Total Expenses</p>
                  <p className="text-red-400 font-semibold text-sm">{formatCurrency(expense)}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, white, transparent)' }} />
          <div className="absolute -bottom-12 -left-8 w-48 h-48 rounded-full opacity-5"
            style={{ background: 'radial-gradient(circle, white, transparent)' }} />
        </div>

        {/* BACK — Today's Summary */}
        <div
          className="flip-card-back glass"
          style={{
            background: 'linear-gradient(135deg, rgba(99,102,241,0.3) 0%, rgba(168,85,247,0.2) 100%)',
          }}
        >
          <div className="flex flex-col h-full p-7 justify-between">
            <div className="flex items-center justify-between">
              <span className="text-white/60 text-sm font-medium uppercase tracking-widest">
                📅 Today's Summary
              </span>
              <span className="text-white/40 text-xs">Tap to flip ↩</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="glass rounded-xl p-4 text-center">
                <div className="text-3xl emoji-3d mb-1">💰</div>
                <p className="text-white/50 text-xs mb-1">Earned Today</p>
                <p className="text-green-400 font-bold text-lg">{formatCurrency(todayStats.income)}</p>
              </div>
              <div className="glass rounded-xl p-4 text-center">
                <div className="text-3xl emoji-3d mb-1">🛒</div>
                <p className="text-white/50 text-xs mb-1">Spent Today</p>
                <p className="text-red-400 font-bold text-lg">{formatCurrency(todayStats.expense)}</p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-white/60 text-sm">
                {spentMorePct > 0
                  ? `🔴 ${spentMorePct}% more than yesterday`
                  : spentMorePct < 0
                  ? `🟢 ${Math.abs(spentMorePct)}% less than yesterday`
                  : '📊 Same as yesterday'}
              </div>
              <div className="text-white font-semibold text-sm">
                Net: <span className={todayStats.income - todayStats.expense >= 0 ? 'text-green-400' : 'text-red-400'}>
                  {formatCurrency(todayStats.income - todayStats.expense)}
                </span>
              </div>
            </div>
          </div>

          <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, white, transparent)' }} />
        </div>
      </div>
    </div>
  );
};

export default BalanceCard;
