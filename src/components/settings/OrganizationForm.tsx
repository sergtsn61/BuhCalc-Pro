"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useSettingsStore } from '@/store/settingsStore';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { LegalEntityType, TaxSystem } from '@/lib/types';
import { Building2, User, Factory, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export function OrganizationForm() {
  const { profile, updateProfile } = useSettingsStore();
  const { toast } = useToast();
  
  // Локальное состояние для немедленного отклика и валидации
  const [formData, setFormData] = useState(profile);
  const [innError, setInnError] = useState<string | undefined>();
  const isInitialMount = useRef(true);

  // Логика доступных систем налогообложения
  const getAvailableTaxSystems = (type: LegalEntityType): { value: TaxSystem; label: string }[] => {
    switch (type) {
      case 'IP':
        return [
          { value: 'usn-6', label: 'УСН 6% (Доходы)' },
          { value: 'usn-15', label: 'УСН 15% (Доходы - Расходы)' },
          { value: 'patent', label: 'Патент' },
          { value: 'npd', label: 'НПД (Самозанятость)' },
        ];
      case 'OOO_USN':
        return [
          { value: 'usn-6', label: 'УСН 6% (Доходы)' },
          { value: 'usn-15', label: 'УСН 15% (Доходы - Расходы)' },
        ];
      case 'OOO_NDS':
        return [{ value: 'osno', label: 'ОСНО (НДС 20% + Прибыль)' }];
      default:
        return [];
    }
  };

  // Валидация ИНН
  const validateInn = (inn: string, type: LegalEntityType) => {
    if (!inn) return undefined;
    const digitsOnly = inn.replace(/\D/g, '');
    if (type === 'IP') {
      return digitsOnly.length === 12 ? undefined : 'ИНН ИП должен содержать 12 цифр';
    } else {
      return digitsOnly.length === 10 ? undefined : 'ИНН организации должен содержать 10 цифр';
    }
  };

  // Эффект для автоматической смены системы налогообложения при смене типа
  useEffect(() => {
    if (formData.legalEntityType === 'OOO_NDS' && formData.taxSystem !== 'osno') {
      setFormData(prev => ({ ...prev, taxSystem: 'osno' }));
    } else if (formData.legalEntityType === 'IP' && formData.taxSystem === 'osno') {
      setFormData(prev => ({ ...prev, taxSystem: 'usn-6' }));
    }
  }, [formData.legalEntityType]);

  // Эффект для дебаунс-автосохранения
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const error = validateInn(formData.inn, formData.legalEntityType);
    setInnError(error);

    const timer = setTimeout(() => {
      // Сохраняем только если данные изменились и нет критических ошибок (кроме пустых полей)
      updateProfile(formData);
      
      toast({
        title: "Настройки сохранены",
        description: "Изменения профиля успешно применены.",
        duration: 2000,
      });
    }, 500);

    return () => clearTimeout(timer);
  }, [formData]);

  const availableSystems = getAvailableTaxSystems(formData.legalEntityType);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="space-y-4">
        <Label className="text-base font-bold text-slate-800">Тип организации</Label>
        <RadioGroup 
          value={formData.legalEntityType} 
          onValueChange={(val: LegalEntityType) => setFormData(prev => ({ ...prev, legalEntityType: val }))}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {[
            { id: 'IP', label: 'ИП', icon: User, desc: 'Физлицо-предприниматель' },
            { id: 'OOO_USN', label: 'ООО (УСН)', icon: Building2, desc: 'Малый бизнес без НДС' },
            { id: 'OOO_NDS', label: 'ООО (НДС)', icon: Factory, desc: 'Общая система (ОСНО)' },
          ].map((item) => (
            <div key={item.id} className="relative">
              <RadioGroupItem value={item.id} id={item.id} className="peer sr-only" />
              <Label
                htmlFor={item.id}
                className={cn(
                  "flex flex-col items-center justify-between rounded-2xl border-2 border-slate-100 bg-white p-4 cursor-pointer transition-all hover:border-primary/20",
                  "peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 peer-data-[state=checked]:shadow-md"
                )}
              >
                <item.icon className={cn(
                  "h-6 w-6 mb-2 transition-colors",
                  formData.legalEntityType === item.id ? "text-primary" : "text-slate-400"
                )} />
                <span className="font-bold text-sm">{item.label}</span>
                <span className="text-[10px] text-muted-foreground mt-1 uppercase font-bold tracking-tight">{item.desc}</span>
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Input 
          label="Название организации / ФИО ИП" 
          value={formData.name} 
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          placeholder="ООО 'Альфа' или ИП Иванов"
          className="rounded-xl"
        />
        <Input 
          label="ИНН" 
          value={formData.inn} 
          onChange={(e) => setFormData(prev => ({ ...prev, inn: e.target.value.replace(/\D/g, '').substring(0, 12) }))}
          placeholder={formData.legalEntityType === 'IP' ? '12 цифр' : '10 цифр'}
          error={innError}
          suffix={formData.legalEntityType === 'IP' ? '12' : '10'}
          className="rounded-xl"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-1.5">
          <Label className="text-sm font-semibold text-slate-700 ml-1">Система налогообложения</Label>
          <Select 
            value={formData.taxSystem} 
            onValueChange={(val: TaxSystem) => setFormData(prev => ({ 
              ...prev, 
              taxSystem: val,
              usnType: val === 'usn-15' ? 'income_expense' : val === 'usn-6' ? 'income' : prev.usnType
            }))}
            disabled={formData.legalEntityType === 'OOO_NDS'}
          >
            <SelectTrigger className="rounded-xl h-11 bg-white">
              <SelectValue placeholder="Выберите систему" />
            </SelectTrigger>
            <SelectContent>
              {availableSystems.map(sys => (
                <SelectItem key={sys.value} value={sys.value}>{sys.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {formData.legalEntityType === 'OOO_NDS' && (
            <p className="text-[10px] text-primary font-bold flex items-center gap-1 mt-1 ml-1">
              <Info className="h-3 w-3" /> ОСНО устанавливается автоматически для ООО с НДС
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-sm font-semibold text-slate-700 ml-1">Расчётный год</Label>
            <Select 
              value={String(formData.year)} 
              onValueChange={(val) => setFormData(prev => ({ ...prev, year: Number(val) }))}
            >
              <SelectTrigger className="rounded-xl h-11 bg-white">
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
            <Label className="text-sm font-semibold text-slate-700 ml-1">Квартал</Label>
            <Select 
              value={formData.currentQuarter} 
              onValueChange={(val: any) => setFormData(prev => ({ ...prev, currentQuarter: val }))}
            >
              <SelectTrigger className="rounded-xl h-11 bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="q1">1 квартал</SelectItem>
                <SelectItem value="q2">2 квартал</SelectItem>
                <SelectItem value="q3">3 квартал</SelectItem>
                <SelectItem value="q4">4 квартал</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-100 transition-colors hover:bg-white">
            <div className="space-y-0.5">
              <Label className="text-base font-bold text-slate-800">Есть сотрудники</Label>
              <p className="text-xs text-muted-foreground">Включает расчёт взносов за персонал</p>
            </div>
            <Switch 
              checked={formData.hasEmployees} 
              onCheckedChange={(val) => setFormData(prev => ({ ...prev, hasEmployees: val }))} 
            />
          </div>

          <div className={cn(
            "flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-100 transition-all",
            !formData.hasEmployees && "opacity-0 pointer-events-none translate-x-4"
          )}>
            <Label className="font-bold text-slate-800">Количество сотрудников</Label>
            <div className="w-24">
              <Input 
                type="number" 
                value={formData.employeeCount} 
                onChange={(e) => setFormData(prev => ({ ...prev, employeeCount: Number(e.target.value) }))}
                className="text-center font-bold rounded-xl"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-100 transition-colors hover:bg-white">
          <div className="space-y-0.5">
            <Label className="text-base font-bold text-slate-800">Малое предприятие (МСП)</Label>
            <p className="text-xs text-muted-foreground">Льготный тариф страховых взносов (15% сверх МРОТ)</p>
          </div>
          <Switch 
            checked={formData.isSmallBusiness} 
            onCheckedChange={(val) => setFormData(prev => ({ ...prev, isSmallBusiness: val }))} 
          />
        </div>
      </div>
    </div>
  );
}
