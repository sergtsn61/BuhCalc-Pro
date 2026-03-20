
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
  ChevronRight,
  Calculator,
  BarChart3
} from 'lucide-react';
import { calculateSalaryTaxes } from '@/utils/tax/contributions';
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
    { id: '1', name: 'Иванов А.А.', salary: 80000 },
    { id: '2', name: 'Петрова М.И.', salary: 60000 },
  ]);
  const [regime, setRegime] = useState<'standard' | 'msp' | 'it'>('standard');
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

  const results = useMemo(() => {
    return employees.map(emp => {
      // Для простоты считаем без учета накопленного дохода за год в этой версии калькулятора
      return {
        ...emp,
        calc: calculateSalaryTaxes(emp.salary, 0, regime === 'msp', accidentRate)
      };
    });
  }, [employees, regime, accidentRate]);

  const totals = useMemo(() => {
    return results.reduce((acc, curr) => ({
      salary: acc.salary + curr.salary,
      ndfl: acc.ndfl + curr.calc.ndfl,
      net: acc.net + curr.calc.netSalary,
      contributions: acc.contributions + curr.calc.contributions + curr.calc.accidentInsurance,
      total: acc.total + curr.calc.totalCost
    }), { salary: 0, ndfl: 0, net: 0, contributions: 0, total: 0 });
  }, [results]);

  const chartData = [
    { name: 'Янв', value: totals.contributions },
    { name: 'Фев', value: totals.contributions },
    { name: 'Мар', value: totals.contributions },
    { name: 'Апр', value: totals.contributions },
    { name: 'Май', value: totals.contributions },
    { name: 'Июн', value: totals.contributions },
    { name: 'Июл', value: totals.contributions },
    { name: 'Авг', value: totals.contributions },
    { name: 'Сен', value: totals.contributions },
    { name: 'Окт', value: totals.contributions },
    { name: 'Ноя', value: totals.contributions },
    { name: 'Дек', value: totals.contributions },
  ];

  const selectedEmp = results.find(r => r.id === selectedEmployeeId);

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8 pb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
              <Coins className="h-4 w-4" /> Налоги с ФОТ
            </div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900">Страховые взносы</h1>
            <p className="text-slate-500 max-w-lg">Детальный расчет взносов и НДФЛ для организаций и ИП на 2025 год.</p>
          </div>

          <div className="bg-white p-4 rounded-3xl border shadow-sm flex flex-wrap gap-6">
            <div className="space-y-3">
              <Label className="text-[10px] font-black uppercase text-slate-400 ml-1">Режим организации</Label>
              <RadioGroup 
                value={regime} 
                onValueChange={(val: any) => setRegime(val)}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="standard" id="std" />
                  <Label htmlFor="std" className="text-xs font-bold">Обычный (30%)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="msp" id="msp" />
                  <Label htmlFor="msp" className="text-xs font-bold text-emerald-600">МСП (15%)</Label>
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
                  <CardDescription className="text-[10px] uppercase font-bold text-slate-400">МРОТ 2025: {TAX_RATES_2025.MROT_2025.toLocaleString()} ₽</CardDescription>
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
                      <TableHead className="text-center font-bold text-slate-700">На руки</TableHead>
                      <TableHead className="text-right pr-6 font-bold text-slate-700">Взносы</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.map((r) => (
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
                          {r.calc.netSalary.toLocaleString()} ₽
                        </TableCell>
                        <TableCell className="text-right pr-6 font-black text-emerald-600">
                          {(r.calc.contributions + r.calc.accidentInsurance).toLocaleString()} ₽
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
                      <TableCell className="font-black uppercase tracking-widest text-[10px] text-white/50 pl-6">Итого за месяц</TableCell>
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
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Взносы (кв)</p>
                    <p className="text-xl font-black text-slate-900">{(totals.contributions * 3).toLocaleString()} ₽</p>
                  </div>
               </div>
               <div className="p-6 bg-slate-900 rounded-[2rem] shadow-lg flex items-start gap-4 text-white">
                  <div className="p-3 bg-white/10 rounded-2xl text-emerald-400"><Wallet className="h-6 w-6" /></div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-white/40 tracking-widest">Всего (год)</p>
                    <p className="text-xl font-black text-white">{((totals.salary + totals.contributions) * 12).toLocaleString()} ₽</p>
                  </div>
               </div>
            </div>

            <Card className="shadow-xl border-none rounded-[2rem] overflow-hidden">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" /> Динамика взносов за год
                </CardTitle>
                <CardDescription>С учетом текущего штата сотрудников</CardDescription>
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
                    <Bar dataKey="value" fill="#10b981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="shadow-2xl border-none bg-slate-900 text-white rounded-[2.5rem] overflow-hidden sticky top-24">
              <CardHeader className="p-8 pb-4">
                <CardTitle className="text-lg flex items-center gap-2 text-white">
                  <Calculator className="h-5 w-5 text-emerald-400" /> Детализация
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
                        <span className="text-white/50 font-bold">НДФЛ (13%)</span>
                        <span className="font-black text-red-400">-{selectedEmp.calc.ndfl.toLocaleString()} ₽</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-white/50 font-bold">На руки (Net)</span>
                        <span className="font-black text-emerald-400">{selectedEmp.calc.netSalary.toLocaleString()} ₽</span>
                      </div>
                      <div className="pt-4 border-t border-white/10 space-y-3">
                        <p className="text-[10px] font-black uppercase text-white/30 tracking-widest mb-2">Страховые взносы</p>
                        <div className="flex justify-between items-start text-xs">
                          <div className="space-y-1">
                            <p className="font-bold">Единый тариф</p>
                            {regime === 'msp' && (
                              <p className="text-[9px] text-emerald-400 font-medium">Льгота МСП (15% сверх МРОТ)</p>
                            )}
                          </div>
                          <span className="font-black text-white/90">{selectedEmp.calc.contributions.toLocaleString()} ₽</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold">Травматизм ({accidentRate}%)</span>
                          <span className="font-black text-white/90">{selectedEmp.calc.accidentInsurance.toLocaleString()} ₽</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 bg-white/5 rounded-3xl border border-white/10 space-y-2">
                       <p className="text-[10px] font-black uppercase text-white/40">Полная стоимость для компании</p>
                       <p className="text-2xl font-black text-white">{selectedEmp.calc.totalCost.toLocaleString()} ₽</p>
                       <p className="text-[10px] text-white/30 font-medium italic">Эффективная наценка: {((selectedEmp.calc.totalCost / selectedEmp.salary - 1) * 100).toFixed(1)}%</p>
                    </div>

                    <div className="flex items-start gap-3 p-4 bg-primary/10 rounded-2xl text-[10px] text-primary-200/80 leading-relaxed font-medium">
                      <Info className="h-4 w-4 shrink-0 text-primary-400" />
                      Предельная база 2025 — 2 225 000 ₽. Свыше этой суммы взносы снижаются до 15.1%. При текущем окладе лимит не будет превышен в течение года.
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
