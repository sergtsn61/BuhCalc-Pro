"use client";

import React, { useMemo } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useStore } from '@/lib/store';
import { calculateOOOUSN } from '@/utils/tax/oooTax';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { OOOIncomeForm } from '@/components/calculators/ooo/OOOIncomeForm';
import { OOOResultPanel } from '@/components/calculators/ooo/OOOResultPanel';
import { 
  Building2, 
  CalendarDays, 
  Clock,
  Info,
  ChevronRight,
  TrendingDown
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { OOOQuarterData } from '@/lib/types';

export default function OOOUsnPage() {
  const { profile, tracking, updateProfile, updateTracking, isLoaded } = useStore();

  const oooTracking = useMemo(() => {
    const quarters = [1, 2, 3, 4];
    return quarters.map(q => {
      const existing = tracking.find(t => t.period === `Q${q}`);
      return {
        quarter: q,
        income: existing?.revenue || 0,
        expenses: existing?.expenses || 0,
        salaryFund: existing?.salaryFund || 0,
        paidContributions: existing?.paidContributions || 0,
        paidTaxAdvance: existing?.paidAdvances || 0
      } as OOOQuarterData;
    });
  }, [tracking]);

  const handleUpdate = (quarter: number, field: keyof OOOQuarterData, value: number) => {
    const newTracking = [...tracking];
    const period = `Q${quarter}`;
    const index = newTracking.findIndex(t => t.period === period);
    
    const storeFieldMap: any = {
      income: 'revenue',
      expenses: 'expenses',
      salaryFund: 'salaryFund',
      paidContributions: 'paidContributions',
      paidTaxAdvance: 'paidAdvances'
    };

    if (index > -1) {
      newTracking[index] = { ...newTracking[index], [storeFieldMap[field]]: value };
    } else {
      newTracking.push({
        period,
        year: profile.year,
        revenue: field === 'income' ? value : 0,
        expenses: field === 'expenses' ? value : 0,
        salaryFund: field === 'salaryFund' ? value : 0,
        paidContributions: field === 'paidContributions' ? value : 0,
        paidAdvances: field === 'paidTaxAdvance' ? value : 0,
        ndsIncoming: 0,
        ndsOutgoing: 0,
        employeeCount: 0
      } as any);
    }
    updateTracking(newTracking);
  };

  const results = useMemo(() => {
    if (!isLoaded) return null;
    return calculateOOOUSN({
      taxSystem: profile.taxSystem as any,
      year: profile.year,
      quarters: oooTracking,
      isSmallBusiness: profile.isSmallBusiness
    });
  }, [profile, oooTracking, isLoaded]);

  if (!isLoaded) return null;

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8 pb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
              <Building2 className="h-3 w-3" /> Корпоративные налоги
            </div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900">ООО на УСН</h1>
            <p className="text-slate-500 max-w-lg">
              Профессиональный расчет упрощенной системы налогообложения для юридических лиц с учетом ФОТ.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-2xl border shadow-sm">
            <div className="flex items-center gap-3 px-3 border-r">
               <Label className="text-[10px] font-black uppercase text-slate-400">Режим</Label>
               <Select 
                 value={profile.taxSystem} 
                 onValueChange={(val: any) => updateProfile({ taxSystem: val, usnType: val === 'usn-6' ? 'income' : 'income_expense' })}
               >
                 <SelectTrigger className="w-[140px] border-none shadow-none font-bold h-8 p-0">
                   <SelectValue />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="usn-6">УСН Доходы</SelectItem>
                   <SelectItem value="usn-15">УСН Дох-Расх</SelectItem>
                 </SelectContent>
               </Select>
            </div>
            <div className="flex items-center gap-3 px-3">
               <Label className="text-[10px] font-black uppercase text-slate-400">МСП</Label>
               <Switch 
                 checked={profile.isSmallBusiness} 
                 onCheckedChange={(val) => updateProfile({ isSmallBusiness: val })} 
               />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" /> Данные организации ({profile.year})
            </h2>
            <Badge variant="outline" className="rounded-full">
              {profile.isSmallBusiness ? 'Тариф МСП: 15%' : 'Общий тариф: 30%'}
            </Badge>
          </div>
          <OOOIncomeForm 
            data={oooTracking} 
            onUpdate={handleUpdate} 
            taxSystem={profile.taxSystem} 
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <OOOResultPanel results={results} taxSystem={profile.taxSystem} />

          <div className="space-y-8">
            <Card className="shadow-xl border-none">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" /> Авансы и дедлайны
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {results?.quarterAdvances.map((adv, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-transparent hover:border-slate-200 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-white border flex items-center justify-center font-bold text-slate-500">
                        {adv.quarter}
                      </div>
                      <div>
                        <p className="font-bold text-sm">Квартальный аванс</p>
                        <p className="text-[10px] text-muted-foreground font-bold uppercase">Дедлайн: 28 число месяца</p>
                      </div>
                    </div>
                    <div className="text-right">
                       <p className="font-black text-slate-900">{adv.advanceToPay.toLocaleString()} ₽</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="shadow-2xl border-none bg-slate-900 text-white rounded-[2.5rem] overflow-hidden">
               <CardHeader className="p-8 pb-4">
                <CardTitle className="text-xl flex items-center gap-3 text-white">
                  <CalendarDays className="h-6 w-6 text-emerald-400" /> График выплат
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                <div className="space-y-5">
                   {results?.paymentSchedule.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0 group cursor-default">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "h-2 w-2 rounded-full",
                          item.type === 'tax' ? "bg-primary" : "bg-emerald-400"
                        )} />
                        <div>
                          <p className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">{item.description}</p>
                          <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">{item.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-base text-white/90">{item.amount.toLocaleString()} ₽</span>
                        <ChevronRight className="h-4 w-4 text-white/10" />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 p-5 bg-white/5 rounded-3xl border border-white/10 flex items-start gap-4 backdrop-blur-sm">
                   <div className="p-2 bg-primary/10 rounded-xl">
                      <Info className="h-5 w-5 text-primary shrink-0" />
                   </div>
                   <p className="text-[10px] text-white/50 leading-relaxed font-medium">
                     ООО на УСН обязано ежемесячно уплачивать НДФЛ и взносы за сотрудников. 
                     Авансовые платежи по налогу УСН вносятся ежеквартально. 
                     При превышении лимита выручки или штата возможен переход на повышенную ставку.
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
