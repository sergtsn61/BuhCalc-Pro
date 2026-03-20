
"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { BarChart3, CheckCircle2, Info, Landmark } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IPCalculationResult } from '@/types/calculations';

interface IPResultPanelProps {
  results: IPCalculationResult | null;
}

export function IPResultPanel({ results }: IPResultPanelProps) {
  if (!results) return null;

  const Row = ({ label, value, hint, isTotal = false, isNegative = false, isFinal = false, formula }: {
    label: string;
    value: number;
    hint: string;
    isTotal?: boolean;
    isNegative?: boolean;
    isFinal?: boolean;
    formula?: string;
  }) => (
    <div className={cn(
      "flex justify-between items-center group transition-all duration-300",
      isTotal && "pt-2 mt-2 border-t border-dashed",
      isFinal && "pt-1"
    )}>
      <div className="flex items-center gap-2">
        <span className={cn(
          "text-sm transition-colors",
          isTotal ? "font-bold text-slate-800" : "text-muted-foreground group-hover:text-slate-600"
        )}>
          {label}
        </span>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className="h-3.5 w-3.5 text-slate-300 hover:text-primary cursor-help transition-colors" />
            </TooltipTrigger>
            <TooltipContent className="max-w-[240px] text-[10px] leading-relaxed p-4 space-y-2">
              <p className="font-bold border-b pb-1">Что это?</p>
              <p>{hint}</p>
              {formula && (
                <div className="mt-2 bg-slate-100 p-2 rounded font-mono text-[9px] text-primary">
                  <p className="font-black mb-1">Формула:</p>
                  {formula}
                </div>
              )}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <div className="flex items-center gap-2">
        <span className={cn(
          "font-bold tabular-nums transition-all duration-500",
          isNegative ? "text-emerald-600" : isFinal ? "text-primary text-xl" : "text-slate-900",
          isFinal && "text-2xl font-black"
        )}>
          {isNegative ? '− ' : ''}{value.toLocaleString()} ₽
        </span>
        {isFinal && <CheckCircle2 className="h-5 w-5 text-emerald-500 animate-in fade-in zoom-in duration-700" />}
      </div>
    </div>
  );

  return (
    <Card className="shadow-xl border-none overflow-hidden animate-in fade-in slide-in-from-right-4 duration-500">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" /> Результаты расчёта
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Налог УСН Section */}
        <div className="space-y-4">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
            📊 Налог УСН
          </h3>
          <div className="space-y-3.5 pl-4 border-l-2 border-primary/10">
            <Row 
              label="Доходы за год" 
              value={results.totalIncome} 
              hint="Суммарная выручка ИП за все отчетные периоды (кварталы) текущего года." 
              formula="Σ(Выручка Q1..Q4)"
            />
            <Row 
              label="Налоговая база" 
              value={results.taxBase} 
              hint="Сумма, с которой исчисляется налог. На УСН 6% это весь доход, на УСН 15% — доходы за вычетом расходов." 
              formula={results.totalExpenses > 0 ? "Доходы - Расходы" : "Весь доход"}
            />
            <Row 
              label="Начисленный налог" 
              value={results.calculatedTax} 
              hint="Сумма налога, рассчитанная по ставке до применения налоговых вычетов." 
              formula="База × Ставка %"
            />
            {results.taxDeduction > 0 && (
              <Row 
                label="Вычет (взносы)" 
                value={results.taxDeduction} 
                hint="Сумма страховых взносов, на которую можно законно уменьшить налог (до 100% для ИП без сотрудников)." 
                formula="min(Налог, Взносы)"
                isNegative 
              />
            )}
            <div className="pt-2">
              <Row 
                label="Налог к уплате" 
                value={results.taxToPay} 
                hint="Итоговая сумма налога УСН, подлежащая перечислению в бюджет за текущий год." 
                formula="Налог - Вычет"
                isTotal 
                isFinal 
              />
            </div>
          </div>
        </div>

        {/* Страховые взносы Section */}
        <div className="space-y-4">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
            💰 Страховые взносы
          </h3>
          <div className="space-y-3.5 pl-4 border-l-2 border-emerald-100">
            <Row 
              label="Фиксированные" 
              value={results.fixedContributions} 
              hint="Обязательный ежегодный платеж за себя на пенсионное и медицинское страхование (53 658 ₽ в 2025 году)." 
              formula="Установлено законом (ФЗ №..)"
            />
            <Row 
              label="1% сверх 300 000" 
              value={results.additionalPension} 
              hint="Дополнительный пенсионный взнос, который платится с доходов, превышающих лимит в 300 000 ₽." 
              formula="(Доход - 300к) × 1%"
            />
            <Row 
              label="Итого взносов" 
              value={results.totalContributions} 
              hint="Общая сумма страховых взносов ИП за год (фиксированные + 1%)." 
              formula="Фикс + 1%"
              isTotal 
            />
          </div>
        </div>

        {/* Final Summary Card-like Section */}
        <div className="pt-8 border-t-2 border-slate-50">
          <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-2xl shadow-slate-200">
            <div className="flex items-center justify-between mb-6">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase text-white/40 tracking-widest">Общая нагрузка</p>
                <p className="text-3xl font-black tracking-tight text-white animate-in slide-in-from-bottom-2 duration-700">
                  {results.totalPayments.toLocaleString()} ₽
                </p>
              </div>
              <div className="text-right space-y-2">
                <p className="text-[10px] font-black uppercase text-white/40 tracking-widest">Эфф. ставка</p>
                <Badge className="text-lg font-black bg-emerald-500 hover:bg-emerald-500 text-white border-none px-4 py-1.5 rounded-2xl shadow-lg shadow-emerald-500/20">
                  {results.effectiveRate.toFixed(1)}%
                </Badge>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
              <div className="space-y-1">
                <p className="text-[10px] text-white/40 font-bold uppercase">Чистая прибыль</p>
                <p className="text-sm font-bold text-emerald-400">
                  {(results.totalIncome - results.totalPayments).toLocaleString()} ₽
                </p>
              </div>
              <div className="space-y-1 text-right">
                <div className="flex items-center justify-end gap-1 text-[10px] text-white/40 font-bold uppercase">
                  <Landmark className="h-3 w-3" />
                  <span>ЕНС 2025</span>
                </div>
                <p className="text-sm font-bold text-white/80">Оплата через ЕНП</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
