
"use client";

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { 
  Settings, 
  Trash2, 
  RotateCcw, 
  Languages, 
  Eye, 
  Database,
  CloudDownload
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

  if (!isLoaded) return null;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Настройки системы</h1>
          <p className="text-muted-foreground">Персонализируйте BuhCalc Pro под ваши предпочтения.</p>
        </div>

        <div className="grid gap-6">
          <Card className="shadow-xl border-none">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Eye className="h-5 w-5 text-primary" />
                </div>
                <CardTitle>Интерфейс и отображение</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl">
                <div className="space-y-0.5">
                  <Label>Тема оформления</Label>
                  <p className="text-xs text-muted-foreground">Выберите визуальный стиль приложения</p>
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
                  <Label>Показывать формулы</Label>
                  <p className="text-xs text-muted-foreground">Отображать подробные формулы расчета налогов</p>
                </div>
                <Switch 
                  checked={settings.showFormulas} 
                  onCheckedChange={(val) => updateSettings({...settings, showFormulas: val})} 
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl">
                <div className="space-y-0.5">
                  <Label>Показывать КБК</Label>
                  <p className="text-xs text-muted-foreground">Отображать коды бюджетной классификации в отчетах</p>
                </div>
                <Switch 
                  checked={settings.showKBK} 
                  onCheckedChange={(val) => updateSettings({...settings, showKBK: val})} 
                />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-xl border-none">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-accent/10 rounded-lg">
                  <Database className="h-5 w-5 text-accent" />
                </div>
                <CardTitle>Данные и экспорт</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl">
                <div className="space-y-0.5">
                  <Label>Режим округления</Label>
                  <p className="text-xs text-muted-foreground">Как округлять копейки в итоговых суммах</p>
                </div>
                <Select 
                  value={settings.roundingMode} 
                  onValueChange={(val: any) => updateSettings({...settings, roundingMode: val})}
                >
                  <SelectTrigger className="w-[180px] rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nearest">До ближайшего</SelectItem>
                    <SelectItem value="up">Всегда вверх</SelectItem>
                    <SelectItem value="down">Всегда вниз</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" className="h-20 flex-col gap-2 rounded-2xl border-dashed border-2 hover:bg-primary/5">
                  <CloudDownload className="h-6 w-6 text-primary" />
                  <span className="text-xs font-bold uppercase tracking-tight">Резервная копия</span>
                </Button>
                <Button variant="outline" onClick={handleReset} className="h-20 flex-col gap-2 rounded-2xl border-dashed border-2 hover:bg-destructive/5 hover:border-destructive/50 hover:text-destructive">
                  <Trash2 className="h-6 w-6" />
                  <span className="text-xs font-bold uppercase tracking-tight">Сброс данных</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="pt-4 flex justify-end">
            <p className="text-[10px] text-muted-foreground font-mono">BuhCalc Pro v1.0.4 Build 2024.11</p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
