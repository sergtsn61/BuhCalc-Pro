
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NumberInput } from '@/components/ui/number-input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Plus, 
  Trash2, 
  Save, 
  Settings, 
  AlertCircle,
  CheckCircle2,
  Info
} from 'lucide-react';

export default function UIShowcase() {
  const [numValue, setNumValue] = useState(1250000);
  const [isLoading, setIsLoading] = useState(false);

  const simulateLoading = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20">
      <div className="border-b pb-6">
        <h1 className="text-4xl font-black tracking-tight text-slate-900">Витрина UI Компонентов</h1>
        <p className="text-slate-500 mt-2 text-lg">Библиотека элементов BuhCalc Pro v0.1</p>
      </div>

      {/* Buttons */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-primary" /> Кнопки (Buttons)
        </h2>
        <Card variant="elevated">
          <CardContent className="p-8">
            <div className="flex flex-wrap gap-4 items-center">
              <Button onClick={simulateLoading} loading={isLoading}>
                Primary Button
              </Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="danger" className="gap-2">
                <Trash2 className="h-4 w-4" /> Удалить
              </Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="primary" size="sm">Small</Button>
              <Button variant="primary" size="lg">Large Action</Button>
              <Button variant="primary" size="icon">
                <Plus className="h-5 w-5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Inputs */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-emerald-500" /> Поля ввода (Inputs)
        </h2>
        <div className="grid md:grid-cols-2 gap-8">
          <Card className="shadow-xl border-none">
            <CardHeader>
              <CardTitle>Текстовые поля</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <Input label="Название организации" placeholder="ООО 'Ромашка'" />
              <Input label="ИНН" placeholder="7700000000" suffix="10 цифр" hint="Используется для налоговой отчетности" />
              <Input label="E-mail" placeholder="admin@example.com" error="Некорректный формат адреса" />
            </CardContent>
          </Card>

          <Card className="shadow-xl border-none">
            <CardHeader>
              <CardTitle>Числовые поля (Финансы)</CardTitle>
              <CardDescription>С автоматическим разделением разрядов</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <NumberInput 
                label="Выручка за квартал" 
                value={numValue} 
                onChange={setNumValue} 
                step={50000}
              />
              <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                <p className="text-xs text-primary font-bold uppercase mb-1">Чистое значение в стейте:</p>
                <code className="text-lg font-mono font-bold text-slate-700">{numValue}</code>
              </div>
              <NumberInput 
                label="Процентная ставка" 
                value={6} 
                onChange={() => {}} 
                suffix="%" 
                step={0.5}
              />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Cards and Status */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-orange-500" /> Карточки и статусы
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          <Card variant="default" className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">Активно</Badge>
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            </div>
            <h3 className="font-bold text-lg">Стандартная</h3>
            <p className="text-sm text-muted-foreground mt-2">Используется для обычных информационных блоков.</p>
          </Card>

          <Card variant="elevated" className="p-6 border-t-4 border-primary">
            <div className="flex items-center justify-between mb-4">
              <Badge variant="default" className="bg-primary">Премиум</Badge>
              <Info className="h-5 w-5 text-primary" />
            </div>
            <h3 className="font-bold text-lg">С тенью</h3>
            <p className="text-sm text-muted-foreground mt-2">Акцентная карточка для важных данных или кнопок действия.</p>
          </Card>

          <Card variant="bordered" className="p-6 flex flex-col items-center justify-center text-center gap-3">
             <div className="p-3 bg-slate-100 rounded-full">
                <Plus className="h-6 w-6 text-slate-400" />
             </div>
             <div>
                <h3 className="font-bold text-slate-500">Пустое состояние</h3>
                <p className="text-xs text-slate-400">Нажмите, чтобы добавить данные</p>
             </div>
          </Card>
        </div>
      </section>

      {/* Tabs and Controls */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-purple-500" /> Переключатели и табы
        </h2>
        <Card className="shadow-xl border-none">
          <CardContent className="p-8 space-y-8">
            <div className="space-y-4">
              <Label className="text-lg font-bold">Навигация по периодам</Label>
              <Tabs defaultValue="q1" className="w-full">
                <TabsList className="bg-slate-100 p-1 h-12 rounded-xl">
                  <TabsTrigger value="q1" className="rounded-lg px-8 font-bold">Q1</TabsTrigger>
                  <TabsTrigger value="q2" className="rounded-lg px-8 font-bold">Q2</TabsTrigger>
                  <TabsTrigger value="q3" className="rounded-lg px-8 font-bold">Q3</TabsTrigger>
                  <TabsTrigger value="q4" className="rounded-lg px-8 font-bold">Q4</TabsTrigger>
                </TabsList>
                <div className="mt-4 p-4 bg-slate-50 rounded-2xl border border-dashed">
                  <TabsContent value="q1">Контент для первого квартала</TabsContent>
                  <TabsContent value="q2">Контент для второго квартала</TabsContent>
                  <TabsContent value="q3">Контент для третьего квартала</TabsContent>
                  <TabsContent value="q4">Контент для четвертого квартала</TabsContent>
                </div>
              </Tabs>
            </div>

            <div className="grid md:grid-cols-2 gap-8 pt-6 border-t">
               <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border">
                  <div className="space-y-0.5">
                    <Label className="text-base font-bold">Автоматические расчеты</Label>
                    <p className="text-xs text-muted-foreground">Обновлять данные при каждом изменении</p>
                  </div>
                  <Switch defaultChecked />
               </div>
               <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border opacity-50">
                  <div className="space-y-0.5">
                    <Label className="text-base font-bold">Режим отладки</Label>
                    <p className="text-xs text-muted-foreground">Показывать скрытые поля и логи</p>
                  </div>
                  <Switch disabled />
               </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
