import React, { useState, useCallback } from 'react';
import { Transaction, Category } from '../types';
import { suggestCategoryForTransaction } from '../services/geminiService';
import { XIcon, UploadIcon, SparklesIcon } from './Icons';

interface CsvImportModalProps {
  onClose: () => void;
  onImport: (transactions: Omit<Transaction, 'id'>[]) => void;
  categories: Category[];
}

type ParsedTransaction = Omit<Transaction, 'id' | 'categoryId' | 'currency' | 'paymentMethodId'> & { categoryId?: string };

const CsvImportModal: React.FC<CsvImportModalProps> = ({ onClose, onImport, categories }) => {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedTransaction[]>([]);
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    if (selectedFile.type !== 'text/csv') {
      setError('Invalid file type. Please upload a .csv file.');
      return;
    }

    setFile(selectedFile);
    setError('');

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      parseCSV(text);
    };
    reader.readAsText(selectedFile);
  };

  const parseCSV = (text: string) => {
    try {
      const lines = text.trim().split('\n');
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      const requiredHeaders = ['date', 'amount', 'merchant'];
      if (!requiredHeaders.every(h => headers.includes(h))) {
        setError(`CSV must contain the following headers: ${requiredHeaders.join(', ')}.`);
        return;
      }

      const data = lines.slice(1).map(line => {
        const values = line.split(',');
        const row = headers.reduce((obj, header, index) => {
          obj[header] = values[index]?.trim();
          return obj;
        }, {} as Record<string, string>);

        const amount = parseFloat(row.amount);
        if (isNaN(amount) || !row.date || !row.merchant) {
          throw new Error('Invalid data found in a row. Check amounts, dates, and merchants.');
        }

        return {
          date: new Date(row.date).toISOString().split('T')[0], // Standardize date format
          amount,
          merchant: row.merchant,
          notes: row.notes || '',
        };
      });
      setParsedData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse CSV file.');
      setParsedData([]);
    }
  };

  const handleImport = async () => {
    if (parsedData.length === 0) return;
    setIsLoading(true);

    const categorizedTransactions = await Promise.all(
      parsedData.map(async (t) => {
        const description = `${t.merchant} ${t.notes}`.trim();
        const suggestedCategoryId = await suggestCategoryForTransaction(description, categories);
        return {
          ...t,
          currency: 'INR',
          paymentMethodId: 'csv-import', // Assign a default payment method
          categoryId: suggestedCategoryId || 'other', // Default to 'other' if no suggestion
        };
      })
    );
    
    onImport(categorizedTransactions);
    setIsLoading(false);
    onClose();
    alert(`Successfully imported and categorized ${categorizedTransactions.length} transactions!`);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-center items-center p-4 animate-fade-in">
      <div className="bg-slate-50 rounded-xl shadow-2xl w-full max-w-lg max-h-full overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center pb-3 border-b border-slate-200">
            <h2 className="text-xl font-bold text-slate-800">Import Transactions</h2>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 rounded-full p-1">
              <XIcon className="w-6 h-6" />
            </button>
          </div>
          
          <div className="py-4 space-y-4">
            <div className="bg-teal-50 border-l-4 border-teal-400 text-teal-800 p-4 rounded-r-lg">
                <p className="font-bold">Instructions</p>
                <p className="text-sm">Upload a CSV file with headers: <code className="font-mono bg-teal-100 p-1 rounded">date,amount,merchant,notes</code> (notes is optional). The date should be in <code className="font-mono bg-teal-100 p-1 rounded">YYYY-MM-DD</code> format.</p>
            </div>

            {error && <p className="text-red-500 text-sm bg-red-50 p-3 rounded-lg">{error}</p>}
            
            <div className="mt-4">
              <label htmlFor="file-upload" className="flex justify-center w-full h-32 px-4 transition bg-white border-2 border-slate-300 border-dashed rounded-md appearance-none cursor-pointer hover:border-slate-400 focus:outline-none">
                <span className="flex items-center space-x-2">
                  <UploadIcon className="w-8 h-8 text-slate-500"/>
                  <span className="font-medium text-slate-600">
                    {file ? `${file.name}` : 'Drop files to Attach, or browse'}
                  </span>
                </span>
                <input id="file-upload" name="file-upload" type="file" accept=".csv" onChange={handleFileChange} className="hidden" />
              </label>
            </div>

            {parsedData.length > 0 && (
              <div>
                <h3 className="text-md font-semibold text-slate-700 mb-2">Preview ({parsedData.length} rows)</h3>
                <div className="max-h-40 overflow-y-auto bg-white rounded-md border border-slate-200">
                  <table className="min-w-full text-sm">
                    <thead className="bg-slate-100 sticky top-0">
                      <tr>
                        <th className="py-2 px-3 text-left font-medium">Date</th>
                        <th className="py-2 px-3 text-left font-medium">Amount</th>
                        <th className="py-2 px-3 text-left font-medium">Merchant</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {parsedData.slice(0, 5).map((row, i) => (
                        <tr key={i}>
                          <td className="px-3 py-2">{row.date}</td>
                          <td className="px-3 py-2">₹{row.amount.toFixed(2)}</td>
                          <td className="px-3 py-2 truncate">{row.merchant}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {parsedData.length > 5 && <p className="text-xs text-slate-500 text-center mt-1">...and {parsedData.length - 5} more rows.</p>}
              </div>
            )}
          </div>
          
          <div className="flex justify-end space-x-3 pt-4 mt-4 border-t border-slate-200">
            <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-slate-300 rounded-md text-sm font-medium hover:bg-slate-100">Cancel</button>
            <button 
                type="button" 
                onClick={handleImport}
                disabled={isLoading || parsedData.length === 0}
                className="inline-flex items-center justify-center py-2 px-4 border shadow-sm text-sm font-medium rounded-md text-white bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed">
                {isLoading ? (
                    <>
                        <SparklesIcon className="w-5 h-5 mr-2 animate-pulse" />
                        Categorizing & Importing...
                    </>
                ) : (
                    `Import ${parsedData.length} Transactions`
                )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CsvImportModal;