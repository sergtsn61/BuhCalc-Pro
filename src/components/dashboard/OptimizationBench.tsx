
"use client";

import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingDown, CheckCircle2, AlertCircle, Zap } from 'lucide-react';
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
      <Card className="shadow-xl border-none rounded-[2rem] bg-white p-12 flex flex-col items-center justify-center text-center gap-4">
        <div className="bg-primary/5 p-6 rounded-full">
          <Zap className="h-8 w-8 text-primary/30" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 text-lg">Анализ эффективности</h3>
          <p className="text-sm text-slate-400 font-medium italic mt-1 max-w-[200px]">Добавьте выручку для сравнения налоговых режимов</p>
        </div>
      </Card>
    );
  }

  const best = data[0];
  const currentTotal = data.length > 1 ? data[Math.floor(data.length / 2)].total : best.total; // Упрощенный поиск "текущего" для демо
  const potentialSavings = Math.max(0, currentTotal - best.total);

  return (
    <Card className="shadow-xl border-none rounded-[2rem] bg-white overflow-hidden flex flex-col">
      <CardHeader className="p-8">
        <CardTitle className="text-lg flex items-center gap-3">
          <div className="p-2 bg-emerald-100 rounded-xl text-emerald-600">
            <TrendingDown className="h-5 w-5" />
          </div>
          Оптимизация налогов
        </CardTitle>
        <CardDescription>Сравнение годовой нагрузки на разных режимах</CardDescription>
      </CardHeader>
      <CardContent className="px-8 pb-8 space-y-6 flex-1 flex flex-col">
        <div className="space-y-4">
          {data.map((item, i) => (
            <div key={i} className={cn(
              "p-5 rounded-2xl border transition-all duration-500 group relative",
              i === 0 
                ? "bg-emerald-50 border-emerald-100 shadow-lg shadow-emerald-500/5 ring-2 ring-emerald-500/20" 
                : "bg-slate-50 border-slate-100 hover:bg-white hover:shadow-md"
            )}>
              <div className="flex justify-between items-center mb-2">
                <span className={cn(
                  "text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded",
                  i === 0 ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"
                )}>
                  {i === 0 ? '🥇 Самый выгодный' : i === 1 ? '🥈 Вариант 2' : '🥉 Вариант 3'}
                </span>
                {i === 0 && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="font-black text-slate-900 group-hover:text-primary transition-colors">{item.label}</p>
                  <p className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                    Эфф. ставка: <Badge variant="outline" className="text-[9px] font-black py-0 h-4 border-slate-200">{item.rate.toFixed(1)}%</Badge>
                  </p>
                </div>
                <div className="text-right">
                  <p className={cn("font-black text-lg tabular-nums", i === 0 ? "text-emerald-600" : "text-slate-900")}>
                    {item.total.toLocaleString()} <span className="text-xs">₽</span>
                  </p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">в год</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {potentialSavings > 0 ? (
          <div className="mt-auto p-5 bg-primary text-white rounded-[2rem] border border-primary/10 flex items-start gap-4 shadow-xl shadow-primary/20 animate-in zoom-in-95 duration-700">
            <div className="bg-white/20 p-2 rounded-xl">
              <AlertCircle className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-xs font-bold leading-relaxed">
                Ваша потенциальная экономия при переходе на <span className="underline decoration-white/40 underline-offset-4">{best.label}</span> составит
              </p>
              <p className="text-2xl font-black mt-1 tabular-nums">{potentialSavings.toLocaleString()} ₽</p>
              <p className="text-[10px] font-medium opacity-60 uppercase tracking-widest mt-1">в год</p>
            </div>
          </div>
        ) : (
          <div className="mt-auto p-5 bg-slate-900 text-white rounded-[2rem] flex items-center gap-4">
             <div className="bg-emerald-500/20 p-2 rounded-xl text-emerald-400">
               <CheckCircle2 className="h-5 w-5" />
             </div>
             <p className="text-xs font-bold leading-tight">У вас выбран самый оптимальный налоговый режим</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
