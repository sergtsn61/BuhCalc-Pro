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
import { IPResultPanel } from '@/components/calculators/ip/IPResultPanel';
import { IPIncomeForm } from '@/components/calculators/ip/IPIncomeForm';
import { 
  User, 
  CalendarDays, 
  Clock,
  Circle,
  Info,
  ChevronRight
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
        year: profile.year,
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
  }, [tracking, profile.year]);

  const updateQuarterData = (period: TaxPeriod, field: keyof QuarterData, value: number) => {
    const newTracking = [...currentTracking];
    const index = newTracking.findIndex(t => t.period === period);
    newTracking[index] = { ...newTracking[index], [field]: value };
    updateTracking(newTracking);
  };

  const results = useMemo(() => {
    if (!isLoaded) return null;
    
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
      <div className="max-w-6xl mx-auto space-y-8 pb-20">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
              <User className="h-3 w-3" /> Калькуляторы налогов
            </div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900">Калькулятор ИП</h1>
            <p className="text-slate-500 max-w-lg">
              Профессиональный расчет УСН 6% и 15%, страховых взносов и авансовых платежей с учетом правил 2025 года.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-2xl border shadow-sm border-slate-200/60">
            <div className="flex items-center gap-3 px-3 border-r border-slate-100">
               <Label className="text-[10px] font-black uppercase text-slate-400">Режим</Label>
               <Select 
                 value={profile.taxSystem} 
                 onValueChange={(val: any) => updateProfile({ taxSystem: val, usnType: val === 'usn-6' ? 'income' : 'income_expense' })}
               >
                 <SelectTrigger className="w-[140px] border-none shadow-none font-bold h-8 focus:ring-0 p-0 hover:text-primary transition-colors">
                   <SelectValue />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="usn-6">УСН Доходы</SelectItem>
                   <SelectItem value="usn-15">УСН Дох-Расх</SelectItem>
                 </SelectContent>
               </Select>
            </div>
            <div className="flex items-center gap-3 px-3">
               <Label className="text-[10px] font-black uppercase text-slate-400">Без сотрудников</Label>
               <Switch 
                 checked={!profile.hasEmployees} 
                 onCheckedChange={(val) => updateProfile({ hasEmployees: !val })} 
                 className="data-[state=checked]:bg-emerald-500"
               />
            </div>
          </div>
        </div>

        {/* Input Form */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center gap-2 text-slate-800">
              <CalendarDays className="h-5 w-5 text-primary" /> Данные за {profile.year} год
            </h2>
            <Badge variant="outline" className="rounded-full border-primary/20 text-primary bg-primary/5 px-4">
              {profile.taxSystem === 'usn-6' ? 'Ставка 6%' : 'Ставка 15%'}
            </Badge>
          </div>
          <IPIncomeForm 
            data={currentTracking} 
            onUpdate={updateQuarterData} 
            taxSystem={profile.taxSystem} 
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Results Panel */}
          <IPResultPanel results={results} />

          {/* Schedule & Info */}
          <div className="space-y-8">
            {/* Payment Progress */}
            <Card className="shadow-xl border-none bg-white">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" /> Авансовые платежи
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {results?.quarterResults.map((q, i) => (
                  <div key={i} className="group relative flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-transparent transition-all hover:bg-white hover:border-slate-200 hover:shadow-lg hover:shadow-slate-100">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "h-12 w-12 rounded-2xl flex flex-col items-center justify-center font-bold text-[10px] transition-all",
                        i === 0 ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500 group-hover:bg-primary/10 group-hover:text-primary"
                      )}>
                        <span className="opacity-50 uppercase leading-none mb-1">Кв.</span>
                        <span className="text-lg leading-none">{q.quarter}</span>
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-900">
                          {q.quarter === 4 ? 'Годовой налог' : `${q.quarter} квартал`}
                        </p>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
                          Срок: {q.quarter === 4 ? `28.04.${profile.year + 1}` : `28.${(q.quarter * 3 + 1).toString().padStart(2, '0')}.${profile.year}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-slate-900 text-lg leading-none">{q.advancePayment.toLocaleString()} ₽</p>
                      <Badge variant="secondary" className={cn(
                        "mt-2 text-[9px] uppercase font-black px-2 py-0.5 rounded-md",
                        i === 0 ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"
                      )}>
                        {i === 0 ? 'Уплачен' : 'Ожидается'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Dark Payment Schedule */}
            <Card className="shadow-2xl border-none bg-slate-900 text-white rounded-[2.5rem] overflow-hidden">
              <CardHeader className="p-8 pb-4">
                <CardTitle className="text-xl flex items-center gap-3 text-white">
                  <CalendarDays className="h-6 w-6 text-emerald-400" /> Календарь платежей
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                <div className="space-y-5">
                  {results?.paymentSchedule.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0 group cursor-default">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "h-2 w-2 rounded-full",
                          item.type === 'tax' ? "bg-primary shadow-[0_0_8px_rgba(37,99,235,0.8)]" : 
                          item.type === 'advance' ? "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]" : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"
                        )} />
                        <div>
                          <p className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">{item.description}</p>
                          <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">{item.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-base text-white/90">{item.amount.toLocaleString()} ₽</span>
                        <ChevronRight className="h-4 w-4 text-white/10 group-hover:text-white/40 transition-all group-hover:translate-x-1" />
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-10 p-5 bg-white/5 rounded-3xl border border-white/10 flex items-start gap-4 backdrop-blur-sm">
                   <div className="p-2 bg-emerald-500/10 rounded-xl">
                      <Info className="h-5 w-5 text-emerald-400 shrink-0" />
                   </div>
                   <p className="text-[10px] text-white/50 leading-relaxed font-medium">
                     Налоги уплачиваются через <strong>Единый Налоговый Счет (ЕНС)</strong>. 
                     Указанные суммы должны быть на балансе ЕНС не позднее даты списания. 
                     Для ИП на УСН вычет взносов возможен даже без их фактической оплаты в 2025 году.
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
