"use client";

import React, { useMemo } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useStore } from '@/lib/store';
import { calculateIPUSN6, calculateIPUSN15 } from '@/utils/tax/ipTax';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { NumberInput } from '@/components/ui/number-input';
import { 
  User, 
  BarChart3, 
  Wallet, 
  CalendarDays, 
  ArrowUpRight, 
  ShieldCheck, 
  Info,
  CheckCircle2,
  Clock,
  Circle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { QuarterData, TaxPeriod } from '@/lib/types';

export default function IPPage() {
  const { profile, tracking, updateProfile, updateTracking, isLoaded } = useStore();

  const currentTracking = useMemo(() => {
    const periods: TaxPeriod[] = ['Q1', 'Q2', 'Q3', 'Q4'];
    return periods.map(p => {
      const existing = tracking.find(t => t.period === p);
      return existing || {
        period: p,
        year: 2025,
        revenue: 0,
        expenses: 0,
        paidContributions: 0,
        ndsIncoming: 0,
        ndsOutgoing: 0,
        salaryFund: 0,
        employeeCount: 0,
        paidAdvances: 0
      };
    });
  }, [tracking]);

  const updateQuarterData = (period: TaxPeriod, field: keyof QuarterData, value: number) => {
    const newTracking = [...currentTracking];
    const index = newTracking.findIndex(t => t.period === period);
    newTracking[index] = { ...newTracking[index], [field]: value };
    updateTracking(newTracking);
  };

  const results = useMemo(() => {
    if (!isLoaded) return null;
    
    // Подготовка входа для калькулятора
    const inputQuarters = currentTracking.map((t, idx) => ({
      quarter: (idx + 1) as 1 | 2 | 3 | 4,
      income: t.revenue,
      expenses: t.expenses,
      paidContributions: t.paidContributions,
      paidTaxAdvance: t.paidAdvances || 0
    }));

    const input = {
      taxSystem: profile.taxSystem as any,
      year: profile.year,
      quarters: inputQuarters,
      hasEmployees: profile.hasEmployees
    };

    if (profile.taxSystem === 'usn-15') {
      return calculateIPUSN15(input);
    }
    return calculateIPUSN6(input);
  }, [profile, currentTracking, isLoaded]);

  if (!isLoaded) return null;

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-8 pb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-primary/10 p-3 rounded-2xl">
              <User className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight">Калькулятор ИП</h1>
              <p className="text-muted-foreground">Расчет налогов УСН и страховых взносов за 2025 год</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border shadow-sm">
            <div className="flex items-center gap-2 px-3 border-r">
               <Label className="text-xs font-bold uppercase text-slate-400">Система</Label>
               <Select 
                 value={profile.taxSystem} 
                 onValueChange={(val: any) => updateProfile({ taxSystem: val, usnType: val === 'usn-6' ? 'income' : 'income_expense' })}
               >
                 <SelectTrigger className="w-40 border-none shadow-none font-bold h-8 focus:ring-0">
                   <SelectValue />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="usn-6">УСН 6%</SelectItem>
                   <SelectItem value="usn-15">УСН 15%</SelectItem>
                 </SelectContent>
               </Select>
            </div>
            <div className="flex items-center gap-3 px-3">
               <Label className="text-xs font-bold uppercase text-slate-400">Без сотрудников</Label>
               <Switch 
                 checked={!profile.hasEmployees} 
                 onCheckedChange={(val) => updateProfile({ hasEmployees: !val })} 
               />
            </div>
          </div>
        </div>

        {/* Доходы и расходы по кварталам */}
        <Card className="shadow-xl border-none overflow-hidden">
          <CardHeader className="bg-slate-50 border-b">
            <CardTitle className="text-lg flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" /> Доходы и расходы по кварталам
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow>
                  <TableHead className="w-[200px] font-bold">Показатель</TableHead>
                  <TableHead className="text-center font-bold">1 Квартал</TableHead>
                  <TableHead className="text-center font-bold">2 Квартал</TableHead>
                  <TableHead className="text-center font-bold">3 Квартал</TableHead>
                  <TableHead className="text-center font-bold">4 Квартал</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium flex items-center gap-2">
                    <ArrowUpRight className="h-4 w-4 text-emerald-500" /> Доход
                  </TableCell>
                  {currentTracking.map((q) => (
                    <TableCell key={q.period} className="p-2">
                      <NumberInput 
                        value={q.revenue} 
                        onChange={(val) => updateQuarterData(q.period, 'revenue', val)}
                        className="h-9 font-medium"
                      />
                    </TableCell>
                  ))}
                </TableRow>
                {profile.taxSystem === 'usn-15' && (
                  <TableRow>
                    <TableCell className="font-medium flex items-center gap-2">
                      <ArrowUpRight className="h-4 w-4 text-red-400 rotate-90" /> Расход
                    </TableCell>
                    {currentTracking.map((q) => (
                      <TableCell key={q.period} className="p-2">
                        <NumberInput 
                          value={q.expenses} 
                          onChange={(val) => updateQuarterData(q.period, 'expenses', val)}
                          className="h-9 font-medium"
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                )}
                <TableRow className="bg-slate-50/30">
                  <TableCell className="font-medium flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" /> Взносы (упл.)
                  </TableCell>
                  {currentTracking.map((q) => (
                    <TableCell key={q.period} className="p-2">
                      <NumberInput 
                        value={q.paidContributions} 
                        onChange={(val) => updateQuarterData(q.period, 'paidContributions', val)}
                        className="h-9 font-medium"
                      />
                    </TableCell>
                  ))}
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Результаты расчета */}
          <Card className="shadow-xl border-none">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" /> Результаты расчёта
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
                   📊 Налог УСН
                </h3>
                <div className="space-y-3 pl-4 border-l-2 border-slate-100">
                   <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Доходы за год:</span>
                      <span className="font-bold">{results?.totalIncome.toLocaleString()} ₽</span>
                   </div>
                   <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Налоговая база:</span>
                      <span className="font-bold">{results?.taxBase.toLocaleString()} ₽</span>
                   </div>
                   <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Начисленный налог:</span>
                      <span className="font-bold">{results?.calculatedTax.toLocaleString()} ₽</span>
                   </div>
                   <div className="flex justify-between items-center text-sm text-emerald-600">
                      <span className="font-medium">Вычет (взносы):</span>
                      <span className="font-bold">-{results?.taxDeduction.toLocaleString()} ₽</span>
                   </div>
                   <div className="flex justify-between items-center pt-2 mt-2 border-t border-dashed">
                      <span className="font-bold text-slate-800">Налог к уплате:</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-black text-primary">{results?.taxToPay.toLocaleString()} ₽</span>
                        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                      </div>
                   </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
                   💰 Страховые взносы
                </h3>
                <div className="space-y-3 pl-4 border-l-2 border-slate-100">
                   <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Фиксированные:</span>
                      <span className="font-bold">{results?.fixedContributions.toLocaleString()} ₽</span>
                   </div>
                   <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">1% сверх 300 000:</span>
                      <span className="font-bold">{results?.additionalPension.toLocaleString()} ₽</span>
                   </div>
                   <div className="flex justify-between items-center pt-2 mt-2 border-t border-dashed">
                      <span className="font-bold text-slate-800">Итого взносов:</span>
                      <span className="text-lg font-bold text-slate-900">{results?.totalContributions.toLocaleString()} ₽</span>
                   </div>
                </div>
              </div>

              <div className="pt-6 border-t-2 border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-xs font-black uppercase text-slate-400">Итого к уплате</p>
                  <p className="text-3xl font-black text-slate-900">{results?.totalPayments.toLocaleString()} ₽</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black uppercase text-slate-400">Эфф. ставка</p>
                  <p className="text-2xl font-black text-emerald-600">{results?.effectiveRate.toFixed(1)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-8">
            {/* Авансовые платежи */}
            <Card className="shadow-xl border-none">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" /> Авансовые платежи
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {results?.quarterResults.map((q, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border transition-all hover:bg-white hover:shadow-sm">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "h-10 w-10 rounded-xl flex items-center justify-center font-bold text-xs",
                        i === 0 ? "bg-emerald-100 text-emerald-700" : "bg-primary/10 text-primary"
                      )}>
                        Q{q.quarter}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-800">
                          {q.quarter === 4 ? 'Год (до 28.04)' : `${q.quarter} кв. (до 28.${(q.quarter * 3 + 1).toString().padStart(2, '0')})`}
                        </p>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                          {q.quarter === 4 ? 'Итоговая доплата' : 'Авансовый платеж'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="font-black text-slate-900">{q.advancePayment.toLocaleString()} ₽</p>
                      </div>
                      <Badge variant={i === 0 ? 'default' : 'secondary'} className={cn(
                        "rounded-lg px-2",
                        i === 0 ? "bg-emerald-500" : i === 1 ? "bg-amber-400" : "bg-slate-200 text-slate-500"
                      )}>
                        {i === 0 ? 'Уплачен' : i === 1 ? 'Скоро' : 'Будет'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Календарь платежей */}
            <Card className="shadow-xl border-none bg-slate-900 text-white">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2 text-white">
                  <CalendarDays className="h-5 w-5 text-primary" /> Календарь платежей
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {results?.paymentSchedule.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between py-2 border-b border-white/10 last:border-0">
                      <div className="flex items-center gap-3">
                        <Circle className={cn(
                          "h-2 w-2",
                          item.type === 'tax' ? "fill-primary text-primary" : 
                          item.type === 'advance' ? "fill-amber-400 text-amber-400" : "fill-emerald-400 text-emerald-400"
                        )} />
                        <div>
                          <p className="text-xs font-bold text-white/90">{item.description}</p>
                          <p className="text-[10px] font-bold text-white/40 uppercase tracking-tighter">{item.date}</p>
                        </div>
                      </div>
                      <span className="font-black text-sm">{item.amount.toLocaleString()} ₽</span>
                    </div>
                  ))}
                </div>
                <div className="mt-6 p-4 bg-white/5 rounded-2xl border border-white/10 flex items-start gap-3">
                   <Info className="h-5 w-5 text-primary shrink-0" />
                   <p className="text-[10px] text-white/60 leading-relaxed font-medium">
                     С 2024 года все налоги уплачиваются через Единый Налоговый Счет (ЕНС). Указанные сроки — крайние даты списания средств с ЕНП.
                   </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
