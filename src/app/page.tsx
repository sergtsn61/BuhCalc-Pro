
"use client";

import React, { useMemo } from 'react';
import { useStore } from '@/lib/store';
import { calculateTaxes } from '@/lib/tax-logic';
import { calculateIPTaxes } from '@/lib/ip-tax-logic';
import { calculateOOOUSN } from '@/utils/tax/oooTax';
import { calculateOOONDS } from '@/utils/tax/osnoTax';
import { cn } from '@/lib/utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { 
  Wallet, 
  TrendingUp, 
  ShieldCheck, 
  CalendarDays,
  ArrowUpRight,
  ChevronRight,
  Zap,
  CheckCircle2,
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function Dashboard() {
  const { profile, tracking, isLoaded } = useStore();

  // 1. Расчет основных показателей на основе текущего профиля
  const stats = useMemo(() => {
    if (!isLoaded || tracking.length === 0) return null;
    
    const totalRevenue = tracking.reduce((sum, q) => sum + q.revenue, 0);
    const totalExpenses = tracking.reduce((sum, q) => sum + q.expenses, 0);
    
    // В зависимости от типа организации используем нужный калькулятор для годового итога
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
      totalTax = res.finalTaxToPay;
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
        employees: [] // Здесь упрощенно, т.к. ФОТ берем из tracking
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
      totalLoad: totalTax + contributions + ndfl,
      profit: totalRevenue - totalExpenses - (totalTax + contributions + ndfl)
    };
  }, [profile, tracking, isLoaded]);

  // 2. Сравнение систем налогообложения (Benchmark)
  const comparison = useMemo(() => {
    if (!isLoaded || tracking.length === 0) return [];
    
    const totalData = {
      revenue: tracking.reduce((sum, q) => sum + q.revenue, 0),
      expenses: tracking.reduce((sum, q) => sum + q.expenses, 0)
    };

    if (totalData.revenue === 0) return [];

    const regimes = [
      { id: 'ip-usn6', label: 'ИП УСН 6%', type: 'IP', system: 'usn-6' },
      { id: 'ooo-usn6', label: 'ООО УСН 6%', type: 'OOO_USN', system: 'usn-6' },
      { id: 'ooo-osno', label: 'ООО ОСНО', type: 'OOO_NDS', system: 'osno' }
    ];

    const results = regimes.map(r => {
      let tax = 0;
      if (r.id === 'ip-usn6') {
        const res = calculateIPTaxes({ 
          taxSystem: 'usn-6', 
          year: 2025, 
          quarters: [{ quarter: 1, income: totalData.revenue, expenses: 0, paidContributions: 0, paidTaxAdvance: 0 }],
          hasEmployees: false 
        });
        tax = res.totalFiscalLoad;
      } else if (r.id === 'ooo-usn6') {
        const res = calculateOOOUSN({
          taxSystem: 'usn-6',
          year: 2025,
          quarters: [{ quarter: 1, income: totalData.revenue, expenses: totalData.expenses, salaryFund: 0, paidContributions: 0, paidTaxAdvance: 0 }],
          isSmallBusiness: true,
          employees: []
        });
        tax = res.totalPayments;
      } else {
        const res = calculateOOONDS({
          year: 2025,
          quarters: [{ quarter: 1, revenueWithNDS: totalData.revenue, expensesWithNDS: totalData.expenses, otherExpensesNoNDS: 0, salaryExpenses: 0, contributionExpenses: 0, quarter: 1, revenueWithoutNDS: 0, ndsFromSales: 0, expensesWithoutNDS: 0, ndsFromPurchases: 0 }],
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
        rate: (tax / totalData.revenue) * 100
      };
    }).sort((a, b) => a.total - b.total);

    return results;
  }, [tracking, isLoaded]);

  // Данные для графиков
  const chartData = tracking.map(q => ({
    name: q.period,
    Налог: Math.round(q.revenue * 0.06), // Упрощенно для графика
    Взносы: Math.round(q.salaryFund * 0.15),
    НДФЛ: Math.round(q.salaryFund * 0.13)
  }));

  const pieData = [
    { name: 'Налог УСН', value: stats?.tax || 0 },
    { name: 'Взносы', value: stats?.contributions || 0 },
    { name: 'НДФЛ', value: stats?.ndfl || 0 },
  ].filter(d => d.value > 0);

  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444'];

  if (!isLoaded) return <div className="flex h-screen items-center justify-center font-bold text-primary animate-pulse">Загрузка BuhCalc Pro...</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-20">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-slate-900 rounded-[2.5rem] p-8 md:p-12 text-white shadow-2xl shadow-slate-200">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/20 to-transparent pointer-events-none" />
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2">Сводка — {profile.year} год</h1>
              <p className="text-slate-400 font-medium">Обзор финансового состояния вашей организации: <span className="text-white font-bold">{profile.name}</span></p>
            </div>
            <div className="flex gap-3">
              <Link href="/settings">
                <Button variant="outline" className="bg-white/5 border-white/10 hover:bg-white/10 text-white rounded-xl">
                  <CalendarDays className="h-4 w-4 mr-2" /> {profile.year} Q4
                </Button>
              </Link>
              <Link href="/assistant">
                <Button className="bg-accent hover:bg-accent/90 text-white rounded-xl shadow-lg shadow-accent/20">
                  <Zap className="h-4 w-4 mr-2" /> Спросить AI
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8 mt-12">
            {[
              { label: 'Доход за год', value: stats?.revenue, icon: Wallet, trend: '+15%', color: 'text-blue-400' },
              { label: 'Налоги (УСН/Прибыль)', value: stats?.tax, icon: ShieldCheck, trend: '3.0%', color: 'text-amber-400' },
              { label: 'Взносы и НДФЛ', value: (stats?.contributions || 0) + (stats?.ndfl || 0), icon: TrendingUp, trend: '15.3%', color: 'text-emerald-400' },
              { label: 'Всего к уплате', value: stats?.totalLoad, icon: ShieldCheck, trend: '18.3%', color: 'text-white' }
            ].map((item, i) => (
              <div key={i} className="space-y-1">
                <div className="flex items-center gap-2 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                  <item.icon className={cn("h-3 w-3", item.color)} /> {item.label}
                </div>
                <div className="text-xl md:text-3xl font-black">{(item.value || 0).toLocaleString()} ₽</div>
                <div className={cn("text-[10px] font-bold", i === 0 ? "text-emerald-400" : "text-slate-500")}>
                  {i === 0 ? <ArrowUpRight className="h-3 w-3 inline mr-1" /> : null}
                  {item.trend} {i === 0 ? 'к прошлому году' : 'эфф. ставка'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* График нагрузки */}
        <Card className="lg:col-span-2 shadow-xl border-none rounded-[2rem] overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b pb-6">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-lg">Налоговая нагрузка по кварталам</CardTitle>
                <CardDescription>Динамика платежей в бюджет нарастающим итогом</CardDescription>
              </div>
              <Badge variant="outline" className="bg-white rounded-lg">2025 Прогноз</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-6 h-[350px]">
            {tracking.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 'bold'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                  <Tooltip 
                    cursor={{fill: 'rgba(0,0,0,0.02)'}}
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                  />
                  <Legend iconType="circle" wrapperStyle={{paddingTop: '20px', fontWeight: 'bold', fontSize: '12px'}} />
                  <Bar dataKey="Налог" stackId="a" fill="#2563eb" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Взносы" stackId="a" fill="#10b981" />
                  <Bar dataKey="НДФЛ" stackId="a" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-4">
                <HelpCircle className="h-12 w-12 opacity-20" />
                <p className="font-bold">Нет данных для построения графиков</p>
                <Link href="/ip"><Button size="sm" variant="outline" className="rounded-xl">Внести данные</Button></Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Сравнение систем */}
        <Card className="shadow-xl border-none rounded-[2rem] bg-white">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-500" /> Оптимизация налогов
            </CardTitle>
            <CardDescription>Сравнение текущего дохода на разных режимах</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              {comparison.length > 0 ? (
                comparison.map((item, i) => (
                  <div key={i} className={cn(
                    "p-4 rounded-2xl border transition-all",
                    i === 0 ? "bg-emerald-50 border-emerald-100 scale-105 shadow-md shadow-emerald-100/50" : "bg-slate-50 border-slate-100"
                  )}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-black uppercase text-slate-400 tracking-tighter">
                        {i === 0 ? '🥇 Самый выгодный' : i === 1 ? '🥈 Вариант 2' : '🥉 Вариант 3'}
                      </span>
                      {i === 0 && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                    </div>
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="font-black text-slate-900">{item.label}</p>
                        <p className="text-[10px] font-bold text-slate-500">Эфф. ставка: {item.rate.toFixed(1)}%</p>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-slate-900">{item.total.toLocaleString()} ₽</p>
                        <p className="text-[10px] font-bold text-slate-400">в год</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-10 text-center text-slate-400 italic text-sm">Введите данные о доходах для анализа</div>
              )}
            </div>

            {comparison.length > 1 && (
              <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-primary shrink-0" />
                <p className="text-xs font-medium text-primary-900 leading-relaxed">
                  Ваша потенциальная экономия при переходе на <strong>{comparison[0].label}</strong> составит 
                  до <strong>{(comparison[comparison.length-1].total - comparison[0].total).toLocaleString()} ₽</strong> в год.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Ближайшие платежи */}
        <Card className="shadow-xl border-none rounded-[2rem]">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" /> Ближайшие платежи
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-50">
              {[
                { date: '28.04.2025', desc: 'Аванс УСН за 1 квартал', amount: 17625, status: 'paid' },
                { date: '01.07.2025', desc: '1% взнос ИП (доп. часть)', amount: 23000, status: 'upcoming' },
                { date: '28.07.2025', desc: 'Аванс УСН за 2 квартал', amount: 23625, status: 'upcoming' },
                { date: '28.10.2025', desc: 'Аванс УСН за 3 квартал', amount: 29625, status: 'upcoming' },
              ].map((p, i) => (
                <div key={i} className="flex items-center justify-between p-5 hover:bg-slate-50/50 transition-colors group cursor-default">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "h-2 w-2 rounded-full",
                      p.status === 'paid' ? "bg-emerald-500" : i === 1 ? "bg-amber-500" : "bg-slate-300"
                    )} />
                    <div>
                      <p className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">{p.desc}</p>
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{p.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-black text-slate-900">{p.amount.toLocaleString()} ₽</span>
                    {p.status === 'paid' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-slate-200 group-hover:translate-x-1 transition-transform" />
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-6 bg-slate-50/50 border-t rounded-b-[2rem]">
               <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Итого предстоит уплатить</span>
                  <span className="text-xl font-black text-slate-900">76 250 ₽</span>
               </div>
            </div>
          </CardContent>
        </Card>

        {/* Распределение расходов */}
        <Card className="shadow-xl border-none rounded-[2rem]">
          <CardHeader>
            <CardTitle className="text-lg">Структура фискальной нагрузки</CardTitle>
            <CardDescription>Распределение налогов, взносов и НДФЛ за год</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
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
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-slate-400 text-sm font-medium italic">Добавьте данные о налогах для визуализации структуры</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
