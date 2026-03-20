
"use client";

import React, { useMemo } from 'react';
import { useStore } from '@/lib/store';
import { useCalculation } from '@/hooks/useCalculation';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Zap, CalendarDays, TrendingUp, Info } from 'lucide-react';
import { 
  Cell,
  Pie,
  ResponsiveContainer,
  Tooltip,
  Legend,
  PieChart as RePieChart
} from 'recharts';

import { SummaryCards } from '@/components/dashboard/SummaryCards';
import { TaxChart } from '@/components/dashboard/TaxChart';
import { PaymentCalendar } from '@/components/dashboard/PaymentCalendar';
import { OptimizationBench } from '@/components/dashboard/OptimizationBench';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { calculateIPTaxes } from '@/lib/ip-tax-logic';
import { calculateOOOUSN } from '@/utils/tax/oooTax';
import { calculateOOONDS } from '@/utils/tax/osnoTax';

export default function Dashboard() {
  const { profile, tracking, isLoaded } = useStore();
  const { result, type, isReady } = useCalculation();

  // 1. Маппинг данных для SummaryCards
  const stats = useMemo(() => {
    if (!isReady || !result) return null;

    let revenue = 0;
    let tax = 0;
    let contributions = 0;
    let ndfl = 0;

    if (type === 'IP') {
      const res = result as any;
      revenue = res.totalIncome;
      tax = res.taxToPay;
      contributions = res.totalContributions;
    } else if (type === 'OOO_USN') {
      const res = result as any;
      revenue = res.totalIncome;
      tax = res.usnTax;
      contributions = res.totalContributions;
      ndfl = res.totalNDFL;
    } else if (type === 'OOO_NDS') {
      const res = result as any;
      revenue = res.revenue;
      tax = res.ndsToPay + res.profitTax;
      contributions = res.totalContributions;
      ndfl = res.totalNDFL;
    }

    return {
      revenue,
      tax,
      contributions,
      ndfl,
      totalLoad: tax + contributions + ndfl
    };
  }, [result, type, isReady]);

  // 2. Сравнение систем (Benchmark) с использованием реальных функций расчета
  const comparison = useMemo(() => {
    if (!isLoaded || tracking.length === 0) return [];
    
    const totalRev = tracking.reduce((sum, q) => sum + q.revenue, 0);
    const totalExp = tracking.reduce((sum, q) => sum + q.expenses, 0);

    if (totalRev === 0) return [];

    const quartersForIP = tracking.map((t, i) => ({
      quarter: (i + 1) as any,
      income: t.revenue,
      expenses: t.expenses,
      paidContributions: 0,
      paidTaxAdvance: 0
    }));

    const regimes = [
      { label: 'ИП УСН 6%', calc: () => calculateIPTaxes({ taxSystem: 'usn-6', year: profile.year, quarters: quartersForIP, hasEmployees: false }).totalPayments },
      { label: 'ООО УСН 6%', calc: () => calculateOOOUSN({ taxSystem: 'usn-6', year: profile.year, quarters: [], isSmallBusiness: true, employees: [] }).totalPayments }, // Упрощенно для пустых сотрудников
      { label: 'ООО ОСНО', calc: () => calculateOOONDS({ year: profile.year, quarters: [], employees: [], isSmallBusiness: true, ndsRate: 20, hasReducedNDS: false }).totalTaxes }
    ];

    return regimes.map(r => {
      const total = r.calc();
      return {
        label: r.label,
        total: Math.round(total),
        rate: totalRev > 0 ? (total / totalRev) * 100 : 0
      };
    }).sort((a, b) => a.total - b.total);
  }, [tracking, isLoaded, profile.year]);

  // 3. Данные для графиков
  const chartData = useMemo(() => {
    return tracking.map(q => ({
      name: q.period,
      Налог: Math.round(q.revenue * 0.06), // Примерная оценка для графика
      Взносы: Math.round(q.salaryFund * 0.15),
      НДФЛ: Math.round(q.salaryFund * 0.13)
    }));
  }, [tracking]);

  const pieData = useMemo(() => {
    if (!stats) return [];
    return [
      { name: 'Налоги', value: stats.tax },
      { name: 'Взносы', value: stats.contributions },
      { name: 'НДФЛ', value: stats.ndfl },
    ].filter(d => d.value > 0);
  }, [stats]);

  const COLORS = ['#2563eb', '#10b981', '#f59e0b'];

  if (!isLoaded) return <div className="flex h-screen items-center justify-center font-bold text-primary animate-pulse text-xl">Загрузка BuhCalc Pro...</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Header Section */}
      <div className="relative overflow-hidden bg-slate-900 rounded-[2.5rem] p-8 md:p-12 text-white shadow-2xl">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/20 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2 uppercase">Сводка — {profile.year}</h1>
            <p className="text-slate-400 font-medium flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Финансовый мониторинг для <span className="text-white font-bold">{profile.name || 'вашего бизнеса'}</span>
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/assistant">
              <Button className="bg-accent hover:bg-accent/90 text-white rounded-xl shadow-lg shadow-accent/20 h-12 px-6">
                <Zap className="h-4 w-4 mr-2" /> AI Анализ
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <SummaryCards stats={stats} />

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <TaxChart data={chartData} />
        </div>
        <OptimizationBench data={comparison} />
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <PaymentCalendar payments={result?.paymentSchedule || []} />

        <Card className="shadow-xl border-none rounded-[2rem] overflow-hidden bg-white">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" /> Структура фискальной нагрузки
            </CardTitle>
            <CardDescription>Распределение обязательств за весь расчетный период</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={pieData}
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={8}
                    dataKey="value"
                    animationDuration={1000}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                  />
                  <Legend verticalAlign="bottom" align="center" iconType="circle" wrapperStyle={{paddingTop: '20px', fontSize: '12px', fontWeight: 'bold'}} />
                </RePieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center space-y-4">
                <div className="bg-slate-50 p-6 rounded-full inline-block">
                  <Info className="h-8 w-8 text-slate-300" />
                </div>
                <p className="text-slate-400 text-sm font-medium italic">Добавьте финансовые данные для визуализации структуры</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
