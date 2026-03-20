"use client";

import React, { useMemo, useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useStore } from '@/lib/store';
import { calculateOOONDS } from '@/utils/tax/osnoTax';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { OSNOIncomeForm } from '@/components/calculators/osno/OSNOIncomeForm';
import { OSNOResultPanel } from '@/components/calculators/osno/OSNOResultPanel';
import { USNSalaryBlock } from '@/components/calculators/ooo/USNSalaryBlock';
import { Factory, Users, Calculator, TrendingUp, ShieldCheck } from 'lucide-react';
import { EmployeeSalary, OSONOQuarterData } from '@/types/calculations';

export default function OOONdsPage() {
  const { profile, tracking, updateProfile, updateTracking, isLoaded } = useStore();
  
  const [employees, setEmployees] = useState<EmployeeSalary[]>([
    { id: '1', name: 'Генеральный директор', salary: 150000, isActive: true },
    { id: '2', name: 'Главный бухгалтер', salary: 100000, isActive: true },
  ]);

  const osnoTracking = useMemo(() => {
    const quarters = [1, 2, 3, 4];
    return quarters.map(q => {
      const existing = tracking.find(t => t.period === `Q${q}`);
      return {
        quarter: q,
        revenueWithNDS: existing?.revenue || 0,
        expensesWithNDS: existing?.expenses || 0,
        salaryExpenses: existing?.salaryFund || 0,
        contributionExpenses: existing?.paidContributions || 0,
        otherExpensesNoNDS: 0,
        revenueWithoutNDS: 0,
        ndsFromSales: 0,
        expensesWithoutNDS: 0,
        ndsFromPurchases: 0
      } as OSONOQuarterData;
    });
  }, [tracking]);

  const handleUpdate = (quarter: number, field: keyof OSONOQuarterData, value: number) => {
    const period = `Q${quarter}`;
    const newTracking = [...tracking];
    const index = newTracking.findIndex(t => t.period === period);
    
    const storeField = field === 'revenueWithNDS' ? 'revenue' : field === 'expensesWithNDS' ? 'expenses' : null;
    if (!storeField) return;

    if (index >= 0) {
      newTracking[index] = { ...newTracking[index], [storeField]: value };
    } else {
      newTracking.push({
        period: period as any,
        year: profile.year,
        revenue: storeField === 'revenue' ? value : 0,
        expenses: storeField === 'expenses' ? value : 0,
        salaryFund: 0,
        paidContributions: 0,
        paidAdvances: 0,
        ndsIncoming: 0,
        ndsOutgoing: 0,
        employeeCount: employees.length
      });
    }
    updateTracking(newTracking);
  };

  const results = useMemo(() => {
    if (!isLoaded) return null;
    return calculateOOONDS({
      year: profile.year,
      quarters: osnoTracking,
      employees,
      isSmallBusiness: profile.isSmallBusiness,
      ndsRate: 20,
      hasReducedNDS: false
    });
  }, [profile, osnoTracking, employees, isLoaded]);

  if (!isLoaded) return null;

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8 pb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
              <Factory className="h-4 w-4" /> Общая система (ОСНО)
            </div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900">ООО с НДС</h1>
            <p className="text-slate-500 max-w-lg">Комплексный расчет НДС 20%, налога на прибыль и зарплатной нагрузки в одном интерфейсе.</p>
          </div>

          <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border shadow-sm border-slate-200/60">
            <div className="flex items-center gap-3 px-3">
               <Label className="text-[10px] font-black uppercase text-slate-400">Льготы МСП</Label>
               <Switch 
                 checked={profile.isSmallBusiness} 
                 onCheckedChange={(val) => updateProfile({ isSmallBusiness: val })} 
               />
            </div>
          </div>
        </div>

        <Tabs defaultValue="finance" className="w-full">
          <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 mb-8 shadow-inner">
            <TabsTrigger value="finance" className="rounded-xl px-10 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary shadow-none">
              <ShieldCheck className="h-4 w-4 mr-2" /> НДС и Прибыль
            </TabsTrigger>
            <TabsTrigger value="employees" className="rounded-xl px-10 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary shadow-none">
              <Users className="h-4 w-4 mr-2" /> Сотрудники
            </TabsTrigger>
            <TabsTrigger value="results" className="rounded-xl px-10 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary shadow-none">
              <TrendingUp className="h-4 w-4 mr-2" /> Итоги года
            </TabsTrigger>
          </TabsList>

          <TabsContent value="finance">
            <Card className="shadow-xl border-none">
              <CardHeader>
                <CardTitle>Операционные данные</CardTitle>
                <CardDescription>Введите суммы выручки и закупок с НДС для расчета налоговой базы.</CardDescription>
              </CardHeader>
              <CardContent>
                <OSNOIncomeForm data={osnoTracking} onUpdate={handleUpdate} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="employees">
            <USNSalaryBlock 
              employees={employees}
              isSmallBusiness={profile.isSmallBusiness}
              onAdd={() => setEmployees([...employees, { id: Date.now().toString(), name: 'Новый сотрудник', salary: 60000, isActive: true }])}
              onRemove={(id) => setEmployees(employees.filter(e => e.id !== id))}
              onUpdate={(id, field, val) => setEmployees(employees.map(e => e.id === id ? { ...e, [field]: val } : e))}
            />
          </TabsContent>

          <TabsContent value="results">
            <OSNOResultPanel results={results} />
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
