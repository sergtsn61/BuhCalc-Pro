"use client";

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useSettingsStore } from '@/store/settingsStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { NumberInput } from '@/components/ui/number-input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OrganizationForm } from '@/components/settings/OrganizationForm';
import { 
  Settings, 
  Building2, 
  Percent, 
  Monitor, 
  RotateCcw,
  Info,
  AlertCircle,
  FileText,
  Coins
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

export default function SettingsPage() {
  const { settings, updateSettings, updateTaxRates, resetToDefaults, profile } = useSettingsStore();
  const { toast } = useToast();

  const handleReset = () => {
    if (confirm('Вы уверены, что хотите сбросить все настройки к значениям по умолчанию?')) {
      resetToDefaults();
      toast({
        variant: "destructive",
        title: "Настройки сброшены",
        description: "Установлены стандартные значения для 2024-2025 года.",
      });
    }
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-xl">
             <Settings className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Настройки</h1>
        </div>

        <Tabs defaultValue="organization" className="w-full">
          <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 mb-6 shadow-inner">
            <TabsTrigger value="organization" className="rounded-xl px-8 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
              Организация
            </TabsTrigger>
            <TabsTrigger value="rates" className="rounded-xl px-8 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
              Ставки налогов
            </TabsTrigger>
            <TabsTrigger value="ui" className="rounded-xl px-8 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
              Интерфейс
            </TabsTrigger>
          </TabsList>

          <TabsContent value="organization">
            <Card className="shadow-xl border-none">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" /> Профиль организации
                </CardTitle>
                <CardDescription>Основные параметры вашего бизнеса. Сохраняются автоматически.</CardDescription>
              </CardHeader>
              <CardContent>
                <OrganizationForm />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rates">
            <Card className="shadow-xl border-none">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Percent className="h-5 w-5 text-primary" /> Ставки налогов
                </CardTitle>
                <CardDescription>Значения налоговых параметров на {profile.year} год</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-4 bg-primary/5 border border-primary/10 rounded-2xl text-primary-800">
                    <FileText className="h-5 w-5 shrink-0" />
                    <span className="text-sm font-medium">📋 Ставки загружены для {profile.year} года</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-100 rounded-2xl text-amber-800">
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    <span className="text-sm font-medium">⚠️ Вы можете изменить ставки вручную для вашего региона</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-8 bg-primary rounded-full" />
                    <h3 className="font-bold text-slate-800 uppercase tracking-wider text-xs">УСН</h3>
                  </div>
                  <div className="grid md:grid-cols-3 gap-6">
                    <NumberInput 
                      label="Ставка доходы" 
                      value={settings.taxRates.usnIncomeRate} 
                      onChange={(val) => updateTaxRates({ usnIncomeRate: val })}
                      suffix="%"
                      step={0.5}
                    />
                    <NumberInput 
                      label="Ставка доходы-расходы" 
                      value={settings.taxRates.usnIncomeExpenseRate} 
                      onChange={(val) => updateTaxRates({ usnIncomeExpenseRate: val })}
                      suffix="%"
                      step={0.5}
                    />
                    <NumberInput 
                      label="Минимальный налог" 
                      value={settings.taxRates.usnMinTaxRate} 
                      onChange={(val) => updateTaxRates({ usnMinTaxRate: val })}
                      suffix="%"
                      step={0.5}
                    />
                  </div>
                </div>

                <Separator className="bg-slate-100" />

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-8 bg-primary rounded-full" />
                    <h3 className="font-bold text-slate-800 uppercase tracking-wider text-xs">НДС</h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <NumberInput 
                      label="Основная ставка" 
                      value={settings.taxRates.ndsRate} 
                      onChange={(val) => updateTaxRates({ ndsRate: val })}
                      suffix="%"
                    />
                    <NumberInput 
                      label="Льготная ставка" 
                      value={settings.taxRates.ndsReducedRate} 
                      onChange={(val) => updateTaxRates({ ndsReducedRate: val })}
                      suffix="%"
                    />
                  </div>
                </div>

                <Separator className="bg-slate-100" />

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-8 bg-primary rounded-full" />
                    <h3 className="font-bold text-slate-800 uppercase tracking-wider text-xs">Налог на прибыль</h3>
                  </div>
                  <div className="grid md:grid-cols-3 gap-6">
                    <NumberInput 
                      label="Общая ставка" 
                      value={settings.taxRates.profitTaxRate} 
                      onChange={(val) => updateTaxRates({ profitTaxRate: val })}
                      suffix="%"
                    />
                    <NumberInput 
                      label="Федеральный" 
                      value={settings.taxRates.profitTaxFederal} 
                      onChange={(val) => updateTaxRates({ profitTaxFederal: val })}
                      suffix="%"
                    />
                    <NumberInput 
                      label="Региональный" 
                      value={settings.taxRates.profitTaxRegional} 
                      onChange={(val) => updateTaxRates({ profitTaxRegional: val })}
                      suffix="%"
                    />
                  </div>
                </div>

                <Separator className="bg-slate-100" />

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-8 bg-primary rounded-full" />
                    <h3 className="font-bold text-slate-800 uppercase tracking-wider text-xs">Страховые взносы</h3>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <NumberInput 
                      label="Единый тариф" 
                      value={settings.taxRates.unifiedRate} 
                      onChange={(val) => updateTaxRates({ unifiedRate: val })}
                      suffix="%"
                    />
                    <NumberInput 
                      label="Сверх лимита" 
                      value={settings.taxRates.unifiedReducedRate} 
                      onChange={(val) => updateTaxRates({ unifiedReducedRate: val })}
                      suffix="%"
                      step={0.1}
                    />
                    <NumberInput 
                      label="Предельная база" 
                      value={settings.taxRates.unifiedLimit} 
                      onChange={(val) => updateTaxRates({ unifiedLimit: val })}
                      suffix="₽"
                      step={50000}
                    />
                    <NumberInput 
                      label="Травматизм" 
                      value={settings.taxRates.accidentRate} 
                      onChange={(val) => updateTaxRates({ accidentRate: val })}
                      suffix="%"
                      step={0.1}
                    />
                  </div>
                </div>

                <Separator className="bg-slate-100" />

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="h-1 w-8 bg-primary rounded-full" />
                    <h3 className="font-bold text-slate-800 uppercase tracking-wider text-xs">ИП (Фиксированные)</h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <NumberInput 
                      label="Фиксированные взносы" 
                      value={settings.taxRates.ipFixedContribution} 
                      onChange={(val) => updateTaxRates({ ipFixedContribution: val })}
                      suffix="₽"
                      step={500}
                    />
                    <div className="flex items-center gap-3 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                      <Coins className="h-5 w-5 text-accent" />
                      <div>
                        <p className="text-sm font-bold">Доп. 1% с превышения 300 000 ₽</p>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">Расчет выполняется автоматически</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ui">
            <Card className="shadow-xl border-none">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Monitor className="h-5 w-5 text-primary" /> Настройки интерфейса
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                  <div className="space-y-0.5">
                    <Label className="text-base font-bold">Тема оформления</Label>
                  </div>
                  <Select 
                    value={settings.theme} 
                    onValueChange={(val: any) => updateSettings({ theme: val })}
                  >
                    <SelectTrigger className="w-40 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Светлая</SelectItem>
                      <SelectItem value="dark">Темная</SelectItem>
                      <SelectItem value="system">Системная</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                  <div className="space-y-0.5">
                    <Label className="text-base font-bold">Формат чисел</Label>
                    <p className="text-xs text-muted-foreground">Разделитель тысяч</p>
                  </div>
                  <Select 
                    value={settings.numberFormat} 
                    onValueChange={(val: any) => updateSettings({ numberFormat: val })}
                  >
                    <SelectTrigger className="w-40 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="spaces">Пробелы (1 234)</SelectItem>
                      <SelectItem value="commas">Запятые (1,234)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex items-center justify-between pt-6 border-t">
          <Button 
            variant="outline" 
            className="rounded-xl h-12 px-6 gap-2 border-slate-200 text-slate-500 hover:text-destructive hover:border-destructive/30"
            onClick={handleReset}
          >
            <RotateCcw className="h-4 w-4" /> Сбросить настройки к дефолтным
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}
