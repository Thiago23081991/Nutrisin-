import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { WeeklyProjection } from '../types';

interface ProjectedWeightChartProps {
  data: WeeklyProjection[];
  isDarkMode: boolean;
}

const ProjectedWeightChart: React.FC<ProjectedWeightChartProps> = ({ data, isDarkMode }) => {
  // Memoize colors to avoid recalculating on every render
  const colors = useMemo(() => ({
    text: isDarkMode ? '#94a3b8' : '#64748b', // slate-400 vs slate-500
    grid: isDarkMode ? '#334155' : '#e2e8f0', // slate-700 vs slate-200
    tooltipBg: isDarkMode ? '#1e293b' : '#fff', // slate-800 vs white
    tooltipBorder: isDarkMode ? '#334155' : '#e2e8f0',
    line: '#0d9488',
  }), [isDarkMode]);

  // Performance optimization: 
  // If we have a lot of data points (e.g. extended projection), disable dots to improve rendering speed
  const showDots = data.length <= 30;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={data}
        margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} vertical={false} />
        <XAxis 
          dataKey="week" 
          tick={{ fill: colors.text, fontSize: 12 }} 
          axisLine={false}
          tickLine={false}
          label={{ 
            value: 'Semanas', 
            position: 'insideBottomRight', 
            offset: -5, 
            fill: colors.text, 
            fontSize: 12 
          }}
        />
        <YAxis 
          domain={['auto', 'auto']} 
          tick={{ fill: colors.text, fontSize: 12 }} 
          axisLine={false}
          tickLine={false}
          label={{ 
            value: 'Peso (kg)', 
            angle: -90, 
            position: 'insideLeft', 
            fill: colors.text, 
            fontSize: 12 
          }}
        />
        <Tooltip 
          contentStyle={{ 
            backgroundColor: colors.tooltipBg, 
            borderRadius: '8px', 
            border: `1px solid ${colors.tooltipBorder}`, 
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' 
          }}
          itemStyle={{ color: colors.line, fontWeight: 600 }}
          labelStyle={{ color: colors.text, marginBottom: '0.25rem' }}
          formatter={(value: number) => [`${value} kg`, 'Peso Estimado']}
          labelFormatter={(label) => `Semana ${label}`}
          animationDuration={200}
        />
        <Line 
          type="monotone" 
          dataKey="weight" 
          stroke={colors.line} 
          strokeWidth={3} 
          dot={showDots ? { r: 3, fill: colors.line, strokeWidth: 2, stroke: '#fff' } : false}
          activeDot={{ r: 6, fill: colors.line }}
          isAnimationActive={true}
          animationDuration={1000}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

// React.memo ensures this component ONLY re-renders if data or isDarkMode changes.
// It will NOT re-render when the parent state (like Rich Text Editor focus) changes.
export default React.memo(ProjectedWeightChart);