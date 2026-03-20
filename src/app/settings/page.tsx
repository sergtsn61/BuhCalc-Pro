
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
  Info,
  AlertCircle,
  FileText,
  Briefcase,
  Coins
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

export default function SettingsPage() {
  const { profile, settings, updateProfile, updateSettings, updateTaxRates, resetToDefaults, isLoaded } = useStore();
  const { toast } = useToast();

  const handleSave = () => {
    toast({
      title: "Настройки сохранены",
      description: "Все изменения успешно применены и записаны в локальное хранилище.",
    });
  };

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

  if (!isLoaded) return null;

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Settings className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Настройки</h1>
        </div>

        <Tabs defaultValue="rates" className="w-full">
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
                </div>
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

                {/* УСН */}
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

                {/* НДС */}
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

                {/* Налог на прибыль */}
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

                {/* Страховые взносы */}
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

                {/* ИП Фиксированные */}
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

                <div className="pt-6 border-t">
                  <Button 
                    variant="outline" 
                    className="gap-2 rounded-xl"
                    onClick={() => {
                      updateProfile({ year: 2025 });
                      toast({ title: "Ставки обновлены", description: "Установлены справочные значения на 2025 год." });
                    }}
                  >
                    <RotateCcw className="h-4 w-4" /> Сбросить на {profile.year === 2024 ? '2025' : '2024'}
                  </Button>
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
            <RotateCcw className="h-4 w-4" /> Сбросить всё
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
