import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Transaction, Category, TransactionType } from '../types';
import { getCategoryEmoji, getCategoryLabel, getCategoryColor, formatCurrency, formatDate, getTodayDateStr, getYesterdayDateStr } from '../utils/finance';
import TransactionItem from '../components/TransactionItem';

interface Props {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onOpenAdd: () => void;
}

const TransactionsPage: React.FC<Props> = ({ transactions, onDelete, onOpenAdd }) => {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | TransactionType>('all');
  const [filterCat, setFilterCat] = useState<'all' | Category>('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const today = getTodayDateStr();
  const yesterday = getYesterdayDateStr();

  const filtered = useMemo(() => {
    let list = [...transactions];
    if (filterType !== 'all') list = list.filter(t => t.type === filterType);
    if (filterCat !== 'all') list = list.filter(t => t.category === filterCat);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t => t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      if (sortBy === 'date') return new Date(b.date).getTime() - new Date(a.date).getTime();
      return b.amount - a.amount;
    });
    return list;
  }, [transactions, filterType, filterCat, search, sortBy]);

  const grouped = useMemo(() => {
    const g: Record<string, Transaction[]> = {};
    filtered.forEach(t => {
      const dk = t.date.split('T')[0];
      if (!g[dk]) g[dk] = [];
      g[dk].push(t);
    });
    return g;
  }, [filtered]);

  const totalFiltered = filtered.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);
  const usedCats = [...new Set(transactions.map(t => t.category))];

  return (
    <div className="space-y-4">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-white font-extrabold text-xl">🧾 Transactions</h1>
          <p className="text-white/40 text-xs mt-0.5">{filtered.length} records · Net: <span className={totalFiltered >= 0 ? 'text-green-400' : 'text-red-400'}>{formatCurrency(Math.abs(totalFiltered))}</span></p>
        </div>
        <motion.button whileTap={{ scale: 0.9 }} onClick={onOpenAdd}
          className="px-3 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5"
          style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)', boxShadow: '0 4px 16px rgba(99,102,241,0.4)' }}>
          <span className="text-base">+</span><span>Add</span>
        </motion.button>
      </motion.div>

      {/* Search */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30">🔍</span>
        <input type="text" placeholder="Search transactions..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full glass rounded-2xl py-3 pl-10 pr-4 text-white placeholder-white/20 outline-none bg-transparent text-sm"
          style={{ border: '1px solid rgba(255,255,255,0.1)' }} />
      </motion.div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="space-y-2">
        {/* Type Filter */}
        <div className="flex gap-2">
          {([['all', '🌐 All'], ['income', '💰 Income'], ['expense', '💸 Expense']] as const).map(([val, label]) => (
            <motion.button key={val} whileTap={{ scale: 0.93 }} onClick={() => setFilterType(val)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                filterType === val
                  ? val === 'income' ? 'bg-green-500/20 border-green-500/40 text-green-400'
                  : val === 'expense' ? 'bg-red-500/20 border-red-500/40 text-red-400'
                  : 'bg-white/15 border-white/20 text-white'
                  : 'border-transparent text-white/40 hover:text-white/60'}`}>
              {label}
            </motion.button>
          ))}
          <div className="flex-1" />
          <motion.button whileTap={{ scale: 0.93 }} onClick={() => setSortBy(s => s === 'date' ? 'amount' : 'date')}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold glass text-white/50 border border-transparent">
            {sortBy === 'date' ? '📅 Date' : '💲 Amount'}
          </motion.button>
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => setFilterCat('all')}
            className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${filterCat === 'all' ? 'bg-white/15 text-white' : 'text-white/40'}`}>
            All Cats
          </motion.button>
          {usedCats.map(cat => (
            <motion.button key={cat} whileTap={{ scale: 0.9 }} onClick={() => setFilterCat(filterCat === cat ? 'all' : cat)}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
              style={{
                background: filterCat === cat ? `${getCategoryColor(cat)}30` : 'rgba(255,255,255,0.05)',
                border: `1px solid ${filterCat === cat ? getCategoryColor(cat) + '60' : 'transparent'}`,
                color: filterCat === cat ? getCategoryColor(cat) : 'rgba(255,255,255,0.4)',
              }}>
              <span>{getCategoryEmoji(cat)}</span>
              <span>{getCategoryLabel(cat).split(' ')[0]}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Transaction List */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="space-y-2.5">
        <AnimatePresence>
          {Object.keys(grouped).length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="glass rounded-2xl py-14 text-center" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="text-5xl mb-3 emoji-3d">🔍</div>
              <p className="text-white/50 font-medium">No transactions found</p>
              <p className="text-white/30 text-sm mt-1">Try adjusting your filters</p>
            </motion.div>
          ) : (
            Object.entries(grouped).map(([dk, txns]) => (
              <div key={dk}>
                <div className="flex items-center gap-2 mb-2 mt-3 first:mt-0">
                  <div className="h-px flex-1 bg-white/10" />
                  <div className="flex items-center gap-2">
                    <span className="text-white/40 text-xs">
                      {dk === today ? '📅 Today' : dk === yesterday ? '🕐 Yesterday' : `📆 ${formatDate(dk + 'T00:00:00')}`}
                    </span>
                    <span className="text-white/20 text-xs">
                      {txns.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0) >= 0 ? '+' : ''}
                      {formatCurrency(txns.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0))}
                    </span>
                  </div>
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
      </motion.div>
    </div>
  );
};

export default TransactionsPage;
