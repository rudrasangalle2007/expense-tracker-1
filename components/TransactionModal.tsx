
import React, { useState, useCallback } from 'react';
import { Transaction, Category, PaymentMethod } from '../types';
import { suggestCategoryForTransaction } from '../services/geminiService';
import { XIcon, SparklesIcon } from './Icons';

interface TransactionModalProps {
  onClose: () => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  categories: Category[];
  paymentMethods: PaymentMethod[];
}

const TransactionModal: React.FC<TransactionModalProps> = ({
  onClose,
  onAddTransaction,
  categories,
  paymentMethods,
}) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [paymentMethodId, setPaymentMethodId] = useState(paymentMethods[0]?.id || '');
  const [merchant, setMerchant] = useState('');
  const [notes, setNotes] = useState('');
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [error, setError] = useState('');

  const handleSuggestion = useCallback(async () => {
    if (!merchant && !notes) return;
    setIsSuggesting(true);
    try {
      const description = `${merchant} ${notes}`.trim();
      const suggestedId = await suggestCategoryForTransaction(description, categories);
      if (suggestedId) {
        setCategoryId(suggestedId);
      }
    } catch (err) {
      console.error('Category suggestion failed:', err);
    } finally {
      setIsSuggesting(false);
    }
  }, [merchant, notes, categories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }
    if (!categoryId) {
        setError('Please select a category.');
        return;
    }
    setError('');
    
    onAddTransaction({
      date,
      amount: parsedAmount,
      currency: 'INR',
      categoryId,
      paymentMethodId,
      merchant,
      notes,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-center items-center p-4 animate-fade-in">
      <div className="bg-slate-50 rounded-xl shadow-2xl w-full max-w-md max-h-full overflow-y-auto transform transition-all">
        <div className="p-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                <h2 className="text-xl font-bold text-slate-800">Add Transaction</h2>
                <button onClick={onClose} className="text-slate-400 hover:text-slate-600 rounded-full p-1 focus:outline-none focus:ring-2 focus:ring-slate-400">
                    <XIcon className="w-6 h-6" />
                </button>
            </div>
            
            {error && <p className="text-red-500 text-sm my-3 bg-red-50 p-3 rounded-lg">{error}</p>}
            
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                <div>
                    <label htmlFor="amount" className="block text-sm font-medium text-slate-700">Amount</label>
                    <input type="number" id="amount" value={amount} onChange={e => setAmount(e.target.value)}
                        className="mt-1 block w-full bg-white border border-slate-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                        required placeholder="0.00" />
                </div>
                <div>
                    <label htmlFor="date" className="block text-sm font-medium text-slate-700">Date</label>
                    <input type="date" id="date" value={date} onChange={e => setDate(e.target.value)}
                        className="mt-1 block w-full bg-white border border-slate-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                        required />
                </div>
                <div>
                    <label htmlFor="merchant" className="block text-sm font-medium text-slate-700">Merchant (Optional)</label>
                    <input type="text" id="merchant" value={merchant} onChange={e => setMerchant(e.target.value)} onBlur={handleSuggestion}
                        className="mt-1 block w-full bg-white border border-slate-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500" />
                </div>
                <div>
                    <label htmlFor="notes" className="block text-sm font-medium text-slate-700">Notes (Optional)</label>
                    <textarea id="notes" value={notes} onChange={e => setNotes(e.target.value)} onBlur={handleSuggestion}
                        className="mt-1 block w-full bg-white border border-slate-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500" rows={2}/>
                </div>
                <div className="relative">
                    <label htmlFor="category" className="block text-sm font-medium text-slate-700">Category</label>
                    <select id="category" value={categoryId} onChange={e => setCategoryId(e.target.value)}
                        className="mt-1 block w-full bg-white border border-slate-300 rounded-md shadow-sm py-2 px-3 appearance-none focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 pr-10">
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <button type="button" onClick={handleSuggestion} disabled={isSuggesting} title="Suggest Category with AI" className="absolute right-3 top-8 text-teal-500 hover:text-teal-700 disabled:text-slate-400 disabled:cursor-wait transition-colors">
                        {isSuggesting ? 
                            <SparklesIcon className="w-5 h-5 animate-pulse" /> : 
                            <SparklesIcon className="w-5 h-5" />
                        }
                    </button>
                </div>
                <div>
                    <label htmlFor="paymentMethod" className="block text-sm font-medium text-slate-700">Payment Method</label>
                    <select id="paymentMethod" value={paymentMethodId} onChange={e => setPaymentMethodId(e.target.value)}
                        className="mt-1 block w-full bg-white border border-slate-300 rounded-md shadow-sm py-2 px-3 appearance-none focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500">
                        {paymentMethods.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200">
                    <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500">Cancel</button>
                    <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500">Add Transaction</button>
                </div>
            </form>
        </div>
      </div>
    </div>
  );
};

export default TransactionModal;
