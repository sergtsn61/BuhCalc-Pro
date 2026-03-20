
"use client";

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, CheckCircle2, ChevronRight, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Payment {
  date: string;
  desc: string;
  amount: number;
  status: 'paid' | 'upcoming' | 'urgent';
}

interface PaymentCalendarProps {
  payments: Payment[];
}

export function PaymentCalendar({ payments }: PaymentCalendarProps) {
  const totalUpcoming = payments
    .filter(p => p.status !== 'paid')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <Card className="shadow-xl border-none rounded-[2rem] overflow-hidden">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-primary" /> Ближайшие платежи
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-slate-50">
          {payments.map((p, i) => (
            <div key={i} className="flex items-center justify-between p-5 hover:bg-slate-50/50 transition-colors group cursor-default">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "h-2 w-2 rounded-full",
                  p.status === 'paid' ? "bg-emerald-500" : 
                  p.status === 'urgent' ? "bg-red-500 animate-pulse" : "bg-amber-500"
                )} />
                <div>
                  <p className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">{p.desc}</p>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{p.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-black text-slate-900">{p.amount.toLocaleString()} ₽</p>
                  {p.status === 'urgent' && <span className="text-[8px] font-bold text-red-500 uppercase">Срочно</span>}
                </div>
                {p.status === 'paid' ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                ) : (
                  <ChevronRight className="h-5 w-5 text-slate-200 group-hover:translate-x-1 transition-transform" />
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="p-6 bg-slate-900 text-white border-t rounded-b-[2rem]">
           <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-emerald-400" />
                <span className="text-xs font-bold text-white/60 uppercase tracking-widest">Итого к оплате</span>
              </div>
              <span className="text-xl font-black">{totalUpcoming.toLocaleString()} ₽</span>
           </div>
        </div>
      </CardContent>
    </Card>
  );
}
