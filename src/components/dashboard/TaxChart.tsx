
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
  Legend,
  Cell
} from 'recharts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { HelpCircle, BarChart3 } from 'lucide-react';

interface TaxChartProps {
  data: any[];
}

export function TaxChart({ data }: TaxChartProps) {
  const hasData = data.length > 0 && data.some(d => d.Налог > 0 || d.Взносы > 0 || d.НДФЛ > 0);

  return (
    <Card className="shadow-xl border-none rounded-[2rem] overflow-hidden bg-white">
      <CardHeader className="bg-slate-50/50 border-b pb-6 px-8">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl text-primary">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">Динамика платежей</CardTitle>
              <CardDescription>Распределение налоговой нагрузки по отчетным периодам</CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="bg-white border-primary/20 text-primary rounded-lg px-3 py-1 font-bold">2025 План</Badge>
        </div>
      </CardHeader>
      <CardContent className="p-8 h-[350px]">
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{fontSize: 12, fontWeight: '800', fill: '#64748b'}} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fontSize: 10, fontWeight: '600', fill: '#94a3b8'}} 
                tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(0)}k` : val}
              />
              <Tooltip 
                cursor={{fill: 'rgba(37, 99, 235, 0.03)'}}
                contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', padding: '16px'}}
                itemStyle={{fontWeight: '700', fontSize: '12px'}}
              />
              <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{paddingBottom: '30px', fontWeight: '800', fontSize: '11px', textTransform: 'uppercase'}} />
              <Bar dataKey="Налог" stackId="a" fill="#2563eb" radius={[0, 0, 0, 0]} barSize={40} />
              <Bar dataKey="Взносы" stackId="a" fill="#10b981" barSize={40} />
              <Bar dataKey="НДФЛ" stackId="a" fill="#f59e0b" radius={[10, 10, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-6">
            <div className="p-8 bg-slate-50 rounded-full animate-pulse">
              <HelpCircle className="h-16 w-16 opacity-20" />
            </div>
            <div className="text-center space-y-2">
              <p className="font-black text-slate-900 text-lg">Нет данных для графиков</p>
              <p className="text-sm font-medium text-slate-400 max-w-[280px]">Внесите доходы за кварталы в разделах ИП или ООО для построения динамики</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
