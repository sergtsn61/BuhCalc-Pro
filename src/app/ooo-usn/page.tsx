"use client";

import React, { useMemo, useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useStore } from '@/lib/store';
import { calculateOOOUSN } from '@/utils/tax/oooTax';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OOOIncomeForm } from '@/components/calculators/ooo/OOOIncomeForm';
import { OOOResultPanel } from '@/components/calculators/ooo/OOOResultPanel';
import { USNSalaryBlock } from '@/components/calculators/ooo/USNSalaryBlock';
import { 
  Building2, 
  Users, 
  Wallet, 
  Calculator,
  TrendingUp,
  Info
} from 'lucide-react';
import { EmployeeSalary, OOOQuarterData } from '@/types/calculations';

export default function OOOUsnPage() {
  const { profile, tracking, updateProfile, updateTracking, isLoaded } = useStore();
  
  // Локальное состояние для сотрудников (т.к. оно более динамично)
  const [employees, setEmployees] = useState<EmployeeSalary[]>([
    { id: '1', name: 'Генеральный директор', salary: 120000, isActive: true },
    { id: '2', name: 'Главный бухгалтер', salary: 85000, isActive: true },
  ]);

  // Синхронизация данных отслеживания с форматом ООО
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

  const handleQuarterUpdate = (quarter: number, field: keyof OOOQuarterData, value: number) => {
    const period = `Q${quarter}`;
    const newTracking = [...tracking];
    const index = newTracking.findIndex(t => t.period === period);
    
    if (index >= 0) {
      newTracking[index] = { ...newTracking[index], [field === 'income' ? 'revenue' : field]: value };
    } else {
      newTracking.push({
        period: period as any,
        year: profile.year,
        revenue: field === 'income' ? value : 0,
        expenses: field === 'expenses' ? value : 0,
        salaryFund: field === 'salaryFund' ? value : 0,
        paidContributions: field === 'paidContributions' ? value : 0,
        paidAdvances: field === 'paidTaxAdvance' ? value : 0,
        ndsIncoming: 0,
        ndsOutgoing: 0,
        employeeCount: employees.length
      });
    }
    updateTracking(newTracking);
  };

  const addEmployee = () => {
    setEmployees([...employees, { id: Date.now().toString(), name: 'Новый сотрудник', salary: 60000, isActive: true }]);
  };

  const removeEmployee = (id: string) => {
    setEmployees(employees.filter(e => e.id !== id));
  };

  const updateEmployee = (id: string, field: keyof EmployeeSalary, value: any) => {
    setEmployees(employees.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  const results = useMemo(() => {
    if (!isLoaded) return null;
    return calculateOOOUSN({
      taxSystem: profile.taxSystem as any,
      year: profile.year,
      quarters: oooTracking,
      isSmallBusiness: profile.isSmallBusiness,
      employees
    });
  }, [profile, oooTracking, employees, isLoaded]);

  if (!isLoaded) return null;

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8 pb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
              <Building2 className="h-4 w-4" /> Корпоративный учёт
            </div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900">ООО на УСН</h1>
            <p className="text-slate-500 max-w-lg">Профессиональный расчет налогов организации и зарплатных обязательств с учетом правил 2025 года.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-2xl border shadow-sm border-slate-200/60">
            <div className="flex items-center gap-3 px-3 border-r border-slate-100">
               <Label className="text-[10px] font-black uppercase text-slate-400">МСП (Льгота)</Label>
               <Switch 
                 checked={profile.isSmallBusiness} 
                 onCheckedChange={(val) => updateProfile({ isSmallBusiness: val })} 
               />
            </div>
            <Select 
              value={profile.taxSystem} 
              onValueChange={(val: any) => updateProfile({ taxSystem: val, usnType: val === 'usn-6' ? 'income' : 'income_expense' })}
            >
              <SelectTrigger className="w-[180px] border-none shadow-none font-bold h-8 focus:ring-0 p-0 hover:text-primary transition-colors">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="usn-6">УСН Доходы (6%)</SelectItem>
                <SelectItem value="usn-15">УСН Дох-Расх (15%)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Tabs defaultValue="finance" className="w-full">
          <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 mb-8 shadow-inner overflow-x-auto overflow-y-hidden max-w-full">
            <TabsTrigger value="finance" className="rounded-xl px-6 md:px-10 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
              <Calculator className="h-4 w-4 mr-2" /> Финансы
            </TabsTrigger>
            <TabsTrigger value="employees" className="rounded-xl px-6 md:px-10 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
              <Users className="h-4 w-4 mr-2" /> Сотрудники
            </TabsTrigger>
            <TabsTrigger value="results" className="rounded-xl px-6 md:px-10 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
              <TrendingUp className="h-4 w-4 mr-2" /> Результаты
            </TabsTrigger>
          </TabsList>

          <TabsContent value="finance">
            <Card className="shadow-xl border-none">
              <CardHeader>
                <CardTitle>Операционные показатели</CardTitle>
                <CardDescription>Введите выручку и прочие затраты (кроме ФОТ, он считается автоматически на вкладке сотрудников)</CardDescription>
              </CardHeader>
              <CardContent>
                <OOOIncomeForm 
                  data={oooTracking} 
                  onUpdate={handleQuarterUpdate} 
                  taxSystem={profile.taxSystem} 
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="employees">
            <USNSalaryBlock 
              employees={employees}
              isSmallBusiness={profile.isSmallBusiness}
              onAdd={addEmployee}
              onRemove={removeEmployee}
              onUpdate={updateEmployee}
            />
          </TabsContent>

          <TabsContent value="results">
            <div className="grid lg:grid-cols-2 gap-8 items-start">
              <OOOResultPanel results={results} taxSystem={profile.taxSystem} />
              
              <div className="space-y-6">
                 <Card className="shadow-xl border-none overflow-hidden bg-white">
                    <CardHeader className="bg-primary/5 border-b py-4">
                       <CardTitle className="text-base">Итоговая налоговая нагрузка</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6">
                       <div className="space-y-4">
                          {[
                            { label: 'Налог УСН', value: results?.usnTax || 0, color: 'text-primary' },
                            { label: 'НДФЛ сотрудников', value: results?.totalNDFL || 0, color: 'text-amber-500' },
                            { label: 'Страховые взносы', value: results?.totalContributions || 0, color: 'text-emerald-500' }
                          ].map((item, i) => (
                            <div key={i} className="flex justify-between items-center group">
                               <span className="text-slate-500 font-medium text-sm">{item.label}</span>
                               <span className={`font-black ${item.color}`}>{item.value.toLocaleString()} ₽</span>
                            </div>
                          ))}
                          <div className="pt-4 border-t-2 border-slate-100 flex justify-between items-center">
                             <span className="text-base font-black text-slate-900 uppercase tracking-tight">Всего налогов за год</span>
                             <span className="text-2xl font-black text-slate-900">{(results?.totalPayments || 0).toLocaleString()} ₽</span>
                          </div>
                       </div>

                       <div className="p-6 bg-slate-900 rounded-[2rem] text-white shadow-lg">
                          <div className="flex justify-between items-center">
                             <div>
                                <p className="text-[10px] font-black uppercase text-white/40 mb-1">Оценка чистой прибыли</p>
                                <p className="text-3xl font-black text-emerald-400">
                                  {(results ? results.totalIncome - results.totalExpenses - results.totalSalaryExpenses - results.usnTax : 0).toLocaleString()} ₽
                                </p>
                             </div>
                             <div className="text-right">
                                <Badge className="bg-emerald-500 text-white border-none font-black px-3 py-1 text-base rounded-xl">
                                  {results?.effectiveRate.toFixed(1)}%
                                </Badge>
                                <p className="text-[10px] font-bold uppercase text-white/40 mt-1">Фисальная нагрузка</p>
                             </div>
                          </div>
                       </div>

                       <div className="flex items-start gap-4 p-4 bg-amber-50 rounded-2xl border border-amber-100">
                          <div className="p-2 bg-amber-200 rounded-xl">
                            <Wallet className="h-5 w-5 text-amber-700" />
                          </div>
                          <div>
                             <p className="text-sm font-bold text-amber-900">Выплата дивидендов</p>
                             <p className="text-xs text-amber-700 leading-relaxed mt-0.5">
                               При распределении прибыли учредителям необходимо удержать НДФЛ 13% (или 15% с суммы выше 2.4 млн). 
                               Пример к выплате: <strong>{(results ? (results.totalIncome - results.totalExpenses - results.totalSalaryExpenses - results.usnTax) * 0.87 : 0).toLocaleString()} ₽</strong>
                             </p>
                          </div>
                       </div>
                    </CardContent>
                 </Card>

                 <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex items-start gap-3">
                    <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                    <p className="text-[10px] text-blue-700 leading-relaxed">
                       Данный расчет является предварительным. ООО обязано вести полноценный бухгалтерский учет и сдавать отчетность в ФНС, СФР и Росстат. Мы рекомендуем проконсультироваться с бухгалтером перед совершением платежей.
                    </p>
                 </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
