
"use client";

import React from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { 
  Wallet, 
  ShieldCheck, 
  TrendingUp, 
  ArrowUpRight,
  TrendingDown
} from 'lucide-react';

interface SummaryCardsProps {
  stats: {
    revenue: number;
    tax: number;
    contributions: number;
    ndfl: number;
    totalLoad: number;
  } | null;
}

export function SummaryCards({ stats }: SummaryCardsProps) {
  if (!stats) return null;

  const items = [
    { 
      label: 'Выручка за год', 
      value: stats.revenue, 
      icon: Wallet, 
      trend: '+12.5%', 
      color: 'text-blue-500', 
      bg: 'bg-blue-50' 
    },
    { 
      label: 'Налоги (УСН/Прибыль)', 
      value: stats.tax, 
      icon: ShieldCheck, 
      trend: '3.0%', 
      color: 'text-amber-500', 
      bg: 'bg-amber-50' 
    },
    { 
      label: 'Взносы и НДФЛ', 
      value: stats.contributions + stats.ndfl, 
      icon: TrendingUp, 
      trend: '15.3%', 
      color: 'text-emerald-500', 
      bg: 'bg-emerald-50' 
    },
    { 
      label: 'Общая нагрузка', 
      value: stats.totalLoad, 
      icon: ShieldCheck, 
      trend: '18.3%', 
      color: 'text-slate-900', 
      bg: 'bg-slate-100' 
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {items.map((item, i) => (
        <Card key={i} className="p-6 shadow-xl border-none hover:translate-y-[-4px] transition-all duration-300 group">
          <div className="flex items-center justify-between mb-4">
            <div className={cn("p-3 rounded-2xl transition-colors", item.bg)}>
              <item.icon className={cn("h-6 w-6", item.color)} />
            </div>
            <div className={cn(
              "text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-tighter",
              i === 0 ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
            )}>
              {i === 0 && <ArrowUpRight className="h-3 w-3 inline mr-1" />}
              {item.trend} {i === 0 ? 'рост' : 'эфф.'}
            </div>
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{item.label}</p>
          <h3 className="text-2xl font-black text-slate-900 tabular-nums">
            {item.value.toLocaleString()} <span className="text-sm font-bold text-slate-300">₽</span>
          </h3>
        </Card>
      ))}
    </div>
  );
}
