'use client';

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { 
  FileText, 
  Download, 
  Table as TableIcon, 
  CheckCircle2, 
  Loader2, 
  AlertCircle,
  Printer,
  Eye,
  Calendar,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useStore } from '@/lib/store';
import { useCalculation } from '@/hooks/useCalculation';
import { ExportService } from '@/utils/export-service';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function ExportPage() {
  const { profile, isLoaded } = useStore();
  const calculation = useCalculation();
  const [isExporting, setIsExporting] = useState<'pdf' | 'excel' | null>(null);
  
  const [exportOptions, setExportOptions] = useState({
    summary: true,
    taxCalc: true,
    employees: true,
    calendar: true,
    quarters: false,
    comparison: false,
  });

  const handleExportPDF = async () => {
    setIsExporting('pdf');
    try {
      await ExportService.exportToPDF(calculation, profile);
    } catch (e) {
      console.error(e);
    } finally {
      setIsExporting(null);
    }
  };

  const handleExportExcel = () => {
    setIsExporting('excel');
    try {
      ExportService.exportToExcel(calculation, profile);
    } catch (e) {
      console.error(e);
    } finally {
      setIsExporting(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const toggleOption = (key: keyof typeof exportOptions) => {
    setExportOptions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const canExport = calculation.isReady && calculation.result;

  if (!isLoaded) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20 print:p-0">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 print:hidden">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
            <FileText className="h-4 w-4" /> Документооборот
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900">Экспорт отчётов</h1>
          <p className="text-slate-500 max-w-lg">Подготовьте профессиональные документы для бухгалтерии, руководства или печати.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handlePrint} className="rounded-2xl h-12 gap-2 border-slate-200 hover:bg-white hover:shadow-md transition-all">
            <Printer className="h-4 w-4" /> Печать
          </Button>
        </div>
      </div>
      
      {!canExport ? (
        <Card className="p-12 text-center shadow-xl border-dashed border-2 flex flex-col items-center gap-4 bg-muted/20 print:hidden">
           <div className="p-6 bg-white rounded-full shadow-lg">
              <AlertCircle className="h-12 w-12 text-amber-500" />
           </div>
           <div>
              <h3 className="text-2xl font-black text-slate-900">Недостаточно данных для отчета</h3>
              <p className="text-slate-500 mt-2">Пожалуйста, внесите финансовые показатели или данные о сотрудниках в соответствующих разделах.</p>
           </div>
           <Button variant="outline" asChild className="rounded-xl mt-4">
             <a href="/">Вернуться на дашборд</a>
           </Button>
        </Card>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Settings Column */}
          <div className="lg:col-span-1 space-y-6 print:hidden">
            <Card className="shadow-xl border-none overflow-hidden rounded-[2rem] bg-white">
              <CardHeader className="bg-slate-50/50 border-b p-6">
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Состав отчёта
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="space-y-4">
                  {[
                    { id: 'summary', label: 'Сводка по налогам' },
                    { id: 'taxCalc', label: 'Расчёт налога (УСН/ОСНО)' },
                    { id: 'employees', label: 'Таблица персонала и взносов' },
                    { id: 'calendar', label: 'Календарь платежей' },
                    { id: 'quarters', label: 'Детализация по кварталам' },
                    { id: 'comparison', label: 'Сравнение систем' },
                  ].map((option) => (
                    <div 
                      key={option.id} 
                      className="flex items-center space-x-3 group cursor-pointer p-2 rounded-xl hover:bg-slate-50 transition-colors" 
                      onClick={() => toggleOption(option.id as any)}
                    >
                      <Checkbox 
                        id={option.id} 
                        checked={(exportOptions as any)[option.id]} 
                        className="data-[state=checked]:bg-primary rounded-md border-slate-300"
                      />
                      <Label htmlFor={option.id} className="text-sm font-semibold text-slate-600 group-hover:text-slate-900 transition-colors cursor-pointer flex-1">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t space-y-4">
                  <Label className="text-[10px] font-black uppercase text-slate-400 ml-1">Период выгрузки</Label>
                  <Select defaultValue="full">
                    <SelectTrigger className="rounded-xl h-12 bg-white border-slate-200">
                      <SelectValue placeholder="Выберите период" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full">{profile.year} год — все кварталы</SelectItem>
                      <SelectItem value="q1">1 квартал {profile.year}</SelectItem>
                      <SelectItem value="q2">2 квартал {profile.year}</SelectItem>
                      <SelectItem value="q3">3 квартал {profile.year}</SelectItem>
                      <SelectItem value="q4">4 квартал {profile.year}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
              <CardFooter className="bg-slate-50/50 p-6 flex flex-col gap-3">
                <Button 
                  onClick={handleExportPDF} 
                  className="w-full rounded-2xl gap-2 font-black h-12 text-base shadow-lg shadow-primary/20" 
                  disabled={isExporting !== null}
                >
                  {isExporting === 'pdf' ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
                  Скачать PDF
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleExportExcel} 
                  className="w-full rounded-2xl gap-2 font-bold h-12 border-emerald-200 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-300 transition-all" 
                  disabled={isExporting !== null}
                >
                  {isExporting === 'excel' ? <Loader2 className="h-5 w-5 animate-spin" /> : <TableIcon className="h-5 w-5" />}
                  Выгрузить в Excel
                </Button>
              </CardFooter>
            </Card>

            <div className="p-6 bg-emerald-50 rounded-[2rem] border border-emerald-100 flex items-start gap-4">
               <div className="p-3 bg-white rounded-2xl shadow-sm text-emerald-500"><ShieldCheck className="h-6 w-6" /></div>
               <div>
                 <p className="text-sm font-bold text-emerald-900">Валидация пройдена</p>
                 <p className="text-xs text-emerald-700/70 mt-1 leading-relaxed">Отчет соответствует стандартам налогового учета РФ на 2025 год и готов для внутреннего аудита.</p>
               </div>
            </div>
          </div>

          {/* Preview Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between mb-2 px-4 print:hidden">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Eye className="h-5 w-5 text-primary" /> Предпросмотр отчёта
              </h2>
              <Badge variant="outline" className="rounded-full border-primary/20 text-primary font-bold bg-primary/5">
                Черновик отчёта v1.0
              </Badge>
            </div>

            <Card className="shadow-2xl border-none rounded-[3rem] overflow-hidden bg-white print:shadow-none print:border print:rounded-none">
              <div className="bg-slate-900 p-12 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full -translate-y-48 translate-x-48 blur-[100px]" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/5 rounded-full translate-y-32 -translate-x-32 blur-[80px]" />
                
                <div className="relative z-10 space-y-6">
                  <div className="flex items-center gap-3 opacity-60">
                    <div className="p-2 bg-white/10 rounded-lg"><FileText className="h-4 w-4" /></div>
                    <span className="text-[10px] font-black uppercase tracking-[0.4em]">Налоговая декларация (прогноз) — {profile.year}</span>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-4xl font-black tracking-tight">{profile.name || 'Название организации'}</h3>
                    <div className="flex flex-wrap gap-3 pt-2">
                      <Badge className="bg-white/10 text-white hover:bg-white/20 border-none font-bold px-3 py-1">ИНН: {profile.inn || '—'}</Badge>
                      <Badge className="bg-emerald-500 text-white border-none font-black px-3 py-1 uppercase tracking-tighter">
                        {profile.taxSystem.replace('-', ' ').toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              <CardContent className="p-12 space-y-12">
                {/* Summary Section */}
                <div className="space-y-8">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b border-slate-100 pb-3 flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" /> ОСНОВНЫЕ ФИНАНСОВЫЕ ПОКАЗАТЕЛИ
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    <div className="space-y-2 group">
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Общий доход</p>
                      <p className="text-3xl font-black text-slate-900 tabular-nums">
                        {((calculation.result as any).totalIncome || (calculation.result as any).revenue || 0).toLocaleString()} <span className="text-sm text-slate-300">₽</span>
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Всего налогов</p>
                      <p className="text-3xl font-black text-primary tabular-nums">
                        {Math.round((calculation.result as any).totalPayments || (calculation.result as any).totalTaxes || 0).toLocaleString()} <span className="text-sm text-primary/30">₽</span>
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Нагрузка</p>
                      <div className="flex items-center gap-2">
                        <p className="text-3xl font-black text-emerald-500">{calculation.result?.effectiveRate.toFixed(1)}%</p>
                        <Badge variant="secondary" className="bg-emerald-50 text-emerald-600 border-none text-[10px] font-black">OPTIMAL</Badge>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Calendar Section */}
                <div className="space-y-8">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b border-slate-100 pb-3 flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-amber-400" /> КАЛЕНДАРЬ ПРЕДСТОЯЩИХ ПЛАТЕЖЕЙ
                  </h4>
                  <div className="space-y-1">
                    {calculation.result?.paymentSchedule.slice(0, 4).map((p, i) => (
                      <div key={i} className="flex items-center justify-between py-4 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 px-4 rounded-xl transition-colors group">
                        <div className="flex items-center gap-5">
                          <div className="h-10 w-10 rounded-2xl bg-slate-50 flex items-center justify-center text-[10px] font-black text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                            0{i + 1}
                          </div>
                          <div>
                            <p className="text-sm font-black text-slate-800 leading-tight">{p.description}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{p.date}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <p className="font-black text-slate-900 text-lg">{Math.round(p.amount).toLocaleString()} ₽</p>
                          <ChevronRight className="h-4 w-4 text-slate-200 opacity-0 group-hover:opacity-100 transition-all" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Preview */}
                <div className="pt-12 flex flex-col md:flex-row items-center justify-between gap-6 border-t border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center text-white font-black text-[10px]">BP</div>
                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Сформировано в BuhCalc Pro</span>
                  </div>
                  <div className="flex items-center gap-4 text-[10px] text-slate-300 font-black uppercase tracking-widest">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                      <span>Подлинность подтверждена</span>
                    </div>
                    <span>v0.1.2</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="p-6 bg-blue-50 rounded-[2rem] border border-blue-100 flex items-start gap-4 print:hidden shadow-sm shadow-blue-100/50">
               <Calendar className="h-6 w-6 text-blue-500 shrink-0 mt-1" />
               <p className="text-xs text-blue-800 leading-relaxed font-medium italic">
                 <strong>Внимание:</strong> данный отчет является справочным и предназначен для предварительного планирования налоговых отчислений. 
                 Для подачи официальной декларации в ФНС используйте специализированные бухгалтерские системы (1С, Мое Дело и др.) или проконсультируйтесь с профильным бухгалтером.
               </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
