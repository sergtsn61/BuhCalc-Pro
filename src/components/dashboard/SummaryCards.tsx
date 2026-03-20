
"use client";

import React from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { 
  Wallet, 
  ShieldCheck, 
  TrendingUp, 
  ArrowUpRight,
  ChevronDown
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
  if (!stats) return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i} className="p-6 shadow-md border-dashed border-2 flex flex-col items-center justify-center text-center gap-2 opacity-50">
          <div className="h-10 w-10 bg-slate-100 rounded-xl animate-pulse" />
          <div className="h-4 w-24 bg-slate-100 rounded animate-pulse" />
        </Card>
      ))}
    </div>
  );

  const items = [
    { 
      label: 'Выручка за период', 
      value: stats.revenue, 
      icon: Wallet, 
      sub: 'Доходы компании',
      color: 'text-emerald-500', 
      bg: 'bg-emerald-50',
      badge: '+12%'
    },
    { 
      label: 'Налоги', 
      value: stats.tax, 
      icon: ShieldCheck, 
      sub: 'УСН / НДС / Прибыль',
      color: 'text-blue-500', 
      bg: 'bg-blue-50',
      badge: `${((stats.tax / (stats.revenue || 1)) * 100).toFixed(1)}%`
    },
    { 
      label: 'Взносы и НДФЛ', 
      value: stats.contributions + stats.ndfl, 
      icon: TrendingUp, 
      sub: 'Нагрузка на ФОТ',
      color: 'text-amber-500', 
      bg: 'bg-amber-50',
      badge: `${(((stats.contributions + stats.ndfl) / (stats.revenue || 1)) * 100).toFixed(1)}%`
    },
    { 
      label: 'Общая нагрузка', 
      value: stats.totalLoad, 
      icon: ShieldCheck, 
      sub: 'Всего обязательств',
      color: 'text-slate-900', 
      bg: 'bg-slate-100',
      badge: `${((stats.totalLoad / (stats.revenue || 1)) * 100).toFixed(1)}%`
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {items.map((item, i) => (
        <Card key={i} className="relative p-6 shadow-xl border-none hover:translate-y-[-4px] transition-all duration-300 group overflow-hidden bg-white">
          <div className="flex items-center justify-between mb-4">
            <div className={cn("p-3 rounded-2xl transition-colors", item.bg)}>
              <item.icon className={cn("h-6 w-6", item.color)} />
            </div>
            <div className={cn(
              "text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-tight flex items-center gap-1",
              i === 0 ? "bg-emerald-100 text-emerald-700" : "bg-primary/5 text-primary"
            )}>
              {i === 0 ? <ArrowUpRight className="h-3 w-3" /> : <ChevronDown className="h-3 w-3 opacity-50" />}
              {item.badge} {i === 0 ? 'рост' : 'эфф.'}
            </div>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] mb-1">{item.label}</p>
            <h3 className="text-2xl font-black text-slate-900 tabular-nums">
              {item.value.toLocaleString()} <span className="text-sm font-bold text-slate-300">₽</span>
            </h3>
            <p className="text-[10px] text-slate-400 font-medium mt-1">{item.sub}</p>
          </div>
          <div className="absolute -right-2 -bottom-2 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
            <item.icon className="h-24 w-24" />
          </div>
        </Card>
      ))}
    </div>
  );
}
