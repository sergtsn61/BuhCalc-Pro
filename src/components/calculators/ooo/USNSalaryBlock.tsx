"use client";

import React from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow,
  TableFooter
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { 
  Plus, 
  Trash2, 
  Users, 
  Wallet, 
  Info,
  TrendingUp,
  ShieldCheck,
  UserPlus
} from 'lucide-react';
import { EmployeeSalary } from '@/types/calculations';
import { calculateSalaryTaxes } from '@/utils/tax/contributions';
import { cn } from '@/lib/utils';

interface USNSalaryBlockProps {
  employees: EmployeeSalary[];
  isSmallBusiness: boolean;
  onUpdate: (id: string, field: keyof EmployeeSalary, value: any) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
}

export function USNSalaryBlock({ 
  employees, 
  isSmallBusiness, 
  onUpdate, 
  onAdd, 
  onRemove 
}: USNSalaryBlockProps) {
  
  const results = employees.map(emp => {
    if (!emp.isActive) return { ndfl: 0, contributions: 0, netSalary: 0, totalCost: 0 };
    return calculateSalaryTaxes(emp.salary, 0, isSmallBusiness);
  });

  const totals = results.reduce((acc, curr) => ({
    salary: acc.salary + (employees[results.indexOf(curr)]?.salary || 0),
    ndfl: acc.ndfl + curr.ndfl,
    contributions: acc.contributions + curr.contributions + (curr as any).accidentInsurance || 0,
    net: acc.net + curr.netSalary,
    total: acc.total + curr.totalCost
  }), { salary: 0, ndfl: 0, contributions: 0, net: 0, total: 0 });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-xl">
            <Users className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Персонал и ФОТ</h3>
            <p className="text-xs text-muted-foreground">Расчет зарплатных налогов и взносов</p>
          </div>
        </div>
        <Button onClick={onAdd} variant="outline" className="rounded-xl gap-2 border-primary/20 hover:bg-primary/5 text-primary">
          <UserPlus className="h-4 w-4" /> Добавить сотрудника
        </Button>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[40px]"></TableHead>
              <TableHead className="font-bold text-slate-700">Сотрудник / Должность</TableHead>
              <TableHead className="text-center font-bold text-slate-700">Оклад (Грязными)</TableHead>
              <TableHead className="text-center font-bold text-slate-700">На руки (Нетто)</TableHead>
              <TableHead className="text-center font-bold text-slate-700">Взносы</TableHead>
              <TableHead className="text-right pr-6 font-bold text-slate-700">Итого расходы</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {employees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-muted-foreground italic">
                  Список сотрудников пуст. Нажмите кнопку выше, чтобы добавить персонал.
                </TableCell>
              </TableRow>
            ) : (
              employees.map((emp, i) => {
                const res = results[i];
                return (
                  <TableRow key={emp.id} className={cn("group transition-colors", !emp.isActive && "opacity-50 grayscale")}>
                    <TableCell className="text-center text-slate-300 font-mono text-xs">{i + 1}</TableCell>
                    <TableCell>
                      <Input 
                        value={emp.name} 
                        onChange={(e) => onUpdate(emp.id, 'name', e.target.value)}
                        className="bg-transparent border-none font-bold p-0 h-8 focus-visible:ring-0 shadow-none text-slate-900"
                        placeholder="ФИО или должность"
                      />
                    </TableCell>
                    <TableCell className="w-[160px]">
                      <div className="relative">
                        <Input 
                          type="number"
                          value={emp.salary} 
                          onChange={(e) => onUpdate(emp.id, 'salary', Number(e.target.value))}
                          className="h-9 rounded-xl font-bold pl-3 pr-8 text-center"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">₽</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center font-semibold text-slate-600">
                      {res.netSalary.toLocaleString()} ₽
                    </TableCell>
                    <TableCell className="text-center">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger className="cursor-help">
                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-100 font-bold">
                              {res.contributions.toLocaleString()} ₽
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent className="text-[10px]">
                            Включая ПФР, ФОМС, ФСС {isSmallBusiness ? '(Льгота МСП)' : ''}
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </TableCell>
                    <TableCell className="text-right pr-6 font-black text-slate-900">
                      {res.totalCost.toLocaleString()} ₽
                    </TableCell>
                    <TableCell>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => onRemove(emp.id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all rounded-xl"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
          {employees.length > 0 && (
            <TableFooter className="bg-slate-900 text-white border-none">
              <TableRow className="hover:bg-slate-900 border-none">
                <TableCell colSpan={2} className="font-black uppercase tracking-widest text-[10px] text-white/50 pl-10">
                  Итого фонд оплаты труда
                </TableCell>
                <TableCell className="text-center font-black text-white">{totals.salary.toLocaleString()} ₽</TableCell>
                <TableCell className="text-center font-black text-emerald-400">{totals.net.toLocaleString()} ₽</TableCell>
                <TableCell className="text-center font-black text-amber-400">{totals.contributions.toLocaleString()} ₽</TableCell>
                <TableCell className="text-right pr-6 font-black text-white text-lg">
                  {totals.total.toLocaleString()} ₽
                </TableCell>
                <TableCell></TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </Table>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-primary/5 p-5 rounded-[2rem] border border-primary/10 flex items-start gap-4">
          <div className="p-3 bg-white rounded-2xl shadow-sm">
            <ShieldCheck className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-primary/60 tracking-widest mb-1">НДФЛ в бюджет</p>
            <p className="text-2xl font-black text-slate-900">{totals.ndfl.toLocaleString()} ₽</p>
            <p className="text-[10px] text-slate-500 mt-1 font-medium">Удерживается из зарплаты</p>
          </div>
        </div>

        <div className="bg-emerald-500/5 p-5 rounded-[2rem] border border-emerald-500/10 flex items-start gap-4">
          <div className="p-3 bg-white rounded-2xl shadow-sm">
            <TrendingUp className="h-6 w-6 text-emerald-500" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-emerald-600/60 tracking-widest mb-1">Взносы (год)</p>
            <p className="text-2xl font-black text-slate-900">{(totals.contributions * 12).toLocaleString()} ₽</p>
            <p className="text-[10px] text-slate-500 mt-1 font-medium">Сверх оклада работодателем</p>
          </div>
        </div>

        <div className="bg-slate-900 p-5 rounded-[2rem] shadow-xl flex items-start gap-4 text-white">
          <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md">
            <Wallet className="h-6 w-6 text-emerald-400" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-white/40 tracking-widest mb-1">Общие затраты (мес)</p>
            <p className="text-2xl font-black text-white">{totals.total.toLocaleString()} ₽</p>
            <p className="text-[10px] text-white/30 mt-1 font-medium italic">ФОТ + Налоги + Взносы</p>
          </div>
        </div>
      </div>
    </div>
  );
}
