"use client";

import React, { useMemo } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useStore } from '@/lib/store';
import { calculateTaxes } from '@/lib/tax-logic';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, TrendingDown, TrendingUp, HelpCircle } from 'lucide-react';
import { QuarterData, BusinessProfile } from '@/lib/types';

export default function ComparisonPage() {
  const { profile, tracking, isLoaded } = useStore();

  const comparisonData = useMemo(() => {
    if (!isLoaded || tracking.length === 0) return null;

    const totalData: QuarterData = tracking.reduce((acc, curr) => ({
      ...acc,
      revenue: acc.revenue + curr.revenue,
      expenses: acc.expenses + curr.expenses,
      salaryFund: acc.salaryFund + curr.salaryFund,
      paidContributions: acc.paidContributions + curr.paidContributions,
    }), { ...tracking[0], revenue: 0, expenses: 0, salaryFund: 0, paidContributions: 0 });

    const regimes: { label: string, profile: BusinessProfile }[] = [
      { 
        label: 'УСН Доходы (6%)', 
        profile: { ...profile, legalEntityType: 'OOO_USN', usnType: 'income', usnRate: 6 } 
      },
      { 
        label: 'УСН Доходы-Расходы (15%)', 
        profile: { ...profile, legalEntityType: 'OOO_USN', usnType: 'income_expense', usnRate: 15 } 
      },
      { 
        label: 'ОСНО (НДС + Прибыль)', 
        profile: { ...profile, legalEntityType: 'OOO_NDS' } 
      }
    ];

    const results = regimes.map(r => {
      const calc = calculateTaxes(r.profile, totalData);
      return {
        name: r.label,
        totalTax: calc.totalPayable,
        netIncome: totalData.revenue - totalData.expenses - calc.totalPayable,
        effectiveRate: (calc.totalPayable / totalData.revenue) * 100
      };
    });

    return results.sort((a, b) => a.totalTax - b.totalTax);
  }, [profile, tracking, isLoaded]);

  if (!isLoaded) return null;

  return (
    <AppLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Сравнение налоговых систем</h1>
          <p className="text-muted-foreground">Анализ эффективности текущего режима относительно альтернативных вариантов.</p>
        </div>

        {!comparisonData ? (
          <Card className="p-12 text-center shadow-xl border-dashed border-2 flex flex-col items-center gap-4 bg-muted/20">
             <HelpCircle className="h-12 w-12 text-muted-foreground" />
             <div>
                <h3 className="text-xl font-bold">Недостаточно данных для анализа</h3>
                <p className="text-muted-foreground">Пожалуйста, внесите данные о доходах хотя бы за один квартал.</p>
             </div>
          </Card>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              {comparisonData.map((item, idx) => (
                <Card key={idx} className={cn(
                  "shadow-xl border-2 transition-all duration-300 overflow-hidden",
                  idx === 0 ? "border-green-500 scale-105" : "border-transparent"
                )}>
                  <div className={cn(
                    "p-4 text-center font-bold text-white uppercase tracking-widest text-xs",
                    idx === 0 ? "bg-green-500" : "bg-muted-foreground/20 text-muted-foreground"
                  )}>
                    {idx === 0 ? 'Рекомендовано' : `Вариант ${idx + 1}`}
                  </div>
                  <CardHeader>
                    <CardTitle className="text-lg">{item.name}</CardTitle>
                    <CardDescription>Эффективная ставка: {item.effectiveRate.toFixed(1)}%</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-bold">Налоги за год</p>
                      <p className="text-2xl font-black">{item.totalTax.toLocaleString()} ₽</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-bold">Чистая прибыль</p>
                      <p className="text-xl font-bold text-green-600">{item.netIncome.toLocaleString()} ₽</p>
                    </div>
                    {idx === 0 && (
                      <div className="pt-4 flex items-center gap-2 text-green-700 text-sm font-bold bg-green-50 p-2 rounded-xl">
                        <TrendingDown className="h-4 w-4" /> Экономия до {(comparisonData[comparisonData.length-1].totalTax - item.totalTax).toLocaleString()} ₽
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="shadow-xl border-none">
              <CardHeader>
                <CardTitle>Детальное сравнение показателей</CardTitle>
                <CardDescription>Итоговые значения за текущий год (2024)</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[300px]">Параметр</TableHead>
                      {comparisonData.map((item, i) => (
                        <TableHead key={i} className="text-right">{item.name}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Общая налоговая нагрузка</TableCell>
                      {comparisonData.map((item, i) => (
                        <TableCell key={i} className="text-right font-bold">{item.totalTax.toLocaleString()} ₽</TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Эффективная процентная ставка</TableCell>
                      {comparisonData.map((item, i) => (
                        <TableCell key={i} className="text-right">
                          <Badge variant={i === 0 ? 'default' : 'secondary'}>{item.effectiveRate.toFixed(2)}%</Badge>
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Риск налоговой проверки</TableCell>
                      {comparisonData.map((item, i) => (
                        <TableCell key={i} className="text-right">
                          {item.effectiveRate < 3 ? (
                            <div className="flex items-center justify-end text-orange-500 gap-1 text-xs">
                               <TrendingUp className="h-3 w-3" /> Высокий
                            </div>
                          ) : (
                            <div className="flex items-center justify-end text-green-500 gap-1 text-xs">
                               <CheckCircle2 className="h-3 w-3" /> Низкий
                            </div>
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Сложность учета</TableCell>
                      {comparisonData.map((item, i) => (
                        <TableCell key={i} className="text-right text-xs">
                          {item.name.includes('НДС') ? 'Максимальная (Требуется бух.)' : 'Минимальная'}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
