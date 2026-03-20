
"use client";

import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BenchItem {
  label: string;
  total: number;
  rate: number;
}

interface OptimizationBenchProps {
  data: BenchItem[];
}

export function OptimizationBench({ data }: OptimizationBenchProps) {
  if (data.length === 0) {
    return (
      <Card className="shadow-xl border-none rounded-[2rem] bg-white p-10 text-center italic text-slate-400">
        Добавьте данные о доходах для анализа эффективности режима
      </Card>
    );
  }

  const best = data[0];
  const worst = data[data.length - 1];
  const potentialSavings = worst.total - best.total;

  return (
    <Card className="shadow-xl border-none rounded-[2rem] bg-white">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-emerald-500" /> Оптимизация налогов
        </CardTitle>
        <CardDescription>Сравнение текущей нагрузки на разных режимах</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          {data.map((item, i) => (
            <div key={i} className={cn(
              "p-4 rounded-2xl border transition-all",
              i === 0 ? "bg-emerald-50 border-emerald-100 scale-105 shadow-md" : "bg-slate-50 border-slate-100"
            )}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  {i === 0 ? '🥇 Рекомендуемый' : i === 1 ? '🥈 Вариант 2' : '🥉 Вариант 3'}
                </span>
                {i === 0 && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="font-black text-slate-900">{item.label}</p>
                  <p className="text-[10px] font-bold text-slate-500">Эфф. ставка: {item.rate.toFixed(1)}%</p>
                </div>
                <div className="text-right">
                  <p className="font-black text-slate-900">{item.total.toLocaleString()} ₽</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">в год</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {potentialSavings > 0 && (
          <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-primary shrink-0" />
            <p className="text-xs font-medium text-slate-700 leading-relaxed">
              Ваша потенциальная экономия при переходе на <strong>{best.label}</strong> составит 
              до <strong>{potentialSavings.toLocaleString()} ₽</strong> в год.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
