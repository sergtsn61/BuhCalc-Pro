
"use client";

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useStore } from '@/lib/store';
import { calculateTaxes } from '@/lib/tax-logic';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Calculator, Trash2, Save, Info } from 'lucide-react';
import { TaxPeriod, QuarterData } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function TrackingPage() {
  const { profile, tracking, updateTracking, isLoaded } = useStore();
  const [activeTab, setActiveTab] = useState<TaxPeriod>('Q1');

  if (!isLoaded) return null;

  const getQuarterData = (period: TaxPeriod): QuarterData => {
    return tracking.find(q => q.period === period) || {
      period,
      year: 2024,
      revenue: 0,
      expenses: 0,
      ndsIncoming: 0,
      ndsOutgoing: 0,
      salaryFund: 0,
      employeeCount: 0,
      paidAdvances: 0,
      paidContributions: 0,
    };
  };

  const updateQuarterField = (period: TaxPeriod, field: keyof QuarterData, value: number) => {
    const existing = tracking.find(q => q.period === period);
    if (existing) {
      const updated = tracking.map(q => q.period === period ? { ...q, [field]: value } : q);
      updateTracking(updated);
    } else {
      const newData: QuarterData = {
        period,
        year: 2024,
        revenue: 0,
        expenses: 0,
        ndsIncoming: 0,
        ndsOutgoing: 0,
        salaryFund: 0,
        employeeCount: 0,
        paidAdvances: 0,
        paidContributions: 0,
        [field]: value
      };
      updateTracking([...tracking, newData]);
    }
  };

  const renderForm = (period: TaxPeriod) => {
    const data = getQuarterData(period);
    const result = calculateTaxes(profile, data);

    return (
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-6">
          <Card className="shadow-xl border-none">
            <CardHeader>
              <CardTitle>Финансовые показатели ({period})</CardTitle>
              <CardDescription>Введите данные за отчетный период</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Доходы (Выручка)</Label>
                  <Input 
                    type="number" 
                    value={data.revenue} 
                    onChange={(e) => updateQuarterField(period, 'revenue', Number(e.target.value))}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Расходы (для налогов)</Label>
                  <Input 
                    type="number" 
                    value={data.expenses} 
                    onChange={(e) => updateQuarterField(period, 'expenses', Number(e.target.value))}
                    className="rounded-xl"
                  />
                </div>
              </div>

              {profile.legalEntityType === 'OOO_NDS' && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>НДС Входящий</Label>
                    <Input 
                      type="number" 
                      value={data.ndsIncoming} 
                      onChange={(e) => updateQuarterField(period, 'ndsIncoming', Number(e.target.value))}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>НДС Исходящий</Label>
                    <Input 
                      type="number" 
                      value={data.ndsOutgoing} 
                      onChange={(e) => updateQuarterField(period, 'ndsOutgoing', Number(e.target.value))}
                      className="rounded-xl"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label>Фонд оплаты труда (ФОТ)</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger><Info className="h-4 w-4 text-muted-foreground" /></TooltipTrigger>
                      <TooltipContent>Сумма начисленных зарплат до вычета НДФЛ</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <Input 
                  type="number" 
                  value={data.salaryFund} 
                  onChange={(e) => updateQuarterField(period, 'salaryFund', Number(e.target.value))}
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-2">
                <Label>Уплаченные взносы за период</Label>
                <Input 
                  type="number" 
                  value={data.paidContributions} 
                  onChange={(e) => updateQuarterField(period, 'paidContributions', Number(e.target.value))}
                  className="rounded-xl"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="shadow-xl border-none bg-primary/5 border-primary/10">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-primary flex items-center gap-2">
                  <Calculator className="h-5 w-5" /> Расчет налогов
                </CardTitle>
                <Badge className="bg-primary text-primary-foreground">Предварительно</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                {result.breakdown.map((item, i) => (
                  <div key={i} className="flex justify-between items-start pb-4 border-b border-primary/10 last:border-0">
                    <div>
                      <p className="font-semibold text-sm">{item.label}</p>
                      <p className="text-xs text-muted-foreground font-mono mt-1">{item.formula}</p>
                    </div>
                    <p className="font-bold text-primary">{item.value.toLocaleString()} ₽</p>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t-2 border-primary/20 flex justify-between items-center">
                <p className="text-lg font-bold">Итого к уплате:</p>
                <p className="text-2xl font-black text-primary">{result.totalPayable.toLocaleString()} ₽</p>
              </div>

              <div className="space-y-3 pt-4">
                <h5 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Ближайшие дедлайны:</h5>
                <div className="bg-white/50 p-3 rounded-xl border border-primary/10 flex justify-between items-center">
                  <span className="text-sm">Подача декларации</span>
                  <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2 py-1 rounded">25.03.2025</span>
                </div>
                <div className="bg-white/50 p-3 rounded-xl border border-primary/10 flex justify-between items-center">
                  <span className="text-sm">Уплата налога</span>
                  <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2 py-1 rounded">28.03.2025</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  return (
    <AppLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Учет за 2024 год</h1>
          <p className="text-muted-foreground">Вносите данные поквартально для получения точных налоговых обязательств.</p>
        </div>

        <Tabs defaultValue="Q1" onValueChange={(val: any) => setActiveTab(val)}>
          <TabsList className="bg-muted p-1 rounded-2xl h-14 mb-8">
            <TabsTrigger value="Q1" className="rounded-xl px-8 h-full font-bold data-[state=active]:bg-primary data-[state=active]:text-white">1 Квартал</TabsTrigger>
            <TabsTrigger value="Q2" className="rounded-xl px-8 h-full font-bold data-[state=active]:bg-primary data-[state=active]:text-white">2 Квартал</TabsTrigger>
            <TabsTrigger value="Q3" className="rounded-xl px-8 h-full font-bold data-[state=active]:bg-primary data-[state=active]:text-white">3 Квартал</TabsTrigger>
            <TabsTrigger value="Q4" className="rounded-xl px-8 h-full font-bold data-[state=active]:bg-primary data-[state=active]:text-white">4 Квартал</TabsTrigger>
          </TabsList>
          
          <TabsContent value="Q1">{renderForm('Q1')}</TabsContent>
          <TabsContent value="Q2">{renderForm('Q2')}</TabsContent>
          <TabsContent value="Q3">{renderForm('Q3')}</TabsContent>
          <TabsContent value="Q4">{renderForm('Q4')}</TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
