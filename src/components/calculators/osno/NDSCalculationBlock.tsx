
"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, Info, Calendar } from 'lucide-react';
import { OOONDSResult } from '@/types/calculations';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface NDSCalculationBlockProps {
  results: OOONDSResult | null;
}

export function NDSCalculationBlock({ results }: NDSCalculationBlockProps) {
  if (!results) return null;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <Card className="shadow-xl border-none">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Механика расчёта НДС (20%)</CardTitle>
              <CardDescription>Расчёт налога «в том числе» по формуле: Сумма × 20/120</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow>
                <TableHead>Квартал</TableHead>
                <TableHead className="text-right">Исходящий (с продаж)</TableHead>
                <TableHead className="text-right">Входящий (к вычету)</TableHead>
                <TableHead className="text-right font-bold">НДС к уплате</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.quarterResults.map((q) => (
                <TableRow key={q.quarter}>
                  <TableCell className="font-bold">{q.quarter} Квартал</TableCell>
                  <TableCell className="text-right">{Math.round(q.ndsMonthly.reduce((a,b)=>a+b, 0) * 2).toLocaleString()} ₽</TableCell>
                  <TableCell className="text-right text-emerald-600">
                    {/* Упрощенная демонстрация вычета для визуализации */}
                    —
                  </TableCell>
                  <TableCell className="text-right font-black text-primary">
                    {Math.round(q.nds).toLocaleString()} ₽
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="bg-slate-900 text-white hover:bg-slate-800">
                <TableCell className="font-black uppercase text-[10px] tracking-widest">Итого за год</TableCell>
                <TableCell className="text-right font-bold">{Math.round(results.ndsFromSales).toLocaleString()} ₽</TableCell>
                <TableCell className="text-right font-bold text-emerald-400">-{Math.round(results.ndsFromPurchases).toLocaleString()} ₽</TableCell>
                <TableCell className="text-right font-black text-lg text-primary-foreground">{Math.round(results.ndsToPay).toLocaleString()} ₽</TableCell>
              </TableRow>
            </TableBody>
          </Table>

          <div className="mt-8 p-6 bg-primary/5 rounded-3xl border border-primary/10">
            <h4 className="font-bold text-sm mb-4 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" /> Правило уплаты 1/3 (ежемесячно)
            </h4>
            <div className="grid md:grid-cols-3 gap-4">
              {results.paymentSchedule.filter(p => p.description.includes('НДС')).slice(0, 3).map((p, i) => (
                <div key={i} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1">{p.date}</p>
                  <p className="text-sm font-black text-slate-900">{p.amount.toLocaleString()} ₽</p>
                  <p className="text-[9px] text-muted-foreground mt-1">Платёж {i+1}/3 за квартал</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-2xl border border-blue-100">
        <Info className="h-5 w-5 text-blue-500 shrink-0" />
        <p className="text-[11px] text-blue-700 leading-relaxed">
          <strong>Важно:</strong> Сумма НДС к уплате может быть уменьшена на сумму входящего НДС только при наличии корректно оформленных счетов-фактур от поставщиков, работающих на ОСНО. Если ваш поставщик на УСН, вычет по таким закупкам невозможен.
        </p>
      </div>
    </div>
  );
}
