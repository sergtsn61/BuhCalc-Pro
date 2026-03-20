
"use client";

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, CheckCircle2, ChevronRight, AlertCircle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PaymentScheduleItem } from '@/types/calculations';

interface PaymentCalendarProps {
  payments: PaymentScheduleItem[];
}

export function PaymentCalendar({ payments }: PaymentCalendarProps) {
  const upcomingPayments = payments.filter(p => p.status === 'upcoming').slice(0, 5);
  
  const totalUpcoming = upcomingPayments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <Card className="shadow-xl border-none rounded-[2rem] overflow-hidden bg-white flex flex-col">
      <CardHeader className="pb-4 px-8 pt-8">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl text-primary">
              <CalendarDays className="h-5 w-5" />
            </div>
            Ближайшие платежи
          </CardTitle>
          <Badge variant="secondary" className="bg-primary/5 text-primary border-none font-bold">
            {upcomingPayments.length} событий
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0 flex-1 flex flex-col">
        {upcomingPayments.length > 0 ? (
          <>
            <div className="divide-y divide-slate-50 flex-1">
              {upcomingPayments.map((p, i) => (
                <div key={i} className="flex items-center justify-between p-6 hover:bg-slate-50/50 transition-colors group cursor-default">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "h-10 w-10 rounded-xl flex items-center justify-center",
                      p.type === 'tax' ? "bg-blue-50 text-blue-600" : 
                      p.type === 'advance' ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"
                    )}>
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-900 group-hover:text-primary transition-colors leading-tight">{p.description}</p>
                      <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mt-1">{p.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-black text-slate-900 text-lg tabular-nums">{p.amount.toLocaleString()} <span className="text-[10px] text-slate-300">₽</span></p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-slate-200 group-hover:translate-x-1 transition-transform group-hover:text-primary" />
                  </div>
                </div>
              ))}
            </div>
            <div className="p-8 bg-slate-900 text-white rounded-b-[2rem] mt-auto">
               <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/10 rounded-lg text-emerald-400">
                      <AlertCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">К оплате (ближайшее)</p>
                      <p className="text-xl font-black tabular-nums">{totalUpcoming.toLocaleString()} ₽</p>
                    </div>
                  </div>
                  <CheckCircle2 className="h-8 w-8 text-white/10" />
               </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center gap-4">
            <div className="p-6 bg-slate-50 rounded-full">
              <CalendarDays className="h-10 w-10 text-slate-200" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Календарь пуст</p>
              <p className="text-xs text-slate-400 font-medium">События появятся после ввода данных о доходах или сотрудниках</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
