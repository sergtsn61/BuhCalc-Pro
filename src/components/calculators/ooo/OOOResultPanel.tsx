"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  PieChart, 
  Info, 
  CheckCircle2, 
  TrendingDown, 
  Wallet,
  Calculator
} from 'lucide-react';
import { OOOUSNResult } from '@/types/calculations';
import { cn } from '@/lib/utils';

interface OOOResultPanelProps {
  results: OOOUSNResult | null;
  taxSystem: string;
}

export function OOOResultPanel({ results, taxSystem }: OOOResultPanelProps) {
  if (!results) return null;

  const Item = ({ label, value, isNegative = false, isBold = false, hint }: any) => (
    <div className="flex justify-between items-center py-1">
      <div className="flex items-center gap-1.5 group">
        <span className={cn("text-sm", isBold ? "font-bold text-slate-800" : "text-muted-foreground")}>{label}</span>
        {hint && (
          <div className="relative">
            <Info className="h-3 w-3 text-slate-300 group-hover:text-primary transition-colors cursor-help" />
          </div>
        )}
      </div>
      <span className={cn("text-sm font-bold tabular-nums", isNegative ? "text-emerald-600" : "text-slate-900")}>
        {isNegative ? '− ' : ''}{value.toLocaleString()} ₽
      </span>
    </div>
  );

  return (
    <div className="space-y-6">
      <Card className="shadow-xl border-none">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" /> Расчет налогов и взносов
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Блок УСН */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Налог УСН</h3>
            <div className="pl-4 border-l-2 border-primary/20 space-y-1">
              <Item label="Доходы (год)" value={results.totalIncome} />
              {taxSystem === 'usn-15' && <Item label="Расходы" value={results.totalExpenses} />}
              <Item label="Исчисленный налог" value={results.calculatedTax} />
              {taxSystem === 'usn-6' && (
                <Item label="Вычет взносов (макс 50%)" value={results.actualDeduction} isNegative />
              )}
              <div className="pt-2 border-t border-dashed mt-2">
                <Item label="Итого УСН к уплате" value={results.usnTax} isBold />
              </div>
              {results.useMinTax && (
                <Badge variant="outline" className="mt-2 text-[9px] text-amber-600 border-amber-200 bg-amber-50">
                   Применен минимальный налог (1%)
                </Badge>
              )}
            </div>
          </div>

          {/* Блок Зарплаты */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Зарплатные налоги (ФОТ)</h3>
            <div className="pl-4 border-l-2 border-emerald-200 space-y-1">
              <Item label="Общий ФОТ" value={results.totalSalary} />
              <Item label="НДФЛ (удержание)" value={results.totalNDFL} />
              <Item label="Страховые взносы" value={results.totalContributions} />
            </div>
          </div>

          {/* Итоговая карточка */}
          <div className="pt-6 border-t">
            <div className="bg-slate-900 rounded-3xl p-6 text-white">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-[10px] font-bold uppercase text-white/40 mb-1">Общая фискальная нагрузка</p>
                  <p className="text-3xl font-black">{results.totalPayments.toLocaleString()} ₽</p>
                </div>
                <div className="text-right">
                  <Badge className="bg-emerald-500 text-white border-none font-black px-3 py-1 text-base rounded-xl">
                    {results.effectiveRate.toFixed(1)}%
                  </Badge>
                  <p className="text-[10px] font-bold uppercase text-white/40 mt-1">от дохода</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-xl border-none bg-white">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
             <Wallet className="h-4 w-4 text-emerald-500" /> Чистая прибыль (оценка)
          </CardTitle>
        </CardHeader>
        <CardContent>
           <div className="text-2xl font-black text-slate-900">
             {(results.totalIncome - results.totalExpenses - results.totalSalaryExpenses - results.usnTax).toLocaleString()} ₽
           </div>
           <p className="text-[10px] text-muted-foreground mt-1 uppercase font-bold">После всех налогов и затрат</p>
        </CardContent>
      </Card>
    </div>
  );
}
