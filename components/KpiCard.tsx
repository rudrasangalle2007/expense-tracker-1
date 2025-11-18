
import React from 'react';

interface KpiCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string; // e.g., 'teal'
}

const KpiCard: React.FC<KpiCardProps> = ({ title, value, icon, color }) => {
  const colorClasses = {
    teal: {
      bg: 'bg-teal-50',
      text: 'text-teal-600',
      border: 'border-teal-500'
    },
    amber: {
      bg: 'bg-amber-50',
      text: 'text-amber-600',
      border: 'border-amber-500'
    },
    indigo: {
        bg: 'bg-indigo-50',
        text: 'text-indigo-600',
        border: 'border-indigo-500'
    },
    green: {
      bg: 'bg-green-50',
      text: 'text-green-600',
      border: 'border-green-500'
    },
    red: {
      bg: 'bg-red-50',
      text: 'text-red-600',
      border: 'border-red-500'
    },
    rose: {
        bg: 'bg-rose-50',
        text: 'text-rose-600',
        border: 'border-rose-500'
    },
  };
  const selectedColor = colorClasses[color as keyof typeof colorClasses] || colorClasses.teal;


  return (
    <div className={`bg-white p-5 rounded-xl shadow-sm border-l-4 ${selectedColor.border} flex items-center space-x-4`}>
      <div className={`p-3 rounded-full ${selectedColor.bg} ${selectedColor.text}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <p className="text-2xl font-semibold text-slate-900">{value}</p>
      </div>
    </div>
  );
};

export default KpiCard;
