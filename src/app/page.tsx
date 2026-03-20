
"use client";

import React, { useMemo } from 'react';
import { useStore } from '@/lib/store';
import { calculateIPTaxes } from '@/lib/ip-tax-logic';
import { calculateOOOUSN } from '@/utils/tax/oooTax';
import { calculateOOONDS } from '@/utils/tax/osnoTax';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Zap, CalendarDays } from 'lucide-react';
import { 
  Cell,
  Pie,
  ResponsiveContainer,
  Tooltip,
  Legend,
  PieChart as RePieChart
} from 'recharts';

// New Components
import { SummaryCards } from '@/components/dashboard/SummaryCards';
import { TaxChart } from '@/components/dashboard/TaxChart';
import { PaymentCalendar } from '@/components/dashboard/PaymentCalendar';
import { OptimizationBench } from '@/components/dashboard/OptimizationBench';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function Dashboard() {
  const { profile, tracking, isLoaded } = useStore();

  // 1. Расчет основных показателей
  const stats = useMemo(() => {
    if (!isLoaded || tracking.length === 0) return null;
    
    const totalRevenue = tracking.reduce((sum, q) => sum + q.revenue, 0);
    const totalExpenses = tracking.reduce((sum, q) => sum + q.expenses, 0);
    
    let totalTax = 0;
    let contributions = 0;
    let ndfl = 0;

    if (profile.legalEntityType === 'IP') {
      const quarters = tracking.map((t, i) => ({
        quarter: (i + 1) as any,
        income: t.revenue,
        expenses: t.expenses,
        paidContributions: t.paidContributions,
        paidTaxAdvance: t.paidAdvances
      }));
      const res = calculateIPTaxes({ taxSystem: profile.taxSystem as any, year: profile.year, quarters, hasEmployees: profile.hasEmployees });
      totalTax = res.taxToPay;
      contributions = res.totalContributions;
    } else if (profile.legalEntityType === 'OOO_USN') {
      const quarters = tracking.map((t, i) => ({
        quarter: (i + 1) as any,
        income: t.revenue,
        expenses: t.expenses,
        salaryFund: t.salaryFund,
        paidContributions: t.paidContributions,
        paidTaxAdvance: t.paidAdvances
      }));
      const res = calculateOOOUSN({ 
        taxSystem: profile.taxSystem as any, 
        year: profile.year, 
        quarters, 
        isSmallBusiness: profile.isSmallBusiness, 
        employees: [] 
      });
      totalTax = res.usnTax;
      contributions = res.totalContributions;
      ndfl = res.totalNDFL;
    }

    return {
      revenue: totalRevenue,
      tax: totalTax,
      contributions,
      ndfl,
      totalLoad: totalTax + contributions + ndfl
    };
  }, [profile, tracking, isLoaded]);

  // 2. Сравнение систем (Benchmark)
  const comparison = useMemo(() => {
    if (!isLoaded || tracking.length === 0) return [];
    
    const totalRev = tracking.reduce((sum, q) => sum + q.revenue, 0);
    const totalExp = tracking.reduce((sum, q) => sum + q.expenses, 0);

    if (totalRev === 0) return [];

    const regimes = [
      { label: 'ИП УСН 6%', type: 'IP', system: 'usn-6' },
      { label: 'ООО УСН 6%', type: 'OOO_USN', system: 'usn-6' },
      { label: 'ООО ОСНО', type: 'OOO_NDS', system: 'osno' }
    ];

    return regimes.map(r => {
      let tax = 0;
      if (r.type === 'IP') {
        const res = calculateIPTaxes({ 
          taxSystem: 'usn-6' as any, 
          year: 2025, 
          quarters: [{ quarter: 1, income: totalRev, expenses: 0, paidContributions: 0, paidTaxAdvance: 0 }],
          hasEmployees: false 
        });
        tax = res.totalPayments;
      } else if (r.type === 'OOO_USN') {
        const res = calculateOOOUSN({
          taxSystem: 'usn-6' as any,
          year: 2025,
          quarters: [{ quarter: 1, income: totalRev, expenses: totalExp, salaryFund: 0, paidContributions: 0, paidTaxAdvance: 0 }],
          isSmallBusiness: true,
          employees: []
        });
        tax = res.totalPayments;
      } else {
        const res = calculateOOONDS({
          year: 2025,
          quarters: [{ quarter: 1, revenueWithNDS: totalRev, expensesWithNDS: totalExp, otherExpensesNoNDS: 0, salaryExpenses: 0, contributionExpenses: 0, quarter: 1, revenueWithoutNDS: 0, ndsFromSales: 0, expensesWithoutNDS: 0, ndsFromPurchases: 0 }],
          employees: [],
          isSmallBusiness: true,
          ndsRate: 20,
          hasReducedNDS: false
        });
        tax = res.totalTaxes;
      }

      return {
        label: r.label,
        total: Math.round(tax),
        rate: (tax / totalRev) * 100
      };
    }).sort((a, b) => a.total - b.total);
  }, [tracking, isLoaded]);

  // Данные для графиков
  const chartData = tracking.map(q => ({
    name: q.period,
    Налог: Math.round(q.revenue * 0.06),
    Взносы: Math.round(q.salaryFund * 0.15),
    НДФЛ: Math.round(q.salaryFund * 0.13)
  }));

  const pieData = [
    { name: 'Налог УСН', value: stats?.tax || 0 },
    { name: 'Взносы', value: stats?.contributions || 0 },
    { name: 'НДФЛ', value: stats?.ndfl || 0 },
  ].filter(d => d.value > 0);

  const COLORS = ['#2563eb', '#10b981', '#f59e0b'];

  if (!isLoaded) return <div className="flex h-screen items-center justify-center font-bold text-primary animate-pulse">Загрузка BuhCalc Pro...</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Header Section */}
      <div className="relative overflow-hidden bg-slate-900 rounded-[2.5rem] p-8 md:p-12 text-white shadow-2xl">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/20 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2">Обзор — {profile.year} год</h1>
            <p className="text-slate-400 font-medium">Финансовая сводка для <span className="text-white font-bold">{profile.name}</span></p>
          </div>
          <div className="flex gap-3">
            <Link href="/assistant">
              <Button className="bg-accent hover:bg-accent/90 text-white rounded-xl shadow-lg shadow-accent/20 h-12 px-6">
                <Zap className="h-4 w-4 mr-2" /> Анализ AI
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
        <PaymentCalendar payments={[
          { date: '28.04.2025', desc: 'Аванс УСН за 1 квартал', amount: 17625, status: 'paid' },
          { date: '01.07.2025', desc: '1% взнос ИП (доп. часть)', amount: 23000, status: 'urgent' },
          { date: '28.07.2025', desc: 'Аванс УСН за 2 квартал', amount: 23625, status: 'upcoming' },
          { date: '28.10.2025', desc: 'Аванс УСН за 3 квартал', amount: 29625, status: 'upcoming' },
        ]} />

        <Card className="shadow-xl border-none rounded-[2rem]">
          <CardHeader>
            <CardTitle className="text-lg">Структура фискальной нагрузки</CardTitle>
            <CardDescription>Распределение обязательств за год</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={pieData}
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={8}
                    dataKey="value"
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
              <div className="text-slate-400 text-sm font-medium italic">Добавьте данные о налогах для визуализации</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
