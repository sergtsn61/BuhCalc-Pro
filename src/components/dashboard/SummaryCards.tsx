"use client";

import React from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { 
  Wallet, 
  ShieldCheck, 
  TrendingUp, 
  ArrowUpRight,
  ArrowDownRight,
  TrendingDown,
  Info
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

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
        <Card key={i} className="p-6 shadow-md border-dashed border-2 flex flex-col items-center justify-center text-center gap-2 opacity-50 bg-slate-50/50">
          <div className="h-10 w-10 bg-slate-200 rounded-2xl animate-pulse" />
          <div className="h-4 w-24 bg-slate-200 rounded-lg animate-pulse" />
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
      color: 'text-emerald-600', 
      bg: 'bg-emerald-50',
      badge: '+15%',
      isPositive: true
    },
    { 
      label: 'Налоги', 
      value: stats.tax, 
      icon: ShieldCheck, 
      sub: 'УСН / НДС / Прибыль',
      color: 'text-blue-600', 
      bg: 'bg-blue-50',
      badge: `${((stats.tax / (stats.revenue || 1)) * 100).toFixed(1)}%`,
      isPositive: false
    },
    { 
      label: 'Взносы и НДФЛ', 
      value: stats.contributions + stats.ndfl, 
      icon: TrendingUp, 
      sub: 'Нагрузка на ФОТ',
      color: 'text-amber-600', 
      bg: 'bg-amber-50',
      badge: `${(((stats.contributions + stats.ndfl) / (stats.revenue || 1)) * 100).toFixed(1)}%`,
      isPositive: false
    },
    { 
      label: 'Общая нагрузка', 
      value: stats.totalLoad, 
      icon: ShieldCheck, 
      sub: 'Всего обязательств',
      color: 'text-slate-900', 
      bg: 'bg-slate-100',
      badge: `${((stats.totalLoad / (stats.revenue || 1)) * 100).toFixed(1)}%`,
      isPositive: false
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {items.map((item, i) => (
        <Card 
          key={i} 
          variant="elevated"
          className={cn(
            "relative p-6 group overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500",
            i === 0 && "delay-[100ms]",
            i === 1 && "delay-[200ms]",
            i === 2 && "delay-[300ms]",
            i === 3 && "delay-[400ms]"
          )}
        >
          <div className="flex items-center justify-between mb-6">
            <div className={cn("p-3 rounded-[1.25rem] transition-all duration-500 group-hover:scale-110", item.bg)}>
              <item.icon className={cn("h-6 w-6", item.color)} />
            </div>
            
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className={cn(
                    "text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tight flex items-center gap-1.5 cursor-help",
                    item.isPositive ? "bg-emerald-500 text-white" : "bg-primary/10 text-primary"
                  )}>
                    {item.isPositive ? <ArrowUpRight className="h-3 w-3" /> : <Info className="h-3 w-3 opacity-70" />}
                    {item.badge}
                  </div>
                </TooltipTrigger>
                <TooltipContent className="bg-slate-900 text-white border-none rounded-xl text-[10px]">
                  {item.isPositive ? "Рост относительно прошлого периода" : "Процентная нагрузка на оборот"}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          <div className="space-y-1">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</p>
            <h3 className="text-3xl font-black text-slate-900 tabular-nums tracking-tighter">
              {item.value.toLocaleString()} <span className="text-sm font-bold text-slate-300">₽</span>
            </h3>
            <div className="flex items-center gap-2 mt-2">
               <span className="text-[10px] text-slate-400 font-bold uppercase">{item.sub}</span>
            </div>
          </div>

          {/* Фоновый декор */}
          <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.08] group-hover:scale-125 group-hover:-rotate-12 transition-all duration-700">
            <item.icon className="h-32 w-32" />
          </div>
        </Card>
      ))}
    </div>
  );
}
