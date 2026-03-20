
"use client";

import React, { useMemo } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useStore } from '@/lib/store';
import { calculateTaxes } from '@/lib/tax-logic';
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
  Cell
} from 'recharts';
import { 
  Wallet, 
  TrendingUp, 
  ShieldCheck, 
  AlertCircle,
  CalendarDays,
  ArrowUpRight
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

export default function Dashboard() {
  const { profile, tracking, isLoaded } = useStore();

  const stats = useMemo(() => {
    if (!isLoaded) return null;
    
    const latestQuarter = tracking.length > 0 ? tracking[tracking.length - 1] : {
      revenue: 0,
      expenses: 0,
      period: 'Q1' as const,
      year: 2024,
      ndsIncoming: 0,
      ndsOutgoing: 0,
      salaryFund: 0,
      employeeCount: 0,
      paidAdvances: 0,
      paidContributions: 0
    };

    const calc = calculateTaxes(profile, latestQuarter);
    
    return {
      revenue: latestQuarter.revenue,
      tax: calc.totalPayable,
      profit: latestQuarter.revenue - latestQuarter.expenses,
      calc
    };
  }, [profile, tracking, isLoaded]);

  const chartData = tracking.map(q => {
    const calc = calculateTaxes(profile, q);
    return {
      name: q.period,
      Выручка: q.revenue,
      Налоги: calc.totalPayable,
      Прибыль: q.revenue - q.expenses
    };
  });

  if (!isLoaded) return <div className="flex h-screen items-center justify-center">Загрузка BuhCalc Pro...</div>;

  const COLORS = ['#1F6AC0', '#30CAED', '#22C55E', '#EF4444'];

  return (
    <AppLayout>
      <div className="space-y-10">
        {/* Секция приветствия в стиле пользователя */}
        <div className="text-center py-12 bg-primary/5 rounded-3xl border border-primary/10 shadow-sm">
          <h1 className="text-5xl font-black text-primary-700 tracking-tight sm:text-6xl">
            БухКалк
          </h1>
          <p className="mt-3 text-muted-foreground font-medium text-lg">
            Бухгалтерский калькулятор v0.1
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="shadow-lg border-none bg-card hover:scale-[1.02] transition-transform duration-300">
            <div className="p-6">
              <div className="flex flex-row items-center justify-between pb-2">
                <h3 className="text-sm font-medium text-muted-foreground uppercase">Выручка за период</h3>
                <Wallet className="h-5 w-5 text-primary" />
              </div>
              <div className="text-2xl font-bold">{stats?.revenue.toLocaleString()} ₽</div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <ArrowUpRight className="h-3 w-3 text-green-500" /> +12% к прошлому кварталу
              </p>
            </div>
          </Card>
          
          <Card className="shadow-lg border-none bg-card hover:scale-[1.02] transition-transform duration-300">
            <div className="p-6">
              <div className="flex flex-row items-center justify-between pb-2">
                <h3 className="text-sm font-medium text-muted-foreground uppercase">Налоги и взносы</h3>
                <ShieldCheck className="h-5 w-5 text-accent" />
              </div>
              <div className="text-2xl font-bold">{stats?.tax.toLocaleString()} ₽</div>
              <Badge variant="secondary" className="mt-1 font-normal bg-accent/20 text-accent-foreground">
                {((stats?.tax || 0) / (stats?.revenue || 1) * 100).toFixed(1)}% эффективная ставка
              </Badge>
            </div>
          </Card>

          <Card className="shadow-lg border-none bg-card hover:scale-[1.02] transition-transform duration-300">
            <div className="p-6">
              <div className="flex flex-row items-center justify-between pb-2">
                <h3 className="text-sm font-medium text-muted-foreground uppercase">Чистая прибыль</h3>
                <TrendingUp className="h-5 w-5 text-green-500" />
              </div>
              <div className="text-2xl font-bold text-green-600">{stats?.profit.toLocaleString()} ₽</div>
              <p className="text-xs text-muted-foreground mt-1 italic">После учета всех расходов</p>
            </div>
          </Card>

          <Card className="shadow-lg border-none bg-card hover:scale-[1.02] transition-transform duration-300">
            <div className="p-6">
              <div className="flex flex-row items-center justify-between pb-2">
                <h3 className="text-sm font-medium text-muted-foreground uppercase">Ближайший платеж</h3>
                <CalendarDays className="h-5 w-5 text-orange-400" />
              </div>
              <div className="text-2xl font-bold">28 Октября</div>
              <p className="text-xs text-muted-foreground mt-1 text-orange-600 font-medium">Осталось 5 дней</p>
            </div>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border bg-card text-card-foreground shadow-xl border-none">
            <div className="flex flex-col space-y-1.5 p-6">
              <h3 className="text-lg font-bold">Динамика финансовых показателей</h3>
              <p className="text-sm text-muted-foreground">Сравнение выручки и прибыли по кварталам</p>
            </div>
            <div className="p-6 pt-0 h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#FFF', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} 
                  />
                  <Bar dataKey="Выручка" fill="#1F6AC0" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Прибыль" fill="#30CAED" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Налоги" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border bg-card text-card-foreground shadow-xl border-none">
            <div className="flex flex-col space-y-1.5 p-6">
              <h3 className="text-lg font-bold">Структура налогов</h3>
              <p className="text-sm text-muted-foreground">Распределение по типам платежей за последний квартал</p>
            </div>
            <div className="p-6 pt-0 h-[350px] flex items-center justify-center">
               <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Налог на прибыль/УСН', value: stats?.calc.mainTax || 10 },
                        { name: 'НДС', value: stats?.calc.nds || 0 },
                        { name: 'Взносы', value: stats?.calc.pensionContributions || 5 },
                        { name: 'Другие', value: 0 }
                      ].filter(d => d.value > 0)}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {COLORS.map((color, index) => (
                        <Cell key={`cell-${index}`} fill={color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
               </ResponsiveContainer>
               <div className="flex flex-col gap-2 ml-4">
                  <div className="flex items-center gap-2"><div className="w-3 h-3 bg-primary rounded-full"></div><span className="text-xs">Налог</span></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 bg-accent rounded-full"></div><span className="text-xs">НДС</span></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 bg-green-500 rounded-full"></div><span className="text-xs">Взносы</span></div>
               </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border bg-card text-card-foreground shadow-xl border-none">
          <div className="flex flex-row items-center justify-between p-6">
            <div>
              <h3 className="text-lg font-bold">Ближайшие события</h3>
              <p className="text-sm text-muted-foreground">Важные налоговые даты и напоминания</p>
            </div>
            <Badge variant="outline" className="border-accent text-accent">Календарь</Badge>
          </div>
          <div className="p-6 pt-0">
            <div className="space-y-4">
              {[
                { date: '25.10.2024', event: 'Сдача уведомления по УСН за 9 месяцев', priority: 'high' },
                { date: '28.10.2024', event: 'Уплата авансового платежа по УСН', priority: 'high' },
                { date: '15.11.2024', event: 'Уплата страховых взносов за сотрудников за Октябрь', priority: 'medium' }
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-muted/40 rounded-2xl border border-border/50">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-2 h-10 rounded-full",
                      item.priority === 'high' ? "bg-red-500" : "bg-blue-400"
                    )} />
                    <div>
                      <h4 className="font-semibold text-sm">{item.event}</h4>
                      <p className="text-xs text-muted-foreground">{item.date}</p>
                    </div>
                  </div>
                  <AlertCircle className={cn(
                    "h-5 w-5",
                    item.priority === 'high' ? "text-red-500" : "text-blue-400"
                  )} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
