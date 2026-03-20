
"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { 
  FileText, 
  Download, 
  Table as TableIcon, 
  CheckCircle2, 
  Loader2, 
  AlertCircle,
  Printer,
  ChevronRight,
  Eye,
  Calendar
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
        <div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900">Экспорт отчётов</h1>
          <p className="text-slate-500 mt-2 text-lg">Подготовьте профессиональные документы для бухгалтерии или печати.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handlePrint} className="rounded-xl h-12 gap-2 border-slate-200">
            <Printer className="h-4 w-4" /> Печать
          </Button>
        </div>
      </div>
      
      {!canExport ? (
        <Card className="p-12 text-center shadow-xl border-dashed border-2 flex flex-col items-center gap-4 bg-muted/20 print:hidden">
           <div className="p-4 bg-white rounded-full shadow-sm">
              <AlertCircle className="h-12 w-12 text-amber-500" />
           </div>
           <div>
              <h3 className="text-xl font-bold text-slate-900">Недостаточно данных для отчета</h3>
              <p className="text-slate-500 mt-1">Пожалуйста, внесите финансовые показатели в соответствующих разделах.</p>
           </div>
        </Card>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Settings Column */}
          <div className="lg:col-span-1 space-y-6 print:hidden">
            <Card className="shadow-xl border-none overflow-hidden">
              <CardHeader className="bg-slate-50/50 border-b">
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
                    <div key={option.id} className="flex items-center space-x-3 group cursor-pointer" onClick={() => toggleOption(option.id as any)}>
                      <Checkbox 
                        id={option.id} 
                        checked={(exportOptions as any)[option.id]} 
                        className="data-[state=checked]:bg-primary rounded-md"
                      />
                      <Label htmlFor={option.id} className="text-sm font-semibold text-slate-600 group-hover:text-slate-900 transition-colors cursor-pointer">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t space-y-4">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Период выгрузки</Label>
                  <Select defaultValue="full">
                    <SelectTrigger className="rounded-xl h-11">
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
              <CardFooter className="bg-slate-50/50 p-6 gap-3">
                <Button onClick={handleExportPDF} className="flex-1 rounded-xl gap-2 font-bold h-11" disabled={isExporting !== null}>
                  {isExporting === 'pdf' ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                  PDF
                </Button>
                <Button variant="outline" onClick={handleExportExcel} className="flex-1 rounded-xl gap-2 font-bold h-11 border-accent/20 text-accent hover:bg-accent/5" disabled={isExporting !== null}>
                  {isExporting === 'excel' ? <Loader2 className="h-4 w-4 animate-spin" /> : <TableIcon className="h-4 w-4" />}
                  Excel
                </Button>
              </CardFooter>
            </Card>

            <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/10 flex items-start gap-4">
               <div className="p-3 bg-white rounded-2xl shadow-sm"><CheckCircle2 className="h-6 w-6 text-emerald-500" /></div>
               <div>
                 <p className="text-sm font-bold text-slate-900">Готов к печати</p>
                 <p className="text-xs text-slate-500 mt-1">Отчет сформирован по стандартам ФНС 2025 года для внутренних нужд предприятия.</p>
               </div>
            </div>
          </div>

          {/* Preview Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between mb-2 px-2 print:hidden">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Eye className="h-5 w-5 text-primary" /> Предпросмотр отчёта
              </h2>
              <Badge variant="outline" className="rounded-full border-primary/20 text-primary font-bold">
                Черновик v0.1.2
              </Badge>
            </div>

            <Card className="shadow-2xl border-none rounded-[2.5rem] overflow-hidden bg-white print:shadow-none print:border print:rounded-none">
              <div className="bg-slate-900 p-10 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full -translate-y-32 translate-x-32 blur-3xl" />
                <div className="relative z-10 space-y-2">
                  <div className="flex items-center gap-3 opacity-60">
                    <FileText className="h-5 w-5" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">Налоговый отчёт — {profile.year}</span>
                  </div>
                  <h3 className="text-3xl font-black">{profile.name || 'Организация'}</h3>
                  <div className="flex gap-4 pt-2">
                    <Badge className="bg-white/10 text-white hover:bg-white/20 border-none font-bold">ИНН: {profile.inn || '—'}</Badge>
                    <Badge className="bg-emerald-500 text-white border-none font-bold">{profile.taxSystem.toUpperCase()}</Badge>
                  </div>
                </div>
              </div>

              <CardContent className="p-10 space-y-10">
                {/* Summary Section */}
                <div className="space-y-6">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b pb-2">Основные показатели</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500 font-medium">Общий доход за год</p>
                      <p className="text-2xl font-black text-slate-900">
                        {((calculation.result as any).totalIncome || (calculation.result as any).revenue || 0).toLocaleString()} ₽
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500 font-medium">Итого налогов</p>
                      <p className="text-2xl font-black text-primary">
                        {Math.round((calculation.result as any).totalPayments || (calculation.result as any).totalTaxes || 0).toLocaleString()} ₽
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500 font-medium">Фискальная нагрузка</p>
                      <p className="text-2xl font-black text-emerald-500">
                        {calculation.result?.effectiveRate.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </div>

                {/* Calendar Section */}
                <div className="space-y-6">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b pb-2">Календарь ближайших платежей</h4>
                  <div className="space-y-3">
                    {calculation.result?.paymentSchedule.slice(0, 4).map((p, i) => (
                      <div key={i} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0 group">
                        <div className="flex items-center gap-4">
                          <div className="h-8 w-8 rounded-lg bg-slate-50 flex items-center justify-center text-[10px] font-bold text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                            {i + 1}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800">{p.description}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">{p.date}</p>
                          </div>
                        </div>
                        <p className="font-black text-slate-900">{Math.round(p.amount).toLocaleString()} ₽</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Preview */}
                <div className="pt-10 flex items-center justify-between text-[10px] text-slate-300 font-black uppercase tracking-widest">
                  <span>Сформировано в BuhCalc Pro</span>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span>Документ подтвержден</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-3 print:hidden">
               <Calendar className="h-5 w-5 text-amber-500 shrink-0" />
               <p className="text-[10px] text-amber-700 leading-relaxed font-medium">
                 Внимание: данный отчет является справочным и предназначен для предварительного планирования налоговых отчислений. 
                 Для подачи декларации в ФНС используйте специализированные учетные системы или проконсультируйтесь с бухгалтером.
               </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
