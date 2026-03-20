"use client";

import React, { useState, useMemo } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { 
  Coins, 
  UserPlus, 
  Trash2, 
  Info, 
  TrendingUp, 
  Wallet, 
  ShieldCheck,
  Calculator,
  BarChart3,
  AlertTriangle,
  Zap
} from 'lucide-react';
import { calculateSalaryTaxes, ContributionTariff } from '@/utils/tax/contributions';
import { TAX_RATES_2025 } from '@/utils/tax/constants';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell 
} from 'recharts';
import { cn } from '@/lib/utils';

interface Employee {
  id: string;
  name: string;
  salary: number;
}

export default function ContributionsPage() {
  const [employees, setEmployees] = useState<Employee[]>([
    { id: '1', name: 'Иванов А.А.', salary: 250000 },
    { id: '2', name: 'Петрова М.И.', salary: 60000 },
  ]);
  const [regime, setRegime] = useState<ContributionTariff>('standard');
  const [accidentRate, setAccidentRate] = useState(0.2);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>('1');

  const addEmployee = () => {
    const newId = Date.now().toString();
    setEmployees([...employees, { id: newId, name: 'Новый сотрудник', salary: 50000 }]);
    setSelectedEmployeeId(newId);
  };

  const removeEmployee = (id: string) => {
    setEmployees(employees.filter(e => e.id !== id));
    if (selectedEmployeeId === id) setSelectedEmployeeId(null);
  };

  const updateEmployee = (id: string, field: keyof Employee, value: any) => {
    setEmployees(employees.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  // Расчет на год вперед помесячно для учета предельной базы
  const resultsByEmployee = useMemo(() => {
    return employees.map(emp => {
      let cumulative = 0;
      const monthlyResults = Array.from({ length: 12 }).map((_, i) => {
        const calc = calculateSalaryTaxes(emp.salary, cumulative, regime, accidentRate);
        cumulative += emp.salary;
        return { month: i + 1, ...calc };
      });

      const totalYearlyContributions = monthlyResults.reduce((sum, m) => sum + m.contributions + m.accidentInsurance, 0);
      const totalYearlyNDFL = monthlyResults.reduce((sum, m) => sum + m.ndfl, 0);
      const totalYearlyCost = monthlyResults.reduce((sum, m) => sum + m.totalCost, 0);
      
      // Месяц превышения лимита
      const limitMonth = monthlyResults.find(m => {
        const isStandardReduction = regime === 'standard' && m.contributions < (emp.salary * 0.3);
        const isITReduction = (regime === 'it' || regime === 'sez') && m.contributions < (emp.salary * 0.076);
        return isStandardReduction || isITReduction;
      })?.month;

      return {
        ...emp,
        monthlyResults,
        totalYearlyContributions,
        totalYearlyNDFL,
        totalYearlyCost,
        limitMonth,
        currentCalc: monthlyResults[0]
      };
    });
  }, [employees, regime, accidentRate]);

  const totals = useMemo(() => {
    return resultsByEmployee.reduce((acc, curr) => ({
      salary: acc.salary + curr.salary,
      ndfl: acc.ndfl + curr.currentCalc.ndfl,
      net: acc.net + curr.currentCalc.netSalary,
      contributions: acc.contributions + curr.currentCalc.contributions + curr.currentCalc.accidentInsurance,
      totalYearly: acc.totalYearly + curr.totalYearlyCost
    }), { salary: 0, ndfl: 0, net: 0, contributions: 0, totalYearly: 0 });
  }, [resultsByEmployee]);

  const chartData = useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => {
      const monthContributions = resultsByEmployee.reduce((sum, emp) => sum + emp.monthlyResults[i].contributions + emp.monthlyResults[i].accidentInsurance, 0);
      const monthNames = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
      return { name: monthNames[i], value: Math.round(monthContributions) };
    });
  }, [resultsByEmployee]);

  const selectedEmp = resultsByEmployee.find(r => r.id === selectedEmployeeId);

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8 pb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
              <Coins className="h-4 w-4" /> Налоги с ФОТ
            </div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900">Страховые взносы 2025</h1>
            <p className="text-slate-500 max-w-lg">Детальный расчет взносов с учетом предельной базы 2 225 000 ₽ и льготных тарифов.</p>
          </div>

          <div className="bg-white p-4 rounded-3xl border shadow-sm flex flex-wrap gap-6 items-center">
            <div className="space-y-3">
              <Label className="text-[10px] font-black uppercase text-slate-400 ml-1">Тариф организации</Label>
              <RadioGroup 
                value={regime} 
                onValueChange={(val: any) => setRegime(val)}
                className="flex flex-wrap gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="standard" id="std" />
                  <Label htmlFor="std" className="text-xs font-bold">Обычный (30%)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="msp" id="msp" />
                  <Label htmlFor="msp" className="text-xs font-bold text-emerald-600">МСП (15%)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="it" id="it" />
                  <Label htmlFor="it" className="text-xs font-bold text-blue-600">IT (7.6%)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="sez" id="sez" />
                  <Label htmlFor="sez" className="text-xs font-bold text-purple-600">ОЭЗ/СЭЗ (7.6%)</Label>
                </div>
              </RadioGroup>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-400 ml-1">Травматизм (%)</Label>
              <Select value={String(accidentRate)} onValueChange={(v) => setAccidentRate(Number(v))}>
                <SelectTrigger className="h-8 w-24 rounded-xl font-bold border-none bg-slate-50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0.2">0.2%</SelectItem>
                  <SelectItem value="0.5">0.5%</SelectItem>
                  <SelectItem value="0.9">0.9%</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-6">
            <Card className="shadow-xl border-none overflow-hidden rounded-[2rem]">
              <CardHeader className="bg-slate-50/50 border-b flex flex-row items-center justify-between py-4">
                <div>
                  <CardTitle className="text-base">Список сотрудников</CardTitle>
                  <CardDescription className="text-[10px] uppercase font-bold text-slate-400">Предельная база: 2 225 000 ₽</CardDescription>
                </div>
                <Button onClick={addEmployee} size="sm" variant="outline" className="rounded-xl gap-2 border-primary/20 text-primary hover:bg-primary/5">
                  <UserPlus className="h-4 w-4" /> Добавить
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent border-none">
                      <TableHead className="font-bold text-slate-700 pl-6">Сотрудник</TableHead>
                      <TableHead className="text-center font-bold text-slate-700">Оклад</TableHead>
                      <TableHead className="text-center font-bold text-slate-700">На руки (мес)</TableHead>
                      <TableHead className="text-right pr-6 font-bold text-slate-700">Взносы (мес)</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {resultsByEmployee.map((r) => (
                      <TableRow 
                        key={r.id} 
                        className={cn(
                          "group cursor-pointer transition-colors border-slate-50",
                          selectedEmployeeId === r.id ? "bg-primary/5" : "hover:bg-slate-50/50"
                        )}
                        onClick={() => setSelectedEmployeeId(r.id)}
                      >
                        <TableCell className="pl-6">
                          <Input 
                            value={r.name} 
                            onChange={(e) => updateEmployee(r.id, 'name', e.target.value)}
                            className="bg-transparent border-none font-bold p-0 h-8 focus-visible:ring-0 shadow-none text-slate-900"
                          />
                        </TableCell>
                        <TableCell className="w-[140px]">
                          <div className="relative">
                            <Input 
                              type="number"
                              value={r.salary} 
                              onChange={(e) => updateEmployee(r.id, 'salary', Number(e.target.value))}
                              className="h-8 rounded-lg font-bold text-center pr-6"
                            />
                            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">₽</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center font-semibold text-slate-600">
                          {r.currentCalc.netSalary.toLocaleString()} ₽
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <div className="flex flex-col items-end">
                            <span className="font-black text-emerald-600">{(r.currentCalc.contributions + r.currentCalc.accidentInsurance).toLocaleString()} ₽</span>
                            {r.limitMonth && (
                              <Badge variant="outline" className="text-[8px] h-4 py-0 px-1 border-amber-200 text-amber-600">Лимит в {r.limitMonth} мес.</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={(e) => { e.stopPropagation(); removeEmployee(r.id); }}
                            className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 rounded-xl"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter className="bg-slate-900 text-white border-none">
                    <TableRow className="hover:bg-slate-900 border-none">
                      <TableCell className="font-black uppercase tracking-widest text-[10px] text-white/50 pl-6">Итого за первый месяц</TableCell>
                      <TableCell className="text-center font-black">{totals.salary.toLocaleString()} ₽</TableCell>
                      <TableCell className="text-center font-black text-emerald-400">{totals.net.toLocaleString()} ₽</TableCell>
                      <TableCell className="text-right pr-6 font-black text-amber-400">{totals.contributions.toLocaleString()} ₽</TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-3 gap-4">
               <div className="p-6 bg-white rounded-[2rem] border shadow-sm flex items-start gap-4">
                  <div className="p-3 bg-primary/10 rounded-2xl text-primary"><ShieldCheck className="h-6 w-6" /></div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">НДФЛ (мес)</p>
                    <p className="text-xl font-black text-slate-900">{totals.ndfl.toLocaleString()} ₽</p>
                  </div>
               </div>
               <div className="p-6 bg-white rounded-[2rem] border shadow-sm flex items-start gap-4">
                  <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-600"><TrendingUp className="h-6 w-6" /></div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Взносы (мес)</p>
                    <p className="text-xl font-black text-slate-900">{totals.contributions.toLocaleString()} ₽</p>
                  </div>
               </div>
               <div className="p-6 bg-slate-900 rounded-[2rem] shadow-lg flex items-start gap-4 text-white">
                  <div className="p-3 bg-white/10 rounded-2xl text-emerald-400"><Wallet className="h-6 w-6" /></div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-white/40 tracking-widest">Всего (год)</p>
                    <p className="text-xl font-black text-white">{totals.totalYearly.toLocaleString()} ₽</p>
                  </div>
               </div>
            </div>

            <Card className="shadow-xl border-none rounded-[2rem] overflow-hidden">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" /> Годовая динамика взносов
                </CardTitle>
                <CardDescription>Снижение взносов после превышения лимита 2.225 млн ₽</CardDescription>
              </CardHeader>
              <CardContent className="h-[250px] pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold'}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                    <Tooltip 
                      cursor={{fill: 'rgba(0,0,0,0.02)'}}
                      contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                    />
                    <Bar dataKey="value" fill="#10b981" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry, index) => {
                        const isReduction = index > 0 && entry.value < chartData[0].value;
                        return <Cell key={`cell-${index}`} fill={isReduction ? '#3b82f6' : '#10b981'} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="shadow-2xl border-none bg-slate-900 text-white rounded-[2.5rem] overflow-hidden sticky top-24">
              <CardHeader className="p-8 pb-4">
                <CardTitle className="text-lg flex items-center gap-2 text-white">
                  <Calculator className="h-5 w-5 text-emerald-400" /> Детализация сотрудника
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 pt-0 space-y-8">
                {selectedEmp ? (
                  <>
                    <div>
                      <p className="text-[10px] font-black uppercase text-white/40 mb-1 tracking-widest">{selectedEmp.name}</p>
                      <p className="text-3xl font-black text-white">{selectedEmp.salary.toLocaleString()} ₽</p>
                      <p className="text-xs text-white/60 mt-1">Месячный оклад (Gross)</p>
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-white/50 font-bold">НДФЛ 2025</span>
                        <span className="font-black text-red-400">-{selectedEmp.currentCalc.ndfl.toLocaleString()} ₽</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-white/50 font-bold">На руки (Net)</span>
                        <span className="font-black text-emerald-400">{selectedEmp.currentCalc.netSalary.toLocaleString()} ₽</span>
                      </div>
                      <div className="pt-4 border-t border-white/10 space-y-3">
                        <p className="text-[10px] font-black uppercase text-white/30 tracking-widest mb-2">Взносы (Январь)</p>
                        <div className="flex justify-between items-start text-xs">
                          <div className="space-y-1">
                            <p className="font-bold">Единый тариф</p>
                            {regime === 'msp' && (
                              <p className="text-[9px] text-emerald-400 font-medium">Льгота МСП (15% сверх МРОТ)</p>
                            )}
                            {(regime === 'it' || regime === 'sez') && (
                              <p className="text-[9px] text-blue-400 font-medium">Льгота IT/СЭЗ (7.6%)</p>
                            )}
                          </div>
                          <span className="font-black text-white/90">{selectedEmp.currentCalc.contributions.toLocaleString()} ₽</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold">Травматизм ({accidentRate}%)</span>
                          <span className="font-black text-white/90">{selectedEmp.currentCalc.accidentInsurance.toLocaleString()} ₽</span>
                        </div>
                      </div>
                    </div>

                    {selectedEmp.limitMonth && (
                      <div className="p-4 bg-blue-500/10 rounded-2xl border border-blue-500/20 flex items-start gap-3">
                        <AlertTriangle className="h-4 w-4 text-blue-400 shrink-0" />
                        <div>
                          <p className="text-[10px] font-bold text-blue-200">Предельная база будет достигнута</p>
                          <p className="text-[10px] text-blue-300/70">
                            {regime === 'it' || regime === 'sez' 
                              ? `В ${selectedEmp.limitMonth}-м месяце. После этого взносы составят 0%.` 
                              : `В ${selectedEmp.limitMonth}-м месяце. С этого момента взносы снизятся до 15.1%.`}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="p-6 bg-white/5 rounded-3xl border border-white/10 space-y-2">
                       <p className="text-[10px] font-black uppercase text-white/40">Итого стоимость в год</p>
                       <p className="text-2xl font-black text-white">{selectedEmp.totalYearlyCost.toLocaleString()} ₽</p>
                       <p className="text-[10px] text-white/30 font-medium italic">Эффективная наценка: {((selectedEmp.totalYearlyCost / (selectedEmp.salary * 12) - 1) * 100).toFixed(1)}%</p>
                    </div>

                    <div className="flex items-start gap-3 p-4 bg-primary/10 rounded-2xl text-[10px] text-primary-200/80 leading-relaxed font-medium">
                      <Zap className="h-4 w-4 shrink-0 text-amber-400" />
                      С 2025 года для IT и Сколково действует тариф 7.6% до лимита 2.225 млн ₽. После превышения лимита взносы обнуляются.
                    </div>
                  </>
                ) : (
                  <div className="text-center py-20 opacity-30">
                    <Coins className="h-12 w-12 mx-auto mb-4" />
                    <p className="text-sm font-bold">Выберите сотрудника для просмотра деталей</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
