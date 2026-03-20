"use client";

import React from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { NumberInput } from '@/components/ui/number-input';
import { OOOQuarterData, TaxPeriod } from '@/lib/types';
import { 
  TrendingUp, 
  Users, 
  ArrowUpRight, 
  ArrowDownRight,
  ShieldCheck
} from 'lucide-react';

interface OOOIncomeFormProps {
  data: OOOQuarterData[];
  onUpdate: (quarter: number, field: keyof OOOQuarterData, value: number) => void;
  taxSystem: string;
}

export function OOOIncomeForm({ data, onUpdate, taxSystem }: OOOIncomeFormProps) {
  const isUsn15 = taxSystem === 'usn-15';
  const quarters = [1, 2, 3, 4];

  const calculateTotal = (field: keyof OOOQuarterData) => {
    return data.reduce((sum, q) => sum + (Number(q[field]) || 0), 0);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      <Table>
        <TableHeader className="bg-slate-50/50">
          <TableRow>
            <TableHead className="w-[220px] font-bold">Показатель</TableHead>
            {quarters.map(q => (
              <TableHead key={q} className="text-center font-bold">{q} Квартал</TableHead>
            ))}
            <TableHead className="text-right pr-6 font-black text-primary">Итого</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {/* Доходы */}
          <TableRow className="group">
            <TableCell className="font-semibold text-slate-700">
              <div className="flex items-center gap-2">
                <ArrowUpRight className="h-4 w-4 text-emerald-500" />
                <span>Доходы</span>
              </div>
            </TableCell>
            {quarters.map(q => (
              <TableCell key={q} className="p-2">
                <NumberInput 
                  value={data.find(d => d.quarter === q)?.income || 0} 
                  onChange={(val) => onUpdate(q, 'income', val)}
                  className="h-10 border-transparent bg-slate-50/30"
                />
              </TableCell>
            ))}
            <TableCell className="text-right pr-6 font-bold">{calculateTotal('income').toLocaleString()} ₽</TableCell>
          </TableRow>

          {/* Расходы (только УСН 15) */}
          {isUsn15 && (
            <TableRow className="group">
              <TableCell className="font-semibold text-slate-700">
                <div className="flex items-center gap-2">
                  <ArrowDownRight className="h-4 w-4 text-red-500" />
                  <span>Расходы</span>
                </div>
              </TableCell>
              {quarters.map(q => (
                <TableCell key={q} className="p-2">
                  <NumberInput 
                    value={data.find(d => d.quarter === q)?.expenses || 0} 
                    onChange={(val) => onUpdate(q, 'expenses', val)}
                    className="h-10 border-transparent bg-slate-50/30"
                  />
                </TableCell>
              ))}
              <TableCell className="text-right pr-6 font-bold">{calculateTotal('expenses').toLocaleString()} ₽</TableCell>
            </TableRow>
          )}

          {/* ФОТ */}
          <TableRow className="group bg-slate-50/20">
            <TableCell className="font-semibold text-slate-700">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <span>ФОТ (Зарплаты)</span>
              </div>
            </TableCell>
            {quarters.map(q => (
              <TableCell key={q} className="p-2">
                <NumberInput 
                  value={data.find(d => d.quarter === q)?.salaryFund || 0} 
                  onChange={(val) => onUpdate(q, 'salaryFund', val)}
                  className="h-10 border-transparent bg-slate-50/30"
                />
              </TableCell>
            ))}
            <TableCell className="text-right pr-6 font-bold">{calculateTotal('salaryFund').toLocaleString()} ₽</TableCell>
          </TableRow>

          {/* Уплаченные взносы */}
          <TableRow className="group">
            <TableCell className="font-semibold text-slate-700">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-accent" />
                <span>Уплаченные взносы</span>
              </div>
            </TableCell>
            {quarters.map(q => (
              <TableCell key={q} className="p-2">
                <NumberInput 
                  value={data.find(d => d.quarter === q)?.paidContributions || 0} 
                  onChange={(val) => onUpdate(q, 'paidContributions', val)}
                  className="h-10 border-transparent bg-slate-50/30"
                />
              </TableCell>
            ))}
            <TableCell className="text-right pr-6 font-bold">{calculateTotal('paidContributions').toLocaleString()} ₽</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
