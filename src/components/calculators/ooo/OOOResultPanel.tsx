
"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { 
  Calculator, 
  Info, 
  CheckCircle2, 
  Calendar,
  ChevronRight,
  BookOpen
} from 'lucide-react';
import { OOOUSNResult } from '@/types/calculations';
import { cn } from '@/lib/utils';

interface OOOResultPanelProps {
  results: OOOUSNResult | null;
  taxSystem: string;
}

export function OOOResultPanel({ results, taxSystem }: OOOResultPanelProps) {
  if (!results) return null;

  const Row = ({ label, value, hint, formula, isTotal = false, isNegative = false, isFinal = false }: any) => (
    <div className={cn(
      "flex justify-between items-center group transition-all duration-300 py-1.5",
      isTotal && "pt-3 mt-2 border-t border-dashed border-slate-200",
      isFinal && "pt-1"
    )}>
      <div className="flex items-center gap-2">
        <span className={cn(
          "text-sm",
          isTotal ? "font-bold text-slate-800" : "text-muted-foreground group-hover:text-slate-600"
        )}>
          {label}
        </span>
        {hint && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="h-3.5 w-3.5 text-slate-300 hover:text-primary cursor-help" />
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
        )}
      </div>
      <div className="flex items-center gap-2">
        <span className={cn(
          "font-bold tabular-nums",
          isNegative ? "text-emerald-600" : isFinal ? "text-primary text-2xl font-black" : "text-slate-900"
        )}>
          {isNegative ? '− ' : ''}{value.toLocaleString()} ₽
        </span>
        {isFinal && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-500">
      <Card className="shadow-xl border-none">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" /> Детализация расчётов
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Секция УСН */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
              📂 Налог УСН
            </h3>
            <div className="pl-4 border-l-2 border-primary/10 space-y-1">
              <Row 
                label="Доходы (год)" 
                value={results.totalIncome} 
                hint="Суммарная выручка ООО нарастающим итогом." 
                formula="Σ(Выручка Q1..Q4)"
              />
              {taxSystem === 'usn-15' && (
                <Row 
                  label="Всего расходов" 
                  value={results.totalExpenses + results.totalSalaryExpenses} 
                  hint="Включая операционные затраты, зарплаты и взносы." 
                  formula="Оп. расходы + ФОТ + Взносы"
                />
              )}
              <Row 
                label="Налоговая база" 
                value={results.taxBase} 
                hint="Сумма, с которой исчисляется налог по ставке режима." 
                formula={taxSystem === 'usn-6' ? "Доходы" : "Доходы - Расходы"}
              />
              <Row 
                label="Начисленный налог" 
                value={results.calculatedTax} 
                hint="Налог до применения страховых вычетов." 
                formula="База × Ставка %"
              />
              {taxSystem === 'usn-6' && (
                <Row 
                  label="Вычет взносов (макс. 50%)" 
                  value={results.actualDeduction} 
                  hint="Сумма уплаченных страховых взносов, на которую уменьшается налог (но не более чем на 50% для ООО)." 
                  formula="min(Налог × 50%, Уплач. взносы)"
                  isNegative 
                />
              )}
              <div className="pt-2">
                <Row 
                  label="Итого налог УСН" 
                  value={results.usnTax} 
                  hint="Сумма налога к уплате за год после всех вычетов." 
                  formula="Начисл. налог - Вычет"
                  isTotal 
                  isFinal 
                />
              </div>
            </div>
          </div>

          {/* Секция Зарплаты */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
              👥 Зарплатные обязательства
            </h3>
            <div className="pl-4 border-l-2 border-emerald-100 space-y-1">
              <Row label="Фонд оплаты труда" value={results.totalSalary} hint="Общая сумма начисленных окладов (gross)." />
              <Row label="Удержано НДФЛ" value={results.totalNDFL} hint="Подоходный налог, который организация удерживает и платит за сотрудников." formula="ФОТ × 13% (прогр. шкала)" />
              <Row label="Страховые взносы" value={results.totalContributions} hint="Взносы на пенсионное, медицинское и соц. страхование, уплачиваемые работодателем." formula="ФОТ × 30% (или 15% МСП)" />
              <Row label="Общие расходы на ФОТ" value={results.totalSalaryExpenses} hint="Зарплата + Страховые взносы. Реальная стоимость штата для компании." formula="Зарплата + Взносы" isTotal />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-start gap-3">
        <BookOpen className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
        <p className="text-[10px] text-amber-700 leading-relaxed font-medium italic">
          <strong>Важно:</strong> для ООО вычет взносов из налога УСН возможен только в размере 50%. В отличие от ИП без сотрудников, организации всегда обязаны платить минимум половину начисленного налога.
        </p>
      </div>

      {/* График платежей */}
      <Card className="shadow-xl border-none overflow-hidden bg-slate-900 text-white rounded-3xl">
        <CardHeader className="p-6 pb-2">
           <CardTitle className="text-base flex items-center gap-2 text-white">
             <Calendar className="h-5 w-5 text-emerald-400" /> График авансов
           </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-2">
           <div className="space-y-4">
              {results.quarterAdvances.map((adv, i) => (
                <div key={i} className="flex justify-between items-center group cursor-default py-2 border-b border-white/5 last:border-0">
                   <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-xl bg-white/5 flex items-center justify-center text-[10px] font-bold group-hover:bg-primary/20 transition-colors">
                        Q{adv.quarter}
                      </div>
                      <div>
                        <p className="text-xs font-bold">{adv.quarter === 4 ? 'Годовой налог' : `Аванс ${adv.quarter} кв.`}</p>
                        <p className="text-[9px] text-white/30 uppercase font-bold">Срок: 28.{((adv.quarter * 3 + 1) % 12 || 12).toString().padStart(2, '0')}</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-3">
                      <span className="font-black text-sm">{adv.advanceToPay.toLocaleString()} ₽</span>
                      <ChevronRight className="h-4 w-4 text-white/10 group-hover:text-emerald-400 transition-all" />
                   </div>
                </div>
              ))}
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
