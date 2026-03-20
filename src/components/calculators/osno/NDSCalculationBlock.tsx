
"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, Info, Calendar, Calculator } from 'lucide-react';
import { OOONDSResult } from '@/types/calculations';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface NDSCalculationBlockProps {
  results: OOONDSResult | null;
}

export function NDSCalculationBlock({ results }: NDSCalculationBlockProps) {
  if (!results) return null;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 shadow-xl border-none overflow-hidden">
          <CardHeader className="bg-primary/5 border-b py-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg text-primary shadow-sm">
                <Calculator className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-base">Поквартальный расчёт НДС</CardTitle>
                <CardDescription>Исходящий налог минус входящие вычеты</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-6">Квартал</TableHead>
                  <TableHead className="text-right">Исходящий (20/120)</TableHead>
                  <TableHead className="text-right">Входящий (Вычет)</TableHead>
                  <TableHead className="text-right pr-6 font-bold">К уплате</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.quarterResults.map((q) => (
                  <TableRow key={q.quarter}>
                    <TableCell className="font-bold pl-6">{q.quarter} Квартал</TableCell>
                    <TableCell className="text-right font-medium">
                      {Math.round(q.ndsMonthly.reduce((a,b)=>a+b, 0) + q.nds/2).toLocaleString()} ₽
                    </TableCell>
                    <TableCell className="text-right text-emerald-600">
                      —
                    </TableCell>
                    <TableCell className="text-right font-black text-primary pr-6">
                      {Math.round(q.nds).toLocaleString()} ₽
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-slate-900 text-white hover:bg-slate-800">
                  <TableCell className="font-black uppercase text-[10px] tracking-widest pl-6">Итого за год</TableCell>
                  <TableCell className="text-right font-bold">{Math.round(results.ndsFromSales).toLocaleString()} ₽</TableCell>
                  <TableCell className="text-right font-bold text-emerald-400">-{Math.round(results.ndsFromPurchases).toLocaleString()} ₽</TableCell>
                  <TableCell className="text-right font-black text-lg text-primary-foreground pr-6">{Math.round(results.ndsToPay).toLocaleString()} ₽</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="bg-slate-50 border-none shadow-inner flex flex-col justify-center p-6 text-center">
           <div className="bg-white p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 shadow-sm border border-primary/10 text-primary">
              <ShieldCheck className="h-8 w-8" />
           </div>
           <h3 className="font-bold text-slate-900">Механика НДС</h3>
           <p className="text-xs text-slate-500 mt-2 leading-relaxed">
             На ОСНО вы выступаете налоговым агентом. НДС, полученный от покупателей, нужно вернуть государству, 
             предварительно вычтя НДС, который вы сами заплатили поставщикам.
           </p>
           <div className="mt-6 pt-6 border-t border-slate-200">
              <p className="text-[10px] font-black uppercase text-slate-400">Формула расчёта</p>
              <p className="text-sm font-mono font-bold text-primary mt-1">Сумма × 20 / 120</p>
           </div>
        </Card>
      </div>

      <Card className="shadow-xl border-none">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" /> График ежемесячных платежей (1/3)
          </CardTitle>
          <CardDescription>Согласно ст. 174 НК РФ налог уплачивается равными долями в течение трех месяцев</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-4">
            {results.paymentSchedule.filter(p => p.description.includes('НДС')).slice(0, 8).map((p, i) => (
              <div key={i} className="group relative bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 hover:border-primary/30 transition-all">
                <div className="absolute top-4 right-4 text-[10px] font-black text-slate-300 group-hover:text-primary/20">
                  {Math.floor(i/3) + 1} КВ
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{p.date}</p>
                <p className="text-xl font-black text-slate-900">{Math.round(p.amount).toLocaleString()} ₽</p>
                <p className="text-[9px] text-muted-foreground mt-1 font-bold uppercase">Платёж {(i%3)+1}/3 за квартал</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex items-start gap-4 p-6 bg-blue-50 rounded-[2.5rem] border border-blue-100 shadow-sm shadow-blue-100/50">
        <div className="p-3 bg-white rounded-2xl text-blue-600 shadow-sm">
          <Info className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-blue-900">Условия для налогового вычета</h4>
          <p className="text-xs text-blue-700/80 leading-relaxed">
            Чтобы законно уменьшить НДС к уплате, вы должны получить от поставщика <strong>счет-фактуру</strong> 
            или <strong>УПД со статусом «1»</strong>. Если ваш поставщик работает на УСН без НДС, вычет по такой 
            сделке получить невозможно — вы заплатите НДС со всей выручки.
          </p>
        </div>
      </div>
    </div>
  );
}
