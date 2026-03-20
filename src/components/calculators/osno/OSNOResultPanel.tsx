"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { OOONDSResult } from '@/types/calculations';
import { Calculator, ShieldCheck, TrendingUp, Info, Building } from 'lucide-react';

interface OSNOResultPanelProps {
  results: OOONDSResult | null;
}

export function OSNOResultPanel({ results }: OSNOResultPanelProps) {
  if (!results) return null;

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="shadow-xl border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" /> Расчет НДС (20%)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Исходящий НДС (с продаж)</span>
              <span className="font-bold">{results.ndsFromSales.toLocaleString()} ₽</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Входящий НДС (к вычету)</span>
              <span className="font-bold text-emerald-600">-{results.ndsFromPurchases.toLocaleString()} ₽</span>
            </div>
            <div className="pt-2 border-t flex justify-between items-center">
              <span className="font-bold">Итого НДС к уплате</span>
              <span className="text-xl font-black text-primary">{results.ndsToPay.toLocaleString()} ₽</span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-xl border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-500" /> Налог на прибыль (20%)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Налоговая база (прибыль)</span>
              <span className="font-bold">{results.profit.toLocaleString()} ₽</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Федеральный бюджет (3%)</span>
              <span className="font-bold">{results.profitTaxFederal.toLocaleString()} ₽</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Региональный бюджет (17%)</span>
              <span className="font-bold">{results.profitTaxRegional.toLocaleString()} ₽</span>
            </div>
            <div className="pt-2 border-t flex justify-between items-center">
              <span className="font-bold">Всего налог на прибыль</span>
              <span className="text-xl font-black text-emerald-600">{results.profitTax.toLocaleString()} ₽</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-slate-900 text-white rounded-[2rem] border-none shadow-2xl overflow-hidden">
        <CardContent className="p-8">
          <div className="flex flex-col md:flex-row justify-between gap-8">
            <div className="space-y-6 flex-1">
              <div>
                <p className="text-[10px] font-black uppercase text-white/40 tracking-widest mb-1">Чистая прибыль за год</p>
                <h2 className="text-4xl font-black text-emerald-400">{results.netProfit.toLocaleString()} ₽</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-bold text-white/30 uppercase">Эфф. ставка</p>
                  <Badge className="bg-emerald-500/20 text-emerald-400 border-none font-black">{results.effectiveRate.toFixed(1)}%</Badge>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-white/30 uppercase">Всего налогов</p>
                  <p className="font-black text-white/90">{results.totalTaxes.toLocaleString()} ₽</p>
                </div>
              </div>
            </div>

            <div className="flex-1 bg-white/5 p-6 rounded-3xl border border-white/10 space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Building className="h-4 w-4 text-emerald-400" />
                <span className="text-xs font-bold uppercase tracking-tight text-white/60">К выплате дивидендов</span>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-[10px] text-white/40 font-bold">НА РУКИ (ПОСЛЕ НДФЛ 13%)</p>
                  <p className="text-2xl font-black text-white">{results.dividendsNet.toLocaleString()} ₽</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-white/40 font-bold">НДФЛ 13%</p>
                  <p className="text-sm font-bold text-red-400">{results.dividendsNDFL.toLocaleString()} ₽</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
