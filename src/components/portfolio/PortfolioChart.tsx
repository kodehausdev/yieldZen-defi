'use client';

import type { PerformanceDataPoint } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTheme } from 'next-themes'; // If you plan to implement dark mode

interface PortfolioChartProps {
  data: PerformanceDataPoint[];
}

export default function PortfolioChart({ data }: PortfolioChartProps) {
  // const { resolvedTheme } = useTheme(); // For dynamic theme colors
  // For simplicity, using fixed colors based on globals.css for light mode
  const primaryColor = 'hsl(var(--primary))';
  const foregroundColor = 'hsl(var(--foreground))';
  const mutedForegroundColor = 'hsl(var(--muted-foreground))';
  const cardBackgroundColor = 'hsl(var(--card))';


  return (
    <div className="h-[400px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{
            top: 10,
            right: 30,
            left: 0,
            bottom: 0,
          }}
        >
          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={primaryColor} stopOpacity={0.8}/>
              <stop offset="95%" stopColor={primaryColor} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
          <XAxis 
            dataKey="date" 
            tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
            stroke={mutedForegroundColor}
            tick={{ fill: mutedForegroundColor, fontSize: 12 }}
          />
          <YAxis 
            tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`} 
            stroke={mutedForegroundColor}
            tick={{ fill: mutedForegroundColor, fontSize: 12 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: cardBackgroundColor,
              borderColor: 'hsl(var(--border))',
              borderRadius: 'var(--radius)',
              color: foregroundColor,
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}
            labelStyle={{ color: primaryColor, fontWeight: 'bold' }}
            formatter={(value: number, name: string) => [`$${value.toLocaleString()}`, 'Portfolio Value']}
            labelFormatter={(label: string) => new Date(label).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          />
          <Area type="monotone" dataKey="value" stroke={primaryColor} fillOpacity={1} fill="url(#colorValue)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
