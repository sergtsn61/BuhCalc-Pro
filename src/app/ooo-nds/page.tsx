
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
import { NDSCalculationBlock } from '@/components/calculators/osno/NDSCalculationBlock';
import { ProfitTaxBlock } from '@/components/calculators/osno/ProfitTaxBlock';
import { 
  Factory, 
  Users, 
  Calculator, 
  TrendingUp, 
  ShieldCheck,
  Receipt,
  FileText,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  LayoutDashboard
} from 'lucide-react';
import { EmployeeSalary, OSONOQuarterData } from '@/types/calculations';

export default function OOONdsPage() {
  const { profile, tracking, updateProfile, updateTracking, isLoaded } = useStore();
  const [inputMode, setInputMode] = useState<'withNDS' | 'withoutNDS'>('withNDS');
  
  const [employees, setEmployees] = useState<EmployeeSalary[]>([
    { id: '1', name: 'Генеральный директор', salary: 250000, isActive: true },
    { id: '2', name: 'Коммерческий директор', salary: 180000, isActive: true },
    { id: '3', name: 'Главный бухгалтер', salary: 120000, isActive: true },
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
        otherExpensesNoNDS: existing?.ndsIncoming || 0,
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
    
    let storeField: any = null;
    if (field === 'revenueWithNDS') storeField = 'revenue';
    if (field === 'expensesWithNDS') storeField = 'expenses';
    if (field === 'otherExpensesNoNDS') storeField = 'ndsIncoming';

    if (!storeField) return;

    if (index >= 0) {
      newTracking[index] = { ...newTracking[index], [storeField]: value };
    } else {
      newTracking.push({
        period: period as any,
        year: profile.year,
        revenue: storeField === 'revenue' ? value : 0,
        expenses: storeField === 'expenses' ? value : 0,
        ndsIncoming: storeField === 'ndsIncoming' ? value : 0,
        ndsOutgoing: 0,
        salaryFund: 0,
        paidContributions: 0,
        paidAdvances: 0,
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
  }, [profile.year, profile.isSmallBusiness, osnoTracking, employees, isLoaded]);

  if (!isLoaded) return null;

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8 pb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
              <Factory className="h-4 w-4" /> Общая система (ОСНО)
            </div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900">ООО с НДС 20%</h1>
            <p className="text-slate-500 max-w-lg">Профессиональный расчёт налогов ОСНО: НДС, прибыль и зарплаты в 2025 году.</p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border shadow-sm border-slate-200/60">
              <div className="flex items-center gap-3 px-3">
                 <Label className="text-[10px] font-black uppercase text-slate-400">Льготы МСП (15%)</Label>
                 <Switch 
                   checked={profile.isSmallBusiness} 
                   onCheckedChange={(val) => updateProfile({ isSmallBusiness: val })} 
                 />
              </div>
              <div className="flex items-center gap-3 px-3 border-l">
                 <Label className="text-[10px] font-black uppercase text-slate-400">Цены с НДС</Label>
                 <Switch 
                   checked={inputMode === 'withNDS'} 
                   onCheckedChange={(val) => setInputMode(val ? 'withNDS' : 'withoutNDS')} 
                 />
              </div>
            </div>
          </div>
        </div>

        <Tabs defaultValue="income" className="w-full">
          <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 mb-8 shadow-inner flex overflow-x-auto no-scrollbar">
            <TabsTrigger value="income" className="rounded-xl px-4 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary shadow-none flex-1">
              <ArrowUpRight className="h-4 w-4 mr-2" /> Доходы
            </TabsTrigger>
            <TabsTrigger value="expenses" className="rounded-xl px-4 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary shadow-none flex-1">
              <ArrowDownRight className="h-4 w-4 mr-2" /> Расходы
            </TabsTrigger>
            <TabsTrigger value="employees" className="rounded-xl px-4 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary shadow-none flex-1">
              <Users className="h-4 w-4 mr-2" /> Персонал
            </TabsTrigger>
            <TabsTrigger value="nds" className="rounded-xl px-4 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary shadow-none flex-1">
              <ShieldCheck className="h-4 w-4 mr-2" /> НДС
            </TabsTrigger>
            <TabsTrigger value="profit" className="rounded-xl px-4 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary shadow-none flex-1">
              <PieChart className="h-4 w-4 mr-2" /> Прибыль
            </TabsTrigger>
            <TabsTrigger value="results" className="rounded-xl px-4 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary shadow-none flex-1">
              <LayoutDashboard className="h-4 w-4 mr-2" /> Итоги
            </TabsTrigger>
          </TabsList>

          <TabsContent value="income" className="space-y-6">
            <Card className="shadow-xl border-none">
              <CardHeader>
                <CardTitle>Выручка компании</CardTitle>
                <CardDescription>Укажите суммы продаж {inputMode === 'withNDS' ? 'с учетом НДС' : 'без НДС'}</CardDescription>
              </CardHeader>
              <CardContent>
                <OSNOIncomeForm data={osnoTracking} onUpdate={handleUpdate} mode="income" />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="expenses" className="space-y-6">
            <Card className="shadow-xl border-none">
              <CardHeader>
                <CardTitle>Операционные затраты</CardTitle>
                <CardDescription>Закупки у поставщиков {inputMode === 'withNDS' ? 'с НДС' : 'без НДС'} и прочие расходы</CardDescription>
              </CardHeader>
              <CardContent>
                <OSNOIncomeForm data={osnoTracking} onUpdate={handleUpdate} mode="expenses" />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="employees">
            <USNSalaryBlock 
              employees={employees}
              isSmallBusiness={profile.isSmallBusiness}
              onAdd={() => setEmployees([...employees, { id: Date.now().toString(), name: 'Новый сотрудник', salary: 80000, isActive: true }])}
              onRemove={(id) => setEmployees(employees.filter(e => e.id !== id))}
              onUpdate={(id, field, val) => setEmployees(employees.map(e => e.id === id ? { ...e, [field]: val } : e))}
            />
          </TabsContent>

          <TabsContent value="nds">
            <NDSCalculationBlock results={results} />
          </TabsContent>

          <TabsContent value="profit">
            <ProfitTaxBlock results={results} />
          </TabsContent>

          <TabsContent value="results">
            <OSNOResultPanel results={results} />
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
