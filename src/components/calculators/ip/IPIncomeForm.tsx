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
import { NumberInput } from '@/components/ui/number-input';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  ShieldCheck, 
  Info,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { QuarterData, TaxPeriod } from '@/lib/types';
import { cn } from '@/lib/utils';

interface IPIncomeFormProps {
  data: QuarterData[];
  onUpdate: (period: TaxPeriod, field: keyof QuarterData, value: number) => void;
  taxSystem: string;
}

export function IPIncomeForm({ data, onUpdate, taxSystem }: IPIncomeFormProps) {
  const isUsn15 = taxSystem === 'usn-15';

  const calculateTotal = (field: keyof QuarterData) => {
    return data.reduce((sum, q) => sum + (Number(q[field]) || 0), 0);
  };

  const periods: TaxPeriod[] = ['Q1', 'Q2', 'Q3', 'Q4'];

  const HeaderWithTooltip = ({ title, hint }: { title: string; hint: string }) => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger className="flex items-center gap-1.5 mx-auto font-bold text-slate-600 hover:text-primary transition-colors">
          {title} <Info className="h-3 w-3 text-slate-300" />
        </TooltipTrigger>
        <TooltipContent className="max-w-[200px] text-xs">
          {hint}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      <Table>
        <TableHeader className="bg-slate-50/50">
          <TableRow className="hover:bg-transparent border-b">
            <TableHead className="w-[220px] font-bold text-slate-900">Показатель</TableHead>
            {periods.map((p, i) => (
              <TableHead key={p} className="text-center p-4">
                <HeaderWithTooltip 
                  title={`${i + 1} Квартал`} 
                  hint={`Данные за период с ${i * 3 + 1}.01 по ${(i + 1) * 3}.31`} 
                />
              </TableHead>
            ))}
            <TableHead className="text-right pr-6 font-black text-primary">Итого</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {/* Доходы */}
          <TableRow className="group">
            <TableCell className="font-semibold text-slate-700">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-emerald-50 rounded-lg group-hover:bg-emerald-100 transition-colors">
                  <ArrowUpRight className="h-4 w-4 text-emerald-600" />
                </div>
                <span>Доходы (Выручка)</span>
              </div>
            </TableCell>
            {periods.map((p) => {
              const qData = data.find(d => d.period === p);
              return (
                <TableCell key={p} className="p-2">
                  <NumberInput 
                    value={qData?.revenue || 0} 
                    onChange={(val) => onUpdate(p, 'revenue', val)}
                    className="h-10 border-transparent hover:border-slate-200 focus:bg-white bg-slate-50/30"
                  />
                </TableCell>
              );
            })}
            <TableCell className="text-right pr-6">
              <div className="flex flex-col items-end">
                <span className="font-black text-slate-900">{calculateTotal('revenue').toLocaleString()} ₽</span>
                <span className="text-[10px] uppercase font-bold text-emerald-500 flex items-center gap-0.5">
                  <TrendingUp className="h-2 w-2" /> за год
                </span>
              </div>
            </TableCell>
          </TableRow>

          {/* Расходы (УСН 15%) */}
          {isUsn15 && (
            <TableRow className="group">
              <TableCell className="font-semibold text-slate-700">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-red-50 rounded-lg group-hover:bg-red-100 transition-colors">
                    <ArrowDownRight className="h-4 w-4 text-red-500" />
                  </div>
                  <span>Расходы</span>
                </div>
              </TableCell>
              {periods.map((p) => {
                const qData = data.find(d => d.period === p);
                return (
                  <TableCell key={p} className="p-2">
                    <NumberInput 
                      value={qData?.expenses || 0} 
                      onChange={(val) => onUpdate(p, 'expenses', val)}
                      className="h-10 border-transparent hover:border-slate-200 focus:bg-white bg-slate-50/30"
                    />
                  </TableCell>
                );
              })}
              <TableCell className="text-right pr-6">
                 <div className="flex flex-col items-end">
                  <span className="font-black text-slate-900">{calculateTotal('expenses').toLocaleString()} ₽</span>
                  <span className="text-[10px] uppercase font-bold text-red-400 flex items-center gap-0.5">
                    <TrendingDown className="h-2 w-2" /> затраты
                  </span>
                </div>
              </TableCell>
            </TableRow>
          )}

          {/* Уплаченные взносы */}
          <TableRow className="group bg-slate-50/30">
            <TableCell className="font-semibold text-slate-700">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-primary/5 rounded-lg group-hover:bg-primary/10 transition-colors">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                </div>
                <span>Уплаченные взносы</span>
              </div>
            </TableCell>
            {periods.map((p) => {
              const qData = data.find(d => d.period === p);
              return (
                <TableCell key={p} className="p-2">
                  <NumberInput 
                    value={qData?.paidContributions || 0} 
                    onChange={(val) => onUpdate(p, 'paidContributions', val)}
                    className="h-10 border-transparent hover:border-slate-200 focus:bg-white bg-slate-50/30"
                  />
                </TableCell>
              );
            })}
            <TableCell className="text-right pr-6 font-black text-slate-900">
              {calculateTotal('paidContributions').toLocaleString()} ₽
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
