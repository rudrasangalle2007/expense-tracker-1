import React, { useMemo, useState } from 'react';
import { Transaction, Category } from '../types';
import KpiCard from './KpiCard';
import CategoryPieChart from './CategoryPieChart';
import DailySpendLineChart from './DailySpendLineChart';
import TransactionList from './TransactionList';
import { PALETTE } from '../constants';
import { WalletIcon, TagIcon, CurrencyRupeeIcon, ScaleIcon, CollectionIcon } from './Icons';

interface DashboardProps {
  transactions: Transaction[];
  categories: Category[];
  monthlyIncome: number;
}

const Dashboard: React.FC<DashboardProps> = ({ transactions, categories, monthlyIncome }) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const categoryMap = useMemo(() => {
    return new Map(categories.map(c => [c.id, c]));
  }, [categories]);

  const { totalExpenses, spendByCategory, topCategory, dailySpend } = useMemo(() => {
    const total = transactions.reduce((sum, t) => sum + t.amount, 0);
    
    const byCategory = transactions.reduce((acc, t) => {
      acc[t.categoryId] = (acc[t.categoryId] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

    const topCatId = Object.keys(byCategory).length > 0
      ? Object.keys(byCategory).reduce((a, b) => byCategory[a] > byCategory[b] ? a : b)
      : 'N/A';

    const byDay = transactions.reduce((acc, t) => {
        const day = new Date(t.date).getDate();
        acc[day] = (acc[day] || 0) + t.amount;
        return acc;
    }, {} as Record<number, number>);

    return {
      totalExpenses: total,
      spendByCategory: byCategory,
      topCategory: categoryMap.get(topCatId)?.name || 'N/A',
      dailySpend: byDay,
    };
  }, [transactions, categoryMap]);

  const remainingBalance = monthlyIncome - totalExpenses;

  const pieChartData = useMemo(() => {
    return Object.entries(spendByCategory).map(([id, value]) => ({
      id,
      name: categoryMap.get(id)?.name || 'Unknown',
      value,
      color: categoryMap.get(id)?.color || PALETTE[11],
    }));
  }, [spendByCategory, categoryMap]);
  
  const lineChartData = useMemo(() => {
    const daysInMonth = 31; // Simplification, for a real app use date-fns or similar
    return Array.from({ length: daysInMonth }, (_, i) => {
        const day = i + 1;
        return {
            name: `Day ${day}`,
            amount: dailySpend[day] || 0
        };
    });
  }, [dailySpend]);
  
  const handlePieSliceClick = (payload: any) => {
      setSelectedCategoryId(payload.id);
  };

  const transactionsForSelectedCategory = useMemo(() => {
      if (!selectedCategoryId) return [];
      return transactions.filter(t => t.categoryId === selectedCategoryId);
  }, [transactions, selectedCategoryId]);

  if (transactions.length === 0 && monthlyIncome === 0) {
    return (
      <div className="text-center py-20 px-6 bg-white rounded-xl shadow-sm">
        <CollectionIcon className="mx-auto h-16 w-16 text-slate-400" />
        <h3 className="mt-4 text-xl font-semibold text-slate-800">Welcome to ExpensePilot</h3>
        <p className="mt-2 text-md text-slate-500">
          Set your monthly pocket money above and click the <span className="font-bold text-teal-500">+</span> button to add your first expense.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard title="Pocket Money" value={`₹${monthlyIncome.toFixed(2)}`} icon={<CurrencyRupeeIcon />} color="green" />
        <KpiCard title="Total Expenses" value={`₹${totalExpenses.toFixed(2)}`} icon={<WalletIcon />} color="red" />
        <KpiCard title="Remaining" value={`₹${remainingBalance.toFixed(2)}`} icon={<ScaleIcon />} color={remainingBalance >= 0 ? 'indigo' : 'rose'} />
        <KpiCard title="Top Category" value={topCategory} icon={<TagIcon />} color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm">
            <h3 className="font-semibold text-lg text-slate-700 mb-4">Category Breakdown</h3>
            <CategoryPieChart data={pieChartData} onSliceClick={handlePieSliceClick} />
        </div>
        <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-sm">
            <h3 className="font-semibold text-lg text-slate-700 mb-4">Daily Spending</h3>
            <DailySpendLineChart data={lineChartData} />
        </div>
      </div>
      
      {selectedCategoryId && (
        <div className="bg-white p-6 rounded-xl shadow-sm animate-fade-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-lg text-slate-700">Transactions for {categoryMap.get(selectedCategoryId)?.name}</h3>
              <button onClick={() => setSelectedCategoryId(null)} className="text-sm font-medium text-teal-600 hover:text-teal-500">Clear Selection</button>
            </div>
            <TransactionList transactions={transactionsForSelectedCategory} categories={categories} />
        </div>
      )}
    </div>
  );
};

export default Dashboard;