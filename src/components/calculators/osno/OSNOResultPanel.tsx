"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { OOONDSResult } from '@/types/calculations';
import { 
  Calculator, 
  ShieldCheck, 
  TrendingUp, 
  Info, 
  Building,
  Wallet,
  Receipt,
  ArrowRight
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface OSNOResultPanelProps {
  results: OOONDSResult | null;
}

export function OSNOResultPanel({ results }: OSNOResultPanelProps) {
  if (!results) return null;

  const Row = ({ label, value, hint, isNegative = false, color = "text-slate-900" }: any) => (
    <div className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0 group">
      <div className="flex items-center gap-2">
        <span className="text-sm text-slate-500 group-hover:text-slate-700 transition-colors">{label}</span>
        {hint && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger><Info className="h-3.5 w-3.5 text-slate-300 hover:text-primary transition-colors" /></TooltipTrigger>
              <TooltipContent className="max-w-[200px] text-xs">{hint}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>
      <span className={`font-bold tabular-nums ${isNegative ? 'text-emerald-600' : color}`}>
        {isNegative ? '− ' : ''}{Math.round(value).toLocaleString()} ₽
      </span>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Секция НДС */}
        <Card className="shadow-xl border-none overflow-hidden">
          <CardHeader className="bg-primary/5 border-b py-4">
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" /> Расчёт НДС
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-1">
            <Row label="Исходящий НДС (с продаж)" value={results.ndsFromSales} hint="Начислен на выручку по ставке 20% (в т.ч.)" />
            <Row label="Входящий НДС (к вычету)" value={results.ndsFromPurchases} hint="Уплачен поставщикам, уменьшает налог в бюджет" isNegative />
            <div className="pt-4 mt-2 border-t-2 border-primary/10 flex justify-between items-center">
              <span className="font-black text-slate-900 uppercase text-xs tracking-widest">Итого НДС к уплате</span>
              <span className="text-2xl font-black text-primary">{Math.round(results.ndsToPay).toLocaleString()} ₽</span>
            </div>
          </CardContent>
        </Card>

        {/* Секция Прибыль */}
        <Card className="shadow-xl border-none overflow-hidden">
          <CardHeader className="bg-emerald-500/5 border-b py-4">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-500" /> Налог на прибыль
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-1">
            <Row label="Налоговая база (прибыль)" value={results.profit} hint="Доходы минус Расходы (без НДС)" />
            <Row label="Федеральный бюджет (3%)" value={results.profitTaxFederal} />
            <Row label="Региональный бюджет (17%)" value={results.profitTaxRegional} />
            <div className="pt-4 mt-2 border-t-2 border-emerald-500/10 flex justify-between items-center">
              <span className="font-black text-slate-900 uppercase text-xs tracking-widest">Итого налог на прибыль</span>
              <span className="text-2xl font-black text-emerald-600">{Math.round(results.profitTax).toLocaleString()} ₽</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Итоговая сводка */}
      <Card className="bg-slate-900 text-white rounded-[2.5rem] border-none shadow-2xl overflow-hidden">
        <CardContent className="p-8 md:p-12">
          <div className="flex flex-col md:flex-row justify-between items-start gap-12">
            <div className="space-y-8 flex-1 w-full">
              <div>
                <p className="text-[10px] font-black uppercase text-white/40 tracking-[0.3em] mb-2">Всего налогов и взносов</p>
                <div className="flex items-baseline gap-4">
                  <h2 className="text-5xl md:text-6xl font-black text-white">{Math.round(results.totalTaxes).toLocaleString()} ₽</h2>
                  <Badge className="bg-emerald-500 text-white border-none font-bold text-lg px-4 py-1 rounded-2xl">
                    {results.effectiveRate.toFixed(1)}%
                  </Badge>
                </div>
                <p className="text-white/40 text-sm mt-2 font-medium italic">Эффективная фискальная нагрузка на оборот</p>
              </div>

              <div className="grid grid-cols-2 gap-8 pt-8 border-t border-white/10">
                <div className="space-y-1">
                  <p className="text-[10px] text-white/30 font-black uppercase tracking-widest">Чистая прибыль</p>
                  <p className="text-2xl font-black text-emerald-400">{Math.round(results.netProfit).toLocaleString()} ₽</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-white/30 font-black uppercase tracking-widest">Зарплатный фонд</p>
                  <p className="text-2xl font-black text-white/90">{Math.round(results.totalSalary).toLocaleString()} ₽</p>
                </div>
              </div>
            </div>

            <div className="w-full md:w-[380px] bg-white/5 p-8 rounded-[2rem] border border-white/10 space-y-6 backdrop-blur-md">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-emerald-500/20 rounded-xl">
                  <Wallet className="h-5 w-5 text-emerald-400" />
                </div>
                <span className="text-sm font-black uppercase tracking-widest text-white/80">К выплате дивидендов</span>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <p className="text-[10px] text-white/40 font-bold uppercase">На руки учредителям</p>
                    <p className="text-3xl font-black text-white">{Math.round(results.dividendsNet).toLocaleString()} ₽</p>
                  </div>
                </div>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-white/40">Налог НДФЛ (13%)</span>
                    <span className="text-red-400">-{Math.round(results.dividendsNDFL).toLocaleString()} ₽</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-white/40">До НДФЛ</span>
                    <span className="text-white/60">{Math.round(results.dividendsBeforeNDFL).toLocaleString()} ₽</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-amber-500/10 rounded-2xl border border-amber-500/20 flex items-start gap-3">
                <Info className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-amber-200/70 leading-relaxed font-medium">
                  Расчёт дивидендов возможен при наличии прибыли по данным бухучёта и отсутствии непокрытого убытка.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* График платежей */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold flex items-center gap-2 ml-2">
          <Receipt className="h-5 w-5 text-primary" /> Предстоящие платежи
        </h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.paymentSchedule.slice(0, 6).map((item, idx) => (
            <div key={idx} className="group p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-primary/20 transition-all flex justify-between items-center">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{item.date}</p>
                <p className="text-xs font-bold text-slate-700 group-hover:text-primary transition-colors">{item.description}</p>
              </div>
              <div className="text-right">
                <p className="font-black text-slate-900">{Math.round(item.amount).toLocaleString()} ₽</p>
                <ArrowRight className="h-3 w-3 text-slate-200 ml-auto mt-1 group-hover:text-primary transition-all group-hover:translate-x-1" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
