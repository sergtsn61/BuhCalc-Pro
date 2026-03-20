"use client";

import React, { useMemo, useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useStore } from '@/lib/store';
import { calculateOOOUSN } from '@/utils/tax/oooTax';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OOOIncomeForm } from '@/components/calculators/ooo/OOOIncomeForm';
import { OOOResultPanel } from '@/components/calculators/ooo/OOOResultPanel';
import { Input } from '@/components/ui/input';
import { 
  Building2, 
  Users, 
  Wallet, 
  Plus, 
  Trash2, 
  Calculator,
  ArrowRight,
  TrendingUp,
  Coins
} from 'lucide-react';
import { EmployeeSalary, OOOQuarterData } from '@/types/calculations';

export default function OOOUsnPage() {
  const { profile, tracking, updateProfile, isLoaded } = useStore();
  const [employees, setEmployees] = useState<EmployeeSalary[]>([
    { id: '1', name: 'Директор', salary: 100000, isActive: true },
    { id: '2', name: 'Бухгалтер', salary: 70000, isActive: true },
  ]);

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

  const addEmployee = () => {
    setEmployees([...employees, { id: Date.now().toString(), name: 'Новый сотрудник', salary: 50000, isActive: true }]);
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
            <p className="text-slate-500">Комплексный расчет налогов организации и зарплатных обязательств.</p>
          </div>

          <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border shadow-sm">
            <div className="flex items-center gap-3 px-3 border-r">
               <Label className="text-[10px] font-black uppercase text-slate-400">МСП</Label>
               <Switch 
                 checked={profile.isSmallBusiness} 
                 onCheckedChange={(val) => updateProfile({ isSmallBusiness: val })} 
               />
            </div>
            <Select 
              value={profile.taxSystem} 
              onValueChange={(val: any) => updateProfile({ taxSystem: val })}
            >
              <SelectTrigger className="w-[160px] border-none shadow-none font-bold h-8 p-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="usn-6">УСН Доходы</SelectItem>
                <SelectItem value="usn-15">УСН Дох-Расх</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Tabs defaultValue="finance" className="w-full">
          <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 mb-8">
            <TabsTrigger value="finance" className="rounded-xl px-8 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
              <Calculator className="h-4 w-4 mr-2" /> Доходы и расходы
            </TabsTrigger>
            <TabsTrigger value="employees" className="rounded-xl px-8 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
              <Users className="h-4 w-4 mr-2" /> Сотрудники и ФОТ
            </TabsTrigger>
            <TabsTrigger value="results" className="rounded-xl px-8 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
              <TrendingUp className="h-4 w-4 mr-2" /> Результаты
            </TabsTrigger>
          </TabsList>

          <TabsContent value="finance">
            <Card className="shadow-xl border-none">
              <CardHeader>
                <CardTitle>Операционные показатели</CardTitle>
                <CardDescription>Введите выручку и прочие затраты (кроме ФОТ, он считается во вкладке сотрудников)</CardDescription>
              </CardHeader>
              <CardContent>
                <OOOIncomeForm 
                  data={oooTracking} 
                  onUpdate={() => {}} // В данном MVP используем упрощенный стор
                  taxSystem={profile.taxSystem} 
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="employees">
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <Card className="shadow-xl border-none">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Список сотрудников</CardTitle>
                      <CardDescription>Настройка окладов для расчета НДФЛ и взносов</CardDescription>
                    </div>
                    <Button onClick={addEmployee} size="sm" className="rounded-xl gap-2">
                      <Plus className="h-4 w-4" /> Добавить
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {employees.map((emp) => (
                      <div key={emp.id} className="flex flex-wrap items-center gap-4 p-4 bg-slate-50 rounded-2xl border group hover:border-primary/20 transition-all">
                        <div className="flex-1 min-w-[200px]">
                          <Input 
                            value={emp.name} 
                            onChange={(e) => updateEmployee(emp.id, 'name', e.target.value)}
                            className="bg-transparent border-none font-bold p-0 h-8 focus-visible:ring-0"
                          />
                        </div>
                        <div className="w-32">
                          <Label className="text-[10px] font-black uppercase text-slate-400">Оклад</Label>
                          <Input 
                            type="number" 
                            value={emp.salary} 
                            onChange={(e) => updateEmployee(emp.id, 'salary', Number(e.target.value))}
                            className="h-8 rounded-lg font-bold"
                          />
                        </div>
                        <div className="flex items-center gap-4">
                          <Switch 
                            checked={emp.isActive} 
                            onCheckedChange={(val) => updateEmployee(emp.id, 'isActive', val)} 
                          />
                          <Button variant="ghost" size="icon" onClick={() => removeEmployee(emp.id)} className="text-slate-400 hover:text-red-500">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                 <Card className="shadow-2xl border-none bg-slate-900 text-white rounded-[2rem]">
                   <CardHeader>
                     <CardTitle className="text-white flex items-center gap-2">
                       <Coins className="h-5 w-5 text-emerald-400" /> Итого по ФОТ
                     </CardTitle>
                   </CardHeader>
                   <CardContent className="space-y-6">
                     <div className="flex justify-between items-end border-b border-white/10 pb-4">
                        <span className="text-sm text-white/60">Чистыми на руки (мес)</span>
                        <span className="text-xl font-bold">{(results?.totalSalary ? (results.totalSalary - results.totalNDFL) / 12 : 0).toLocaleString()} ₽</span>
                     </div>
                     <div className="flex justify-between items-end border-b border-white/10 pb-4">
                        <span className="text-sm text-white/60">НДФЛ (мес)</span>
                        <span className="text-xl font-bold text-amber-400">{(results?.totalNDFL ? results.totalNDFL / 12 : 0).toLocaleString()} ₽</span>
                     </div>
                     <div className="flex justify-between items-end border-b border-white/10 pb-4">
                        <span className="text-sm text-white/60">Взносы (мес)</span>
                        <span className="text-xl font-bold text-emerald-400">{(results?.totalContributions ? results.totalContributions / 12 : 0).toLocaleString()} ₽</span>
                     </div>
                     <div className="pt-4">
                        <p className="text-[10px] font-black uppercase text-white/30 tracking-widest">Общие затраты на ФОТ в месяц</p>
                        <p className="text-3xl font-black text-white mt-1">
                          {(results?.totalSalaryExpenses ? results.totalSalaryExpenses / 12 : 0).toLocaleString()} ₽
                        </p>
                     </div>
                   </CardContent>
                 </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="results">
            <div className="grid lg:grid-cols-2 gap-8 items-start">
              <OOOResultPanel results={results} taxSystem={profile.taxSystem} />
              
              <div className="space-y-8">
                 <Card className="shadow-xl border-none overflow-hidden">
                    <CardHeader className="bg-primary/5 border-b">
                       <CardTitle className="text-lg">Итоговая налоговая нагрузка</CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 space-y-6">
                       <div className="space-y-4">
                          {[
                            { label: 'Налог УСН', value: results?.usnTax || 0, color: 'text-primary' },
                            { label: 'НДФЛ сотрудников', value: results?.totalNDFL || 0, color: 'text-amber-500' },
                            { label: 'Страховые взносы', value: results?.totalContributions || 0, color: 'text-emerald-500' }
                          ].map((item, i) => (
                            <div key={i} className="flex justify-between items-center group">
                               <span className="text-slate-500 font-medium">{item.label}</span>
                               <span className={`font-black ${item.color}`}>{item.value.toLocaleString()} ₽</span>
                            </div>
                          ))}
                          <div className="pt-4 border-t-2 border-slate-100 flex justify-between items-center">
                             <span className="text-lg font-black text-slate-900 uppercase tracking-tight">Всего налогов за год</span>
                             <span className="text-2xl font-black text-slate-900">{(results?.totalPayments || 0).toLocaleString()} ₽</span>
                          </div>
                       </div>

                       <div className="p-6 bg-slate-900 rounded-[2rem] text-white">
                          <div className="flex justify-between items-center">
                             <div>
                                <p className="text-[10px] font-black uppercase text-white/40">Чистая прибыль ООО</p>
                                <p className="text-3xl font-black text-emerald-400">
                                  {(results ? results.totalIncome - results.totalExpenses : 0).toLocaleString()} ₽
                                </p>
                             </div>
                             <div className="text-right">
                                <Badge className="bg-emerald-500 text-white border-none font-black px-3 py-1 text-base rounded-xl">
                                  {results?.effectiveRate.toFixed(1)}%
                                </Badge>
                                <p className="text-[10px] font-bold uppercase text-white/40 mt-1">Налоговая нагрузка</p>
                             </div>
                          </div>
                       </div>

                       <div className="flex items-start gap-4 p-4 bg-amber-50 rounded-2xl border border-amber-100">
                          <div className="p-2 bg-amber-200 rounded-xl">
                            <Wallet className="h-5 w-5 text-amber-700" />
                          </div>
                          <div>
                             <p className="text-sm font-bold text-amber-900">Выплата дивидендов</p>
                             <p className="text-xs text-amber-700 leading-relaxed">
                               При выплате дивидендов учредителям необходимо будет удержать еще 13% НДФЛ. 
                               Прибыль к распределению: <strong>{(results ? (results.totalIncome - results.totalExpenses) * 0.87 : 0).toLocaleString()} ₽</strong>
                             </p>
                          </div>
                       </div>
                    </CardContent>
                 </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
