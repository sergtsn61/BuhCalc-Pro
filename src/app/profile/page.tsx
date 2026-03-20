
"use client";

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Save, UserCircle, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ProfilePage() {
  const { profile, updateProfile, isLoaded } = useStore();
  const { toast } = useToast();

  const handleSave = () => {
    updateProfile(profile);
    toast({
      title: "Профиль сохранен",
      description: "Все изменения успешно записаны в локальное хранилище.",
    });
  };

  if (!isLoaded) return null;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Профиль бизнеса</h1>
            <p className="text-muted-foreground">Настройте параметры вашей организации для точных расчетов.</p>
          </div>
          <Button onClick={handleSave} className="gap-2 rounded-xl h-11 px-6 shadow-lg shadow-primary/20">
            <Save className="h-4 w-4" /> Сохранить изменения
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-xl border-none">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <UserCircle className="h-5 w-5 text-primary" />
                </div>
                <CardTitle>Общая информация</CardTitle>
              </div>
              <CardDescription>Основные реквизиты вашего предприятия</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="inn">ИНН организации/ИП</Label>
                <Input 
                  id="inn" 
                  value={profile.inn} 
                  onChange={(e) => updateProfile({...profile, inn: e.target.value})}
                  placeholder="7700000000"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Название (краткое)</Label>
                <Input 
                  id="name" 
                  value={profile.name} 
                  onChange={(e) => updateProfile({...profile, name: e.target.value})}
                  placeholder="ООО Ромашка"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="region">Регион регистрации</Label>
                <Select value={profile.region} onValueChange={(val) => updateProfile({...profile, region: val})}>
                  <SelectTrigger id="region" className="rounded-xl">
                    <SelectValue placeholder="Выберите регион" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="77">Москва (77)</SelectItem>
                    <SelectItem value="78">Санкт-Петербург (78)</SelectItem>
                    <SelectItem value="50">Московская область (50)</SelectItem>
                    <SelectItem value="99">Другой регион</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-xl border-none">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-accent/10 rounded-lg">
                  <ShieldCheck className="h-5 w-5 text-accent" />
                </div>
                <CardTitle>Налоговый режим</CardTitle>
              </div>
              <CardDescription>Настройка системы налогообложения</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Организационно-правовая форма</Label>
                <Select 
                  value={profile.legalEntityType} 
                  onValueChange={(val: any) => updateProfile({...profile, legalEntityType: val})}
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="IP">Индивидуальный предприниматель (ИП)</SelectItem>
                    <SelectItem value="OOO_USN">ООО (УСН)</SelectItem>
                    <SelectItem value="OOO_NDS">ООО (ОСНО / НДС)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {(profile.legalEntityType === 'OOO_USN' || profile.legalEntityType === 'IP') && (
                <>
                  <div className="space-y-2">
                    <Label>Объект УСН</Label>
                    <Select 
                      value={profile.usnType} 
                      onValueChange={(val: any) => updateProfile({...profile, usnType: val})}
                    >
                      <SelectTrigger className="rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="income">Доходы (6%)</SelectItem>
                        <SelectItem value="income_expense">Доходы минус Расходы (15%)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rate">Ставка налога (региональная), %</Label>
                    <Input 
                      id="rate" 
                      type="number"
                      value={profile.usnRate} 
                      onChange={(e) => updateProfile({...profile, usnRate: Number(e.target.value)})}
                      className="rounded-xl"
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-xl border-none">
          <CardHeader>
            <CardTitle>Дополнительные параметры</CardTitle>
            <CardDescription>Настройки, влияющие на льготы и взносы</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl">
                <div className="space-y-0.5">
                  <Label>Наличие сотрудников</Label>
                  <p className="text-xs text-muted-foreground">Влияет на страховые взносы и вычеты</p>
                </div>
                <Switch 
                  checked={profile.hasEmployees} 
                  onCheckedChange={(val) => updateProfile({...profile, hasEmployees: val})} 
                />
              </div>

              {profile.hasEmployees && (
                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl">
                  <div className="space-y-0.5">
                    <Label>Количество сотрудников</Label>
                  </div>
                  <Input 
                    type="number" 
                    value={profile.employeeCount} 
                    onChange={(e) => updateProfile({...profile, employeeCount: Number(e.target.value)})}
                    className="w-24 rounded-xl"
                  />
                </div>
              )}

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl">
                <div className="space-y-0.5">
                  <Label>Малый бизнес (МСП)</Label>
                  <p className="text-xs text-muted-foreground">Льготные ставки страховых взносов (15%)</p>
                </div>
                <Switch 
                  checked={profile.isSmallBusiness} 
                  onCheckedChange={(val) => updateProfile({...profile, isSmallBusiness: val})} 
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl">
                <div className="space-y-0.5">
                  <Label>IT-компания</Label>
                  <p className="text-xs text-muted-foreground">Специальные налоговые преференции</p>
                </div>
                <Switch 
                  checked={profile.itCompany} 
                  onCheckedChange={(val) => updateProfile({...profile, itCompany: val})} 
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
