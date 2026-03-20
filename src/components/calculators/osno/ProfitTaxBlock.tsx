
"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { OOONDSResult } from '@/types/calculations';
import { TrendingUp, AlertCircle, Building, Landmark, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface ProfitTaxBlockProps {
  results: OOONDSResult | null;
}

export function ProfitTaxBlock({ results }: ProfitTaxBlockProps) {
  if (!results) return null;

  const isLoss = results.profit <= 0;

  const CalculationRow = ({ label, value, sub, isNegative = false, isResult = false, indent = false }: any) => (
    <div className={cn(
      "flex justify-between items-center py-3 border-b border-slate-50 last:border-0",
      indent && "pl-6 border-l-2 border-slate-100 ml-2",
      isResult && "mt-2 pt-4 border-t-2 border-slate-200"
    )}>
      <div>
        <p className={cn("text-sm font-medium", isResult ? "text-slate-900" : "text-slate-600")}>{label}</p>
        {sub && <p className="text-[10px] text-slate-400 font-mono italic">{sub}</p>}
      </div>
      <p className={cn(
        "font-black tabular-nums",
        isNegative ? "text-red-500" : isResult ? "text-lg text-emerald-600" : "text-slate-900"
      )}>
        {isNegative ? '− ' : ''}{Math.round(value).toLocaleString()} ₽
      </p>
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {isLoss && (
        <Alert variant="destructive" className="rounded-3xl border-2">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Зафиксирован налоговый убыток</AlertTitle>
          <AlertDescription>
            Расходы превысили доходы. Налог на прибыль в этом периоде равен 0 ₽. Убыток можно перенести на будущие периоды для уменьшения налоговой базы.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 shadow-xl border-none overflow-hidden">
          <CardHeader className="bg-emerald-500/5 border-b py-4">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-500" /> Дерево расчёта прибыли
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-1">
              <CalculationRow label="Доходы (Выручка без НДС)" value={results.revenue} sub="Чистый оборот компании" />
              <CalculationRow label="Операционные расходы" value={results.expenses - results.totalSalary - results.totalContributions} sub="Закупки и услуги без НДС" isNegative />
              <CalculationRow label="Фонд оплаты труда" value={results.totalSalary} sub="Начисленные оклады сотрудников" isNegative indent />
              <CalculationRow label="Страховые взносы" value={results.totalContributions} sub="ПФР, ОМС, ФСС за сотрудников" isNegative indent />
              
              <CalculationRow 
                label="Налоговая база (Прибыль)" 
                value={results.profit} 
                sub="Доходы - Расходы" 
                isResult 
              />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="shadow-xl border-none">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-400">Распределение налога</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-xl shadow-sm"><Landmark className="h-4 w-4 text-blue-600" /></div>
                  <span className="text-xs font-bold text-slate-600">Федеральный (3%)</span>
                </div>
                <span className="font-black">{Math.round(results.profitTaxFederal).toLocaleString()} ₽</span>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-xl shadow-sm"><Building className="h-4 w-4 text-orange-600" /></div>
                  <span className="text-xs font-bold text-slate-600">Региональный (17%)</span>
                </div>
                <span className="font-black">{Math.round(results.profitTaxRegional).toLocaleString()} ₽</span>
              </div>
              <div className="pt-2 border-t border-dashed flex justify-between items-center">
                <span className="text-sm font-black text-slate-900">ИТОГО НАЛОГ 20%</span>
                <span className="text-xl font-black text-primary">{Math.round(results.profitTax).toLocaleString()} ₽</span>
              </div>
            </CardContent>
          </Card>

          <div className="p-5 bg-slate-900 rounded-[2rem] text-white">
            <div className="flex items-center gap-3 mb-4">
              <Wallet className="h-5 w-5 text-emerald-400" />
              <span className="text-xs font-black uppercase tracking-widest opacity-60">Чистая прибыль</span>
            </div>
            <p className="text-3xl font-black">{Math.round(results.netProfit).toLocaleString()} ₽</p>
            <p className="text-[10px] opacity-40 mt-2 italic">Средства, доступные для реинвестирования или выплаты дивидендов</p>
          </div>
        </div>
      </div>
    </div>
  );
}
