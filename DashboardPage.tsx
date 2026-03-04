import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Transaction, TransactionType, Category } from '../types';
import { getCategoryEmoji, getCategoryLabel, guessCategory, INCOME_CATEGORIES, EXPENSE_CATEGORIES, getTodayDateStr } from '../utils/finance';

interface Props {
  onAdd: (t: Transaction) => void;
  onClose: () => void;
  defaultType?: TransactionType;
}

const AddTransactionModal: React.FC<Props> = ({ onAdd, onClose, defaultType = 'expense' }) => {
  const [type, setType] = useState<TransactionType>(defaultType);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('food');
  const [description, setDescription] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(getTodayDateStr());
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const recognitionRef = useRef<any>(null);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const startListening = () => {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognition) { setError('Voice not supported in this browser'); return; }
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setDescription(text);
      const guessed = guessCategory(text);
      if (categories.includes(guessed)) setCategory(guessed);
    };
    recognition.onerror = () => setListening(false);
    recognition.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const handleSubmit = () => {
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    if (!description.trim()) { setError('Please add a description'); return; }
    const txn: Transaction = {
      id: crypto.randomUUID(),
      type,
      amount: parseFloat(parseFloat(amount).toFixed(2)),
      category,
      description: description.trim(),
      note: note.trim() || undefined,
      date: new Date(date + 'T' + new Date().toTimeString().slice(0, 8)).toISOString(),
    };
    onAdd(txn);
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-end justify-center modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="w-full max-w-md glass-dark rounded-t-3xl p-6 pb-8"
          style={{ background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.12)' }}
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Handle */}
          <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5" />

          <div className="flex items-center justify-between mb-5">
            <h2 className="text-white font-bold text-xl">➕ Add Transaction</h2>
            <button onClick={onClose} className="text-white/40 hover:text-white/80 text-2xl leading-none">×</button>
          </div>

          {/* Type Toggle */}
          <div className="flex gap-2 mb-5 p-1 rounded-2xl" style={{ background: 'rgba(255,255,255,0.05)' }}>
            {(['expense', 'income'] as TransactionType[]).map((t) => (
              <motion.button
                key={t}
                whileTap={{ scale: 0.96 }}
                onClick={() => { setType(t); setCategory(t === 'income' ? 'salary' : 'food'); }}
                className={`flex-1 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                  type === t
                    ? t === 'income'
                      ? 'bg-green-500/30 text-green-300 border border-green-500/40'
                      : 'bg-red-500/30 text-red-300 border border-red-500/40'
                    : 'text-white/40'
                }`}
              >
                {t === 'income' ? '💰 Income' : '💸 Expense'}
              </motion.button>
            ))}
          </div>

          {/* Amount */}
          <div className="relative mb-4">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-xl font-bold">$</span>
            <input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => { setAmount(e.target.value); setError(''); }}
              className="w-full glass rounded-2xl py-4 pl-10 pr-4 text-white text-2xl font-bold placeholder-white/20 outline-none focus:border-white/30 bg-transparent"
              style={{ border: '1px solid rgba(255,255,255,0.1)' }}
            />
          </div>

          {/* Description + Voice */}
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              placeholder="Description..."
              value={description}
              onChange={(e) => { setDescription(e.target.value); setError(''); }}
              className="flex-1 glass rounded-2xl py-3 px-4 text-white placeholder-white/20 outline-none bg-transparent"
              style={{ border: '1px solid rgba(255,255,255,0.1)' }}
            />
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={listening ? stopListening : startListening}
              className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl transition-all ${listening ? 'mic-active bg-red-500/30' : 'glass'}`}
              style={{ border: '1px solid rgba(255,255,255,0.1)' }}
            >
              {listening ? '⏹' : '🎤'}
            </motion.button>
          </div>

          {/* Note */}
          <input
            type="text"
            placeholder="Note (optional)..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full glass rounded-2xl py-3 px-4 text-white placeholder-white/20 outline-none bg-transparent mb-4"
            style={{ border: '1px solid rgba(255,255,255,0.1)' }}
          />

          {/* Date */}
          <div className="flex items-center gap-2 mb-4">
            <span className="text-white/40 text-sm">📅 Date:</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="flex-1 glass rounded-xl py-2 px-3 text-white outline-none bg-transparent text-sm"
              style={{ border: '1px solid rgba(255,255,255,0.1)', colorScheme: 'dark' }}
            />
          </div>

          {/* Category Grid */}
          <div className="mb-5">
            <p className="text-white/40 text-xs font-medium uppercase tracking-wider mb-2">Category</p>
            <div className="grid grid-cols-4 gap-2">
              {categories.map((cat) => (
                <motion.button
                  key={cat}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setCategory(cat)}
                  className={`flex flex-col items-center py-2.5 px-1 rounded-xl transition-all ${
                    category === cat ? 'bg-white/15 border border-white/30' : 'glass'
                  }`}
                  style={{ border: category === cat ? '1px solid rgba(255,255,255,0.3)' : '1px solid rgba(255,255,255,0.07)' }}
                >
                  <span className="text-xl emoji-3d">{getCategoryEmoji(cat)}</span>
                  <span className="text-white/50 text-xs mt-1 leading-tight text-center">{getCategoryLabel(cat).split(' ')[0]}</span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-red-400 text-sm mb-3 text-center"
              >
                ⚠️ {error}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Submit */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.01 }}
            onClick={handleSubmit}
            className="w-full py-4 rounded-2xl font-bold text-white text-base transition-all"
            style={{
              background: type === 'income'
                ? 'linear-gradient(135deg, #22c55e, #10b981)'
                : 'linear-gradient(135deg, #6366f1, #a855f7)',
              boxShadow: type === 'income' ? '0 8px 24px rgba(34,197,94,0.4)' : '0 8px 24px rgba(99,102,241,0.4)',
            }}
          >
            {type === 'income' ? '💰 Add Income' : '💸 Add Expense'}
          </motion.button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AddTransactionModal;
