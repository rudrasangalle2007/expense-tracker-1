
import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface PieChartData {
  id: string;
  name: string;
  value: number;
  color: string;
  // FIX: Add index signature to be compatible with recharts' data prop type, which expects a generic object.
  [key: string]: any;
}

interface CategoryPieChartProps {
  data: PieChartData[];
  onSliceClick: (payload: any) => void;
}

const CategoryPieChart: React.FC<CategoryPieChartProps> = ({ data, onSliceClick }) => {
  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={90}
            innerRadius={45}
            paddingAngle={2}
            fill="#8884d8"
            dataKey="value"
            onClick={(_e, index) => onSliceClick(data[index])}
            label={({ percent }) => (percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : '')}
          >
            {data.map((entry) => (
              <Cell key={`cell-${entry.id}`} fill={entry.color} className="cursor-pointer focus:outline-none hover:opacity-80 transition-opacity" />
            ))}
          </Pie>
          <Tooltip formatter={(value: number) => `₹${value.toFixed(2)}`} />
          <Legend iconType="circle" iconSize={10} verticalAlign="bottom" align="center" wrapperStyle={{paddingTop: '20px'}}/>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CategoryPieChart;
