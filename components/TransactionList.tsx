import React from 'react';
import { Transaction, Category } from '../types';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
}

const TransactionList: React.FC<TransactionListProps> = ({ transactions, categories }) => {
    // FIX: Explicitly set the type for the Map to ensure TypeScript correctly infers the value type as Category.
    const categoryMap = new Map<string, Category>(categories.map(c => [c.id, c]));

    const downloadCSV = () => {
        const headers = "Date,Amount,Category,Merchant,Notes\n";
        const rows = transactions.map(t => 
            [
                t.date,
                t.amount,
                categoryMap.get(t.categoryId)?.name || 'Unknown',
                `"${t.merchant || ''}"`,
                `"${t.notes || ''}"`
            ].join(',')
        ).join('\n');
        
        const csvContent = headers + rows;
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", "transactions.csv");
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

  return (
    <div className="flow-root">
      <div className="flex justify-end mb-4">
          <button onClick={downloadCSV} className="text-sm font-medium text-teal-600 hover:text-teal-500">Export to CSV</button>
      </div>
      <ul className="-my-4 divide-y divide-slate-200">
        {transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((t) => {
            const category = categoryMap.get(t.categoryId);
            return (
              <li key={t.id} className="py-4 flex items-center space-x-4">
                  <div className="flex-shrink-0">
                      <span className="h-10 w-10 rounded-full flex items-center justify-center" style={{ backgroundColor: category?.color ? `${category.color}20` : '#e2e8f0' }}>
                          <span className="text-xl font-medium" style={{ color: category?.color || '#64748b' }}>
                            {category?.name?.[0]}
                          </span>
                      </span>
                  </div>
                  <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-800 truncate">{t.merchant || category?.name}</p>
                      <p className="text-sm text-slate-500">{t.date} {t.notes && <span className="italic">&bull; {t.notes}</span>}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">- ₹{t.amount.toFixed(2)}</p>
                    <p className="text-xs text-slate-400">{category?.name}</p>
                  </div>
              </li>
            )
        })}
      </ul>
    </div>
  );
};

export default TransactionList;