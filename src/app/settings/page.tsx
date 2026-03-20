"use client";

import React, { useRef, useState, useEffect } from 'react';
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
  AlertCircle,
  FileText,
  Coins,
  Download,
  Upload,
  Database,
  ShieldCheck,
  Bot,
  Terminal,
  Cpu,
  Zap,
  Sliders
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { useSearchParams, useRouter } from 'next/navigation';

export default function SettingsPage() {
  const { settings, updateSettings, updateTaxRates, updateAiSettings, resetToDefaults, profile, tracking, importFullState } = useSettingsStore();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showImportConfirm, setShowImportConfirm] = useState(false);
  const [pendingImportData, setPendingImportData] = useState<any>(null);
  
  const defaultTab = searchParams.get('tab') || 'organization';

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

  const handleExportData = () => {
    const data = {
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      profile,
      tracking,
      settings
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BuhCalc_Backup_${profile.name || 'data'}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Данные экспортированы",
      description: "Файл резервной копии успешно создан.",
    });
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.profile && json.settings && Array.isArray(json.tracking)) {
          setPendingImportData(json);
          setShowImportConfirm(true);
        } else {
          toast({
            variant: "destructive",
            title: "Ошибка импорта",
            description: "Некорректная структура файла резервной копии.",
          });
        }
      } catch (err) {
        toast({
          variant: "destructive",
          title: "Ошибка чтения файла",
          description: "Файл не является валидным JSON.",
        });
      }
    };
    reader.readAsText(file);
    if (e.target) e.target.value = '';
  };

  const confirmImport = () => {
    if (pendingImportData) {
      importFullState({
        profile: pendingImportData.profile,
        tracking: pendingImportData.tracking,
        settings: pendingImportData.settings
      });
      toast({ title: "Данные восстановлены", description: "Профиль и настройки успешно загружены." });
    }
    setShowImportConfirm(false);
    setPendingImportData(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-primary/10 p-2 rounded-xl">
           <Settings className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Настройки</h1>
      </div>

      <Tabs defaultValue={defaultTab} className="w-full" onValueChange={(v) => router.push(`/settings?tab=${v}`)}>
        <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 mb-6 shadow-inner flex overflow-x-auto no-scrollbar">
          <TabsTrigger value="organization" className="rounded-xl px-6 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm flex-1">
            Организация
          </TabsTrigger>
          <TabsTrigger value="rates" className="rounded-xl px-6 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm flex-1">
            Ставки
          </TabsTrigger>
          <TabsTrigger value="ai" className="rounded-xl px-6 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm flex-1">
            AI & Ollama
          </TabsTrigger>
          <TabsTrigger value="ui" className="rounded-xl px-6 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm flex-1">
            UI
          </TabsTrigger>
          <TabsTrigger value="data" className="rounded-xl px-6 h-full font-bold data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm flex-1">
            Данные
          </TabsTrigger>
        </TabsList>

        <TabsContent value="organization">
          <Card className="shadow-xl border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" /> Профиль организации
              </CardTitle>
              <CardDescription>Основные параметры вашего бизнеса.</CardDescription>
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
              <CardDescription>Значения на {profile.year} год</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <NumberInput label="УСН Доходы" value={settings.taxRates.usnIncomeRate} onChange={(v) => updateTaxRates({ usnIncomeRate: v })} suffix="%" />
                <NumberInput label="УСН Дох-Расх" value={settings.taxRates.usnIncomeExpenseRate} onChange={(v) => updateTaxRates({ usnIncomeExpenseRate: v })} suffix="%" />
                <NumberInput label="НДС Стандарт" value={settings.taxRates.ndsRate} onChange={(v) => updateTaxRates({ ndsRate: v })} suffix="%" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai">
          <div className="space-y-6">
            <Card className="shadow-xl border-none overflow-hidden">
              <CardHeader className="bg-primary/5 border-b py-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-xl shadow-sm text-primary">
                    <Bot className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle>Конфигурация ИИ-ассистента</CardTitle>
                    <CardDescription>Выберите провайдера и настройте параметры модели</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8 space-y-8">
                {/* Провайдер */}
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <Label className="text-sm font-bold uppercase tracking-widest text-slate-400">Провайдер</Label>
                    <Select 
                      value={settings.ai.provider} 
                      onValueChange={(val: any) => updateAiSettings({ provider: val, model: val === 'google' ? 'googleai/gemini-2.5-flash' : 'llama3' })}
                    >
                      <SelectTrigger className="rounded-xl h-12 bg-white border-slate-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="google">Google AI (Gemini)</SelectItem>
                        <SelectItem value="ollama">Ollama (Локально)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-4">
                    <Label className="text-sm font-bold uppercase tracking-widest text-slate-400">Модель</Label>
                    {settings.ai.provider === 'google' ? (
                      <Select value={settings.ai.model} onValueChange={(val) => updateAiSettings({ model: val })}>
                        <SelectTrigger className="rounded-xl h-12 bg-white border-slate-200">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="googleai/gemini-2.5-flash">Gemini 2.5 Flash (Быстрая)</SelectItem>
                          <SelectItem value="googleai/gemini-1.5-pro">Gemini 1.5 Pro (Умная)</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input 
                        value={settings.ai.model} 
                        onChange={(e) => updateAiSettings({ model: e.target.value })}
                        placeholder="Напр: llama3, mistral, deepseek-coder"
                        className="h-12 rounded-xl"
                        hint="Имя модели в Ollama"
                      />
                    )}
                  </div>
                </div>

                {settings.ai.provider === 'ollama' && (
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                    <div className="flex items-center gap-2 text-primary font-bold">
                      <Terminal className="h-4 w-4" />
                      Параметры подключения Ollama
                    </div>
                    <Input 
                      label="Base URL" 
                      value={settings.ai.ollamaBaseUrl} 
                      onChange={(e) => updateAiSettings({ ollamaBaseUrl: e.target.value })}
                      placeholder="http://localhost:11434"
                      className="bg-white rounded-xl"
                    />
                    <p className="text-[10px] text-slate-400 font-medium italic">
                      Убедитесь, что сервер Ollama запущен и разрешены CORS запросы.
                    </p>
                  </div>
                )}

                <Separator />

                {/* Промпт и параметры */}
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-sm font-bold flex items-center gap-2">
                      <Zap className="h-4 w-4 text-amber-500" /> Системный промпт (Инструкция)
                    </Label>
                    <Textarea 
                      value={settings.ai.systemPrompt} 
                      onChange={(e) => updateAiSettings({ systemPrompt: e.target.value })}
                      placeholder="Инструкции для ИИ..."
                      className="min-h-[120px] rounded-2xl border-slate-200"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-10 pt-4">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <Label className="text-sm font-bold flex items-center gap-2">
                          <Cpu className="h-4 w-4 text-blue-500" /> Температура (Т): {settings.ai.temperature}
                        </Label>
                        <span className="text-[10px] font-mono font-bold text-slate-400">Creative vs Precise</span>
                      </div>
                      <Slider 
                        value={[settings.ai.temperature]} 
                        min={0} max={1} step={0.1} 
                        onValueChange={([v]) => updateAiSettings({ temperature: v })} 
                      />
                      <div className="flex justify-between text-[10px] text-slate-400 font-bold uppercase">
                        <span>Точно</span>
                        <span>Креативно</span>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <Label className="text-sm font-bold flex items-center gap-2">
                          <Sliders className="h-4 w-4 text-emerald-500" /> Top P: {settings.ai.topP}
                        </Label>
                        <span className="text-[10px] font-mono font-bold text-slate-400">Nucleus Sampling</span>
                      </div>
                      <Slider 
                        value={[settings.ai.topP]} 
                        min={0} max={1} step={0.05} 
                        onValueChange={([v]) => updateAiSettings({ topP: v })} 
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-10 pt-4">
                    <div className="space-y-4">
                      <Label className="text-sm font-bold">Размер контекста (tokens)</Label>
                      <Select 
                        value={String(settings.ai.numCtx)} 
                        onValueChange={(v) => updateAiSettings({ numCtx: Number(v) })}
                      >
                        <SelectTrigger className="rounded-xl h-11 bg-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="2048">2048 (Стандарт)</SelectItem>
                          <SelectItem value="4096">4096 (Средний)</SelectItem>
                          <SelectItem value="8192">8192 (Большой)</SelectItem>
                          <SelectItem value="16384">16384 (Макс)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ui">
          <Card className="shadow-xl border-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Monitor className="h-5 w-5 text-primary" /> Интерфейс
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <Label className="text-base font-bold">Тема оформления</Label>
                <Select value={settings.theme} onValueChange={(val: any) => updateSettings({ theme: val })}>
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
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data">
          <div className="grid gap-6">
            <Card className="shadow-xl border-none">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-primary" /> Данные
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
                    <h3 className="font-bold flex items-center gap-2"><Download className="h-4 w-4" /> Бэкап</h3>
                    <Button onClick={handleExportData} variant="outline" className="w-full rounded-xl">Экспортировать JSON</Button>
                  </div>
                  <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
                    <h3 className="font-bold flex items-center gap-2"><Upload className="h-4 w-4" /> Восстановление</h3>
                    <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={handleFileChange} />
                    <Button onClick={handleImportClick} variant="primary" className="w-full rounded-xl">Импортировать JSON</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex items-center justify-between pt-6 border-t">
        <Button 
          variant="outline" 
          className="rounded-xl h-12 px-6 gap-2 border-slate-200 text-slate-500 hover:text-destructive"
          onClick={handleReset}
        >
          <RotateCcw className="h-4 w-4" /> Сбросить всё
        </Button>
      </div>

      <AlertDialog open={showImportConfirm} onOpenChange={setShowImportConfirm}>
        <AlertDialogContent className="rounded-[2rem]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-destructive">Подтверждение импорта</AlertDialogTitle>
            <AlertDialogDescription>Это полностью перезапишет текущие данные.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={confirmImport} className="bg-destructive text-white rounded-xl">Заменить</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
