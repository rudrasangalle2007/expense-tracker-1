import React, { useState, useMemo, useEffect } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Transaction, Category, PaymentMethod } from './types';
import { DEFAULT_CATEGORIES, DEFAULT_PAYMENT_METHODS } from './constants';
import Dashboard from './components/Dashboard';
import TransactionModal from './components/TransactionModal';
import CsvImportModal from './components/CsvImportModal';
import { PlusIcon, LogoIcon, UploadIcon } from './components/Icons';

const App: React.FC = () => {
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', []);
  const [categories, setCategories] = useLocalStorage<Category[]>('categories', DEFAULT_CATEGORIES);
  const [monthlyIncome, setMonthlyIncome] = useLocalStorage<number>('monthlyIncome', 0);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [incomeInput, setIncomeInput] = useState(monthlyIncome.toString());

  useEffect(() => {
    setIncomeInput(monthlyIncome.toString());
  }, [monthlyIncome]);


  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: new Date().toISOString() + Math.random().toString(),
    };
    setTransactions(prev => [...prev, newTransaction]);
  };

  const addBulkTransactions = (newTransactions: Omit<Transaction, 'id'>[]) => {
    const transactionsWithIds = newTransactions.map(t => ({
      ...t,
      id: new Date().toISOString() + Math.random().toString() + t.merchant,
    }));
    setTransactions(prev => [...prev, ...transactionsWithIds]);
  };
  
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate.getFullYear() === currentDate.getFullYear() &&
             transactionDate.getMonth() === currentDate.getMonth();
    });
  }, [transactions, currentDate]);

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };
  
  const handleIncomeSave = () => {
    const newIncome = parseFloat(incomeInput) || 0;
    setMonthlyIncome(newIncome);
  };

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <header className="bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <LogoIcon className="h-8 w-8 text-white" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">ExpensePilot</h1>
              <p className="text-sm text-cyan-100 hidden sm:block">Your personal expense tracker.</p>
            </div>
          </div>
          <button 
            onClick={() => setIsCsvModalOpen(true)}
            className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 transition-colors px-3 py-2 rounded-md text-sm font-medium"
            aria-label="Import transactions from CSV"
            >
             <UploadIcon className="h-5 w-5"/>
             <span className="hidden sm:inline">Import CSV</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <div className="flex items-center space-x-2">
            <button onClick={goToPreviousMonth} className="px-4 py-2 rounded-md bg-white border border-slate-300 hover:bg-slate-100 transition-colors text-sm font-medium">&lt; Prev</button>
            <h2 className="text-2xl font-semibold text-slate-700 min-w-[12rem] text-center">{monthName}</h2>
            <button onClick={goToNextMonth} className="px-4 py-2 rounded-md bg-white border border-slate-300 hover:bg-slate-100 transition-colors text-sm font-medium">Next &gt;</button>
          </div>
          
          <div className="relative">
            <label htmlFor="income" className="absolute -top-2 left-2 text-xs text-slate-500 bg-slate-50 px-1 z-10">Monthly Pocket Money</label>
            <div className="flex items-center relative">
              <span className="text-slate-500 pl-3 absolute left-0 top-1/2 -translate-y-1/2">₹</span>
              <input 
                id="income" 
                type="number" 
                value={incomeInput}
                onChange={(e) => setIncomeInput(e.target.value)}
                onBlur={handleIncomeSave}
                onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }}
                className="pl-7 pr-3 py-2 w-40 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                placeholder="0.00"
              />
            </div>
          </div>
        </div>

        <Dashboard 
          transactions={filteredTransactions} 
          categories={categories}
          monthlyIncome={monthlyIncome}
        />
        
        {isModalOpen && (
          <TransactionModal
            onClose={() => setIsModalOpen(false)}
            onAddTransaction={addTransaction}
            categories={categories}
            paymentMethods={DEFAULT_PAYMENT_METHODS}
          />
        )}

        {isCsvModalOpen && (
          <CsvImportModal 
            onClose={() => setIsCsvModalOpen(false)}
            onImport={addBulkTransactions}
            categories={categories}
          />
        )}
      </main>
      
      <button
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-teal-500 to-cyan-500 text-white p-4 rounded-full shadow-lg hover:from-teal-600 hover:to-cyan-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 transition-all transform hover:scale-110"
        aria-label="Add new transaction"
      >
        <PlusIcon className="h-6 w-6" />
      </button>
    </div>
  );
};

export default App;