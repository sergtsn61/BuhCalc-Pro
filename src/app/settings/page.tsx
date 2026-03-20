
"use client";

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Trash2, 
  Eye, 
  Database,
  CloudDownload,
  Percent,
  Calculator,
  Laptop
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const { settings, updateSettings, isLoaded } = useStore();
  const { toast } = useToast();

  const handleReset = () => {
    if (confirm('Вы уверены, что хотите сбросить все данные приложения?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const updateRate = (key: keyof typeof settings.taxRates, value: string) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      updateSettings({
        ...settings,
        taxRates: {
          ...settings.taxRates,
          [key]: numValue
        }
      });
    }
  };

  if (!isLoaded) return null;

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Настройки системы</h1>
          <p className="text-muted-foreground">Персонализируйте расчеты и интерфейс BuhCalc Pro.</p>
        </div>

        <Tabs defaultValue="general" className="w-full">
          <TabsList className="bg-muted p-1 rounded-2xl h-14 mb-8">
            <TabsTrigger value="general" className="rounded-xl px-8 h-full font-bold data-[state=active]:bg-primary data-[state=active]:text-white">Общие</TabsTrigger>
            <TabsTrigger value="rates" className="rounded-xl px-8 h-full font-bold data-[state=active]:bg-primary data-[state=active]:text-white">Налоговые ставки</TabsTrigger>
            <TabsTrigger value="data" className="rounded-xl px-8 h-full font-bold data-[state=active]:bg-primary data-[state=active]:text-white">Данные</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6">
            <Card className="shadow-xl border-none">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Eye className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle>Интерфейс</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl">
                  <div className="space-y-0.5">
                    <Label>Тема оформления</Label>
                    <p className="text-xs text-muted-foreground">Выберите визуальный стиль</p>
                  </div>
                  <Select 
                    value={settings.theme} 
                    onValueChange={(val: any) => updateSettings({...settings, theme: val})}
                  >
                    <SelectTrigger className="w-[180px] rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Светлая</SelectItem>
                      <SelectItem value="dark">Темная</SelectItem>
                      <SelectItem value="system">Системная</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl">
                  <div className="space-y-0.5">
                    <Label>Формат чисел</Label>
                    <p className="text-xs text-muted-foreground">Разделитель разрядов</p>
                  </div>
                  <Select 
                    value={settings.numberFormat} 
                    onValueChange={(val: any) => updateSettings({...settings, numberFormat: val})}
                  >
                    <SelectTrigger className="w-[180px] rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="spaces">Пробелы (1 000 000)</SelectItem>
                      <SelectItem value="commas">Запятые (1,000,000)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl">
                  <div className="space-y-0.5">
                    <Label>Подсказки</Label>
                    <p className="text-xs text-muted-foreground">Показывать пояснения к полям</p>
                  </div>
                  <Switch 
                    checked={settings.showHints} 
                    onCheckedChange={(val) => updateSettings({...settings, showHints: val})} 
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rates" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="shadow-xl border-none">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Percent className="h-5 w-5 text-primary" />
                    <CardTitle>УСН и НДС</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>УСН Доходы (%)</Label>
                    <Input 
                      type="number" 
                      value={settings.taxRates.usnIncomeRate} 
                      onChange={(e) => updateRate('usnIncomeRate', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>УСН Доходы-Расходы (%)</Label>
                    <Input 
                      type="number" 
                      value={settings.taxRates.usnIncomeExpenseRate} 
                      onChange={(e) => updateRate('usnIncomeExpenseRate', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Ставка НДС (%)</Label>
                    <Input 
                      type="number" 
                      value={settings.taxRates.ndsRate} 
                      onChange={(e) => updateRate('ndsRate', e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-xl border-none">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Calculator className="h-5 w-5 text-accent" />
                    <CardTitle>Взносы и Базы</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Единый тариф (%)</Label>
                    <Input 
                      type="number" 
                      value={settings.taxRates.unifiedRate} 
                      onChange={(e) => updateRate('unifiedRate', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Фикс. взнос ИП (₽)</Label>
                    <Input 
                      type="number" 
                      value={settings.taxRates.ipFixedContribution} 
                      onChange={(e) => updateRate('ipFixedContribution', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Предельная база взносов (₽)</Label>
                    <Input 
                      type="number" 
                      value={settings.taxRates.unifiedLimit} 
                      onChange={(e) => updateRate('unifiedLimit', e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="data" className="space-y-6">
            <Card className="shadow-xl border-none">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Database className="h-5 w-5 text-primary" />
                  <CardTitle>Управление данными</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <Button variant="outline" className="h-24 flex-col gap-2 rounded-2xl border-dashed border-2 hover:bg-primary/5">
                    <CloudDownload className="h-6 w-6 text-primary" />
                    <span className="text-xs font-bold uppercase">Резервная копия</span>
                  </Button>
                  <Button variant="outline" onClick={handleReset} className="h-24 flex-col gap-2 rounded-2xl border-dashed border-2 hover:bg-destructive/5 hover:border-destructive/50 hover:text-destructive">
                    <Trash2 className="h-6 w-6" />
                    <span className="text-xs font-bold uppercase">Сброс приложения</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="pt-8 flex justify-between items-center text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
          <div className="flex items-center gap-2">
            <Laptop className="h-3 w-3" />
            BuhCalc Pro Engine v2.0
          </div>
          <span>Build 2024.Q4.01</span>
        </div>
      </div>
    </AppLayout>
  );
}
