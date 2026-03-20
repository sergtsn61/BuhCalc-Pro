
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
import { NumberInput } from '@/components/ui/number-input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { 
  Settings, 
  Building2, 
  Percent, 
  Monitor, 
  Save, 
  RotateCcw,
  Info
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const { profile, settings, updateProfile, updateSettings, resetToDefaults, isLoaded } = useStore();
  const { toast } = useToast();

  const handleSave = () => {
    toast({
      title: "Настройки сохранены",
      description: "Все изменения успешно применены и записаны в локальное хранилище.",
    });
  };

  const handleReset = () => {
    if (confirm('Вы уверены, что хотите сбросить все настройки к заводским значениям? Данные о выручке останутся.')) {
      resetToDefaults();
      toast({
        variant: "destructive",
        title: "Настройки сброшены",
        description: "Установлены стандартные значения для 2024 года.",
      });
    }
  };

  if (!isLoaded) return null;

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Settings className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Настройки</h1>
        </div>

        <Tabs defaultValue="organization" className="w-full">
          <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 mb-6">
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
                <CardDescription>Основные параметры вашего бизнеса для расчетов</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                {/* Тип организации */}
                <div className="space-y-3">
                  <Label className="text-base">Тип организации</Label>
                  <RadioGroup 
                    value={profile.legalEntityType} 
                    onValueChange={(val: any) => updateProfile({ legalEntityType: val })}
                    className="flex flex-wrap gap-6"
                  >
                    <div className="flex items-center space-x-2 bg-slate-50 p-3 rounded-xl border border-transparent hover:border-primary/20 transition-all cursor-pointer">
                      <RadioGroupItem value="IP" id="ip" />
                      <Label htmlFor="ip" className="cursor-pointer">Индивидуальный предприниматель (ИП)</Label>
                    </div>
                    <div className="flex items-center space-x-2 bg-slate-50 p-3 rounded-xl border border-transparent hover:border-primary/20 transition-all cursor-pointer">
                      <RadioGroupItem value="OOO_USN" id="ooo_usn" />
                      <Label htmlFor="ooo_usn" className="cursor-pointer">ООО на УСН</Label>
                    </div>
                    <div className="flex items-center space-x-2 bg-slate-50 p-3 rounded-xl border border-transparent hover:border-primary/20 transition-all cursor-pointer">
                      <RadioGroupItem value="OOO_NDS" id="ooo_nds" />
                      <Label htmlFor="ooo_nds" className="cursor-pointer">ООО с НДС (ОСНО)</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <Input 
                    label="Название (ФИО ИП)" 
                    value={profile.name} 
                    onChange={(e) => updateProfile({ name: e.target.value })}
                    placeholder="ООО 'Ромашка' или ИП Иванов И.И."
                  />
                  <Input 
                    label="ИНН" 
                    value={profile.inn} 
                    onChange={(e) => updateProfile({ inn: e.target.value })}
                    placeholder="7700000000"
                    suffix="10-12 цифр"
                  />
                  <div className="space-y-1.5">
                    <Label className="text-sm font-semibold text-slate-700 ml-1">Регион регистрации</Label>
                    <Select value={profile.region} onValueChange={(val) => updateProfile({ region: val })}>
                      <SelectTrigger className="rounded-xl h-11">
                        <SelectValue placeholder="Выберите регион" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="77">Москва (77)</SelectItem>
                        <SelectItem value="78">Санкт-Петербург (78)</SelectItem>
                        <SelectItem value="50">Московская область (50)</SelectItem>
                        <SelectItem value="99">Другой регион (стандартные ставки)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm font-semibold text-slate-700 ml-1">Система налогообложения</Label>
                    <Select 
                      value={profile.taxSystem} 
                      onValueChange={(val: any) => updateProfile({ taxSystem: val, usnType: val.includes('usn-15') ? 'income_expense' : 'income' })}
                    >
                      <SelectTrigger className="rounded-xl h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="usn-6">УСН 6% (Доходы)</SelectItem>
                        <SelectItem value="usn-15">УСН 15% (Доходы - Расходы)</SelectItem>
                        <SelectItem value="osno">ОСНО (НДС 20% + Прибыль)</SelectItem>
                        <SelectItem value="patent">Патент (для ИП)</SelectItem>
                        <SelectItem value="npd">НПД (Самозанятость)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 pt-4 border-t">
                  <div className="space-y-1.5">
                    <Label className="text-sm font-semibold text-slate-700 ml-1">Расчетный год</Label>
                    <Select value={profile.year.toString()} onValueChange={(val) => updateProfile({ year: Number(val) })}>
                      <SelectTrigger className="rounded-xl h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2023">2023</SelectItem>
                        <SelectItem value="2024">2024</SelectItem>
                        <SelectItem value="2025">2025</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-sm font-semibold text-slate-700 ml-1">Текущий квартал</Label>
                    <Select value={profile.currentQuarter} onValueChange={(val: any) => updateProfile({ currentQuarter: val })}>
                      <SelectTrigger className="rounded-xl h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="q1">1 квартал</SelectItem>
                        <SelectItem value="q2">2 квартал</SelectItem>
                        <SelectItem value="q3">3 квартал</SelectItem>
                        <SelectItem value="q4">4 квартал</SelectItem>
                        <SelectItem value="year">Год целиком</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 pt-4 border-t">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="space-y-0.5">
                      <Label className="text-base font-bold">Есть сотрудники</Label>
                      <p className="text-xs text-muted-foreground">Включает расчет страховых взносов за персонал</p>
                    </div>
                    <Switch 
                      checked={profile.hasEmployees} 
                      onCheckedChange={(val) => updateProfile({ hasEmployees: val })} 
                    />
                  </div>
                  {profile.hasEmployees && (
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <Label className="font-bold">Количество сотрудников</Label>
                      <Input 
                        type="number" 
                        value={profile.employeeCount} 
                        onChange={(e) => updateProfile({ employeeCount: Number(e.target.value) })}
                        className="w-24 text-center font-bold"
                      />
                    </div>
                  )}
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="space-y-0.5">
                      <Label className="text-base font-bold">Малое предприятие (МСП)</Label>
                      <p className="text-xs text-muted-foreground">Применяется льготный тариф взносов 15%</p>
                    </div>
                    <Switch 
                      checked={profile.isSmallBusiness} 
                      onCheckedChange={(val) => updateProfile({ isSmallBusiness: val })} 
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rates">
            <Card className="shadow-xl border-none">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Percent className="h-5 w-5 text-primary" /> Налоговые ставки
                </CardTitle>
                <CardDescription>Значения по умолчанию для вашего региона на {profile.year} год</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-3 gap-6">
                  <NumberInput 
                    label="УСН Доходы (%)" 
                    value={settings.taxRates.usnIncomeRate} 
                    onChange={(val) => updateSettings({ taxRates: { ...settings.taxRates, usnIncomeRate: val }})}
                    suffix="%"
                    step={0.5}
                  />
                  <NumberInput 
                    label="УСН Доходы-Расходы (%)" 
                    value={settings.taxRates.usnIncomeExpenseRate} 
                    onChange={(val) => updateSettings({ taxRates: { ...settings.taxRates, usnIncomeExpenseRate: val }})}
                    suffix="%"
                    step={0.5}
                  />
                  <NumberInput 
                    label="Ставка НДС (%)" 
                    value={settings.taxRates.ndsRate} 
                    onChange={(val) => updateSettings({ taxRates: { ...settings.taxRates, ndsRate: val }})}
                    suffix="%"
                  />
                </div>
                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex gap-3 text-amber-800 text-sm">
                  <Info className="h-5 w-5 shrink-0" />
                  <p>Внимание! В некоторых регионах действуют пониженные ставки УСН (например, в Чеченской республике или для IT-компаний). Сверьтесь с данными вашей ФНС.</p>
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

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-6 border-t">
          <Button 
            variant="outline" 
            className="rounded-xl h-12 px-6 gap-2 border-slate-200 text-slate-500 hover:text-destructive hover:border-destructive/30"
            onClick={handleReset}
          >
            <RotateCcw className="h-4 w-4" /> Сбросить по умолчанию
          </Button>
          
          <Button 
            className="rounded-xl h-12 px-10 gap-2 shadow-lg shadow-primary/20"
            onClick={handleSave}
          >
            <Save className="h-5 w-5" /> Сохранить изменения
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}
