
"use client";

import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { HelpCircle } from 'lucide-react';

interface TaxChartProps {
  data: any[];
}

export function TaxChart({ data }: TaxChartProps) {
  return (
    <Card className="shadow-xl border-none rounded-[2rem] overflow-hidden">
      <CardHeader className="bg-slate-50/50 border-b pb-6">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-lg">Динамика платежей</CardTitle>
            <CardDescription>Распределение налоговой нагрузки по кварталам</CardDescription>
          </div>
          <Badge variant="outline" className="bg-white rounded-lg px-3 py-1 font-bold">2025 Прогноз</Badge>
        </div>
      </CardHeader>
      <CardContent className="p-6 h-[350px]">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{fontSize: 12, fontWeight: 'bold', fill: '#94a3b8'}} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fontSize: 10, fill: '#94a3b8'}} 
                tickFormatter={(val) => `${val/1000}k`}
              />
              <Tooltip 
                cursor={{fill: 'rgba(0,0,0,0.02)'}}
                contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
              />
              <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{paddingBottom: '20px', fontWeight: 'bold', fontSize: '12px'}} />
              <Bar dataKey="Налог" stackId="a" fill="#2563eb" radius={[0, 0, 0, 0]} />
              <Bar dataKey="Взносы" stackId="a" fill="#10b981" />
              <Bar dataKey="НДФЛ" stackId="a" fill="#f59e0b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-4">
            <HelpCircle className="h-12 w-12 opacity-20" />
            <p className="font-bold">Нет данных для построения графиков</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
