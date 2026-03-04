import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Transaction } from '../types';
import { getCategoryEmoji, getCategoryLabel, getCategoryColor, formatCurrency, formatTime } from '../utils/finance';

interface Props {
  transaction: Transaction;
  onDelete: (id: string) => void;
  index?: number;
}

const TransactionItem: React.FC<Props> = ({ transaction: t, onDelete, index = 0 }) => {
  const [showDelete, setShowDelete] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, scale: 0.95 }}
      transition={{ delay: index * 0.04 }}
      className="glass rounded-2xl p-3.5 flex items-center gap-3 cursor-pointer group"
      style={{ border: '1px solid rgba(255,255,255,0.07)' }}
      onMouseEnter={() => setShowDelete(true)}
      onMouseLeave={() => setShowDelete(false)}
      onTouchStart={() => setShowDelete(true)}
    >
      {/* Icon */}
      <motion.div
        whileHover={{ scale: 1.15, rotate: -5 }}
        className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
        style={{ background: `${getCategoryColor(t.category)}22`, border: `1px solid ${getCategoryColor(t.category)}44` }}
      >
        <span className="emoji-3d">{getCategoryEmoji(t.category)}</span>
      </motion.div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-white font-semibold text-sm truncate">{t.description}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs rounded-md px-1.5 py-0.5" style={{ background: `${getCategoryColor(t.category)}22`, color: getCategoryColor(t.category) }}>
            {getCategoryLabel(t.category)}
          </span>
          <span className="text-white/30 text-xs">{formatTime(t.date)}</span>
        </div>
        {t.note && <p className="text-white/30 text-xs mt-0.5 truncate italic">{t.note}</p>}
      </div>

      {/* Amount + Delete */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="text-right">
          <p className={`font-bold text-base ${t.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
            {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
          </p>
        </div>
        <AnimatePresence>
          {showDelete && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              whileTap={{ scale: 0.85 }}
              onClick={() => onDelete(t.id)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-red-400/60 hover:text-red-400 hover:bg-red-400/10 transition-all"
            >
              🗑
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default TransactionItem;
