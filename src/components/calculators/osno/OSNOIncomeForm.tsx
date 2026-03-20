"use client";

import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { NumberInput } from '@/components/ui/number-input';
import { OSONOQuarterData } from '@/types/calculations';
import { ArrowUpRight, ArrowDownRight, Wallet, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface OSNOIncomeFormProps {
  data: OSONOQuarterData[];
  onUpdate: (quarter: number, field: keyof OSONOQuarterData, value: number) => void;
}

export function OSNOIncomeForm({ data, onUpdate }: OSNOIncomeFormProps) {
  const quarters = [1, 2, 3, 4];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      <Table>
        <TableHeader className="bg-slate-50/50">
          <TableRow>
            <TableHead className="w-[280px] font-bold">Операционный показатель</TableHead>
            {quarters.map(q => (
              <TableHead key={q} className="text-center font-bold">{q} Квартал</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow className="group">
            <TableCell className="font-semibold text-slate-700">
              <div className="flex items-center gap-2">
                <ArrowUpRight className="h-4 w-4 text-emerald-500" />
                <span>Выручка (с НДС)</span>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger><Info className="h-3 w-3 text-slate-300" /></TooltipTrigger>
                    <TooltipContent>Сумма всех продаж по чекам/актам с учетом налога</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </TableCell>
            {quarters.map(q => (
              <TableCell key={q} className="p-2">
                <NumberInput 
                  value={data.find(d => d.quarter === q)?.revenueWithNDS || 0} 
                  onChange={(val) => onUpdate(q, 'revenueWithNDS', val)}
                  className="h-10 border-transparent bg-slate-50/30"
                />
              </TableCell>
            ))}
          </TableRow>

          <TableRow className="group">
            <TableCell className="font-semibold text-slate-700">
              <div className="flex items-center gap-2">
                <ArrowDownRight className="h-4 w-4 text-red-500" />
                <span>Расходы (с НДС)</span>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger><Info className="h-3 w-3 text-slate-300" /></TooltipTrigger>
                    <TooltipContent>Закупки у поставщиков, которые выделяют НДС в счетах-фактурах</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </TableCell>
            {quarters.map(q => (
              <TableCell key={q} className="p-2">
                <NumberInput 
                  value={data.find(d => d.quarter === q)?.expensesWithNDS || 0} 
                  onChange={(val) => onUpdate(q, 'expensesWithNDS', val)}
                  className="h-10 border-transparent bg-slate-50/30"
                />
              </TableCell>
            ))}
          </TableRow>

          <TableRow className="group bg-slate-50/20">
            <TableCell className="font-semibold text-slate-700">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-primary" />
                <span>Прочие расходы (без НДС)</span>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger><Info className="h-3 w-3 text-slate-300" /></TooltipTrigger>
                    <TooltipContent>Аренда у физлиц, услуги без НДС, амортизация и т.д.</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </TableCell>
            {quarters.map(q => (
              <TableCell key={q} className="p-2">
                <NumberInput 
                  value={data.find(d => d.quarter === q)?.otherExpensesNoNDS || 0} 
                  onChange={(val) => onUpdate(q, 'otherExpensesNoNDS', val)}
                  className="h-10 border-transparent bg-slate-50/30"
                />
              </TableCell>
            ))}
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
