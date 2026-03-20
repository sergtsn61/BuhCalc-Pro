"use client";

import React, { useState, useMemo } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useSettingsStore } from '@/store/settingsStore';
import { calculateIPTaxes } from '@/lib/ip-tax-logic';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { NumberInput } from '@/components/ui/number-input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Calculator, 
  TrendingUp, 
  CalendarDays, 
  Info, 
  Wallet,
  ArrowRight,
  ShieldCheck,
  Download,
  Percent
} from 'lucide-react';
import { QuarterData } from '@/types/calculations';
import { cn } from '@/lib/utils';

export default function IPPage() {
  const { profile } = useSettingsStore();
  
  // Состояние доходов/расходов по кварталам
  const [quarters, setQuarters] = useState<QuarterData[]>([
    { quarter: 1, income: 150000, expenses: 20000, paidContributions: 0, paidTaxAdvance: 0 },
    { quarter: 2, income: 200000, expenses: 30000, paidContributions: 0, paidTaxAdvance: 0 },
    { quarter: 3, income: 180000, expenses: 25000, paidContributions: 0, paidTaxAdvance: 0 },
    { quarter: 4, income: 220000, expenses: 35000, paidContributions: 0, paidTaxAdvance: 0 },
  ]);

  const updateQuarter = (index: number, field: keyof QuarterData, value: number) => {
    const newQuarters = [...quarters];
    newQuarters[index] = { ...newQuarters[index], [field]: value };
    setQuarters(newQuarters);
  };

  // Выполнение расчетов
  const result = useMemo(() => {
    return calculateIPTaxes({
      taxSystem: profile.taxSystem as any,
      year: profile.year,
      quarters,
      hasEmployees: profile.hasEmployees
    });
  }, [profile, quarters]);

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8 pb-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
               <Badge variant="outline" className="border-primary text-primary font-bold">ИП</Badge>
               <Badge variant="secondary" className="font-bold">{profile.taxSystem === 'usn-6' ? 'УСН Доходы' : 'УСН Доходы-Расходы'}</Badge>
            </div>
            <h1 className="text-3xl font-black tracking-tight">Калькулятор налогов ИП</h1>
            <p className="text-muted-foreground">Расчет авансовых платежей и взносов на {profile.year} год.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-xl border-slate-200">
               <Download className="h-4 w-4 mr-2" /> Экспорт
            </Button>
            <Button className="rounded-xl shadow-lg shadow-primary/20">
               <Calculator className="h-4 w-4 mr-2" /> Пересчитать
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Левая колонка: Ввод данных */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="shadow-xl border-none overflow-hidden">
              <CardHeader className="bg-primary/5 border-b border-primary/10">
                <CardTitle className="text-lg flex items-center gap-2">
                   <Wallet className="h-5 w-5 text-primary" /> Поквартальный учет
                </CardTitle>
                <CardDescription>Введите ваши доходы и расходы для каждого периода</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Tabs defaultValue="q1" className="w-full">
                  <TabsList className="w-full justify-start rounded-none bg-transparent border-b h-14 p-0">
                    {['q1', 'q2', 'q3', 'q4'].map((q, idx) => (
                      <TabsTrigger 
                        key={q} 
                        value={q} 
                        className="rounded-none h-full px-8 font-bold data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-primary/5"
                      >
                        {idx + 1} Квартал
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  
                  {quarters.map((q, idx) => (
                    <TabsContent key={idx} value={`q${idx+1}`} className="p-8 space-y-6 animate-in fade-in duration-300">
                      <div className="grid md:grid-cols-2 gap-8">
                        <NumberInput 
                          label="Доходы за квартал" 
                          value={q.income} 
                          onChange={(val) => updateQuarter(idx, 'income', val)}
                        />
                        {profile.taxSystem === 'usn-15' && (
                          <NumberInput 
                            label="Расходы за квартал" 
                            value={q.expenses} 
                            onChange={(val) => updateQuarter(idx, 'expenses', val)}
                          />
                        )}
                      </div>
                      
                      <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-3">
                         <Info className="h-5 w-5 text-amber-600 mt-0.5" />
                         <div className="text-sm text-amber-800">
                            <p className="font-bold">Подсказка для {idx+1} квартала</p>
                            <p className="opacity-80">
                              {idx === 3 
                                ? "Итоговый расчет за год. Убедитесь, что все доходы за декабрь учтены." 
                                : `Срок оплаты аванса за этот период — до 28 числа месяца, следующего за кварталом.`}
                            </p>
                         </div>
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              </CardContent>
            </Card>

            <Card className="shadow-xl border-none">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                   <CalendarDays className="h-5 w-5 text-accent" /> График платежей
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {result.paymentSchedule.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "h-10 w-10 rounded-xl flex items-center justify-center font-bold text-xs",
                          item.type === 'tax' ? "bg-red-100 text-red-600" : 
                          item.type === 'advance' ? "bg-primary/10 text-primary" : "bg-emerald-100 text-emerald-600"
                        )}>
                          {item.date.split('.')[0]}<br/>{item.date.split('.')[1]}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-slate-800">{item.description}</p>
                          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">{item.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-slate-900">{item.amount.toLocaleString()} ₽</p>
                        <Badge variant="outline" className="text-[10px] h-4">Предстоит</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Правая колонка: Итоги */}
          <div className="space-y-6">
            <Card className="shadow-2xl border-none bg-primary text-primary-foreground overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <TrendingUp className="h-24 w-24" />
              </div>
              <CardHeader>
                <CardTitle className="text-primary-foreground/80 text-sm uppercase tracking-widest font-black">Итоговая нагрузка</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 relative">
                <div>
                  <h2 className="text-4xl font-black">{result.totalFiscalLoad.toLocaleString()} ₽</h2>
                  <p className="text-primary-foreground/60 text-xs mt-1">Всего налогов и взносов за год</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                  <div>
                    <p className="text-[10px] font-bold uppercase opacity-60">Эфф. ставка</p>
                    <p className="text-xl font-bold">{result.effectiveTaxRate.toFixed(1)}%</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase opacity-60">Доход за год</p>
                    <p className="text-xl font-bold">{(result.totalIncome / 1000).toFixed(0)}к ₽</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-xl border-none bg-white">
              <CardHeader>
                <CardTitle className="text-base">Детализация</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Налог ({profile.taxSystem === 'usn-6' ? '6%' : '15%'})</span>
                  <span className="font-bold">{result.totalCalculatedTax.toLocaleString()} ₽</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Фикс. взносы</span>
                  <span className="font-bold">{result.fixedContributions.toLocaleString()} ₽</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Доп. взнос (1%)</span>
                  <span className="font-bold text-emerald-600">{result.additionalPension.toLocaleString()} ₽</span>
                </div>
                {result.totalTaxDeduction > 0 && (
                  <div className="flex justify-between items-center text-sm p-2 bg-emerald-50 rounded-lg text-emerald-700">
                    <span className="flex items-center gap-1 font-medium"><ShieldCheck className="h-3 w-3" /> Вычет</span>
                    <span className="font-black">-{result.totalTaxDeduction.toLocaleString()} ₽</span>
                  </div>
                )}
                
                <div className="pt-4 border-t space-y-3">
                   <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <Percent className="h-4 w-4 text-primary" />
                      <div className="text-xs">
                        <p className="font-bold">Налоговая база</p>
                        <p className="text-muted-foreground">{result.taxBase.toLocaleString()} ₽</p>
                      </div>
                   </div>
                </div>
              </CardContent>
            </Card>

            <div className="p-6 bg-accent/5 rounded-3xl border border-accent/10 space-y-4">
              <h4 className="font-bold text-sm flex items-center gap-2">
                <Info className="h-4 w-4 text-accent" /> Особенности 2025
              </h4>
              <ul className="text-xs space-y-2 text-slate-600 list-disc pl-4">
                <li>Фиксированный взнос вырос до 53 658 ₽</li>
                <li>МРОТ составляет 22 440 ₽</li>
                <li>Вычет взносов по начислению (без факта оплаты)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
