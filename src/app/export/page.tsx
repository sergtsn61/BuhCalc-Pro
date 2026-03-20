"use client";

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { FileText, Download, Table as TableIcon, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';
import { useCalculation } from '@/hooks/useCalculation';
import { ExportService } from '@/utils/export-service';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function ExportPage() {
  const { profile, isLoaded } = useStore();
  const calculation = useCalculation();
  const [isExporting, setIsExporting] = useState<'pdf' | 'excel' | null>(null);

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

  if (!isLoaded) return null;

  const canExport = calculation.isReady && calculation.result;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8 pb-20">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900">Экспорт и отчетность</h1>
          <p className="text-slate-500 mt-2 text-lg">Выгрузка детализированных расчетов для бухгалтерии или личного архива.</p>
        </div>
        
        {!canExport ? (
          <Card className="p-12 text-center shadow-xl border-dashed border-2 flex flex-col items-center gap-4 bg-muted/20">
             <div className="p-4 bg-white rounded-full shadow-sm">
                <AlertCircle className="h-12 w-12 text-amber-500" />
             </div>
             <div>
                <h3 className="text-xl font-bold text-slate-900">Недостаточно данных для отчета</h3>
                <p className="text-slate-500 mt-1">Пожалуйста, внесите данные о доходах или сотрудниках в соответствующих разделах.</p>
             </div>
          </Card>
        ) : (
          <div className="grid gap-8">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="group shadow-xl border-none overflow-hidden hover:ring-2 hover:ring-primary/20 transition-all duration-300">
                <CardHeader className="bg-primary/5 border-b pb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-white rounded-2xl text-primary shadow-sm group-hover:scale-110 transition-transform">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Налоговый отчет PDF</CardTitle>
                      <CardDescription>Профессиональный документ с печатями и подписями</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <ul className="space-y-3">
                    {['Сводные показатели за год', 'Детализация налоговых вычетов', 'Календарь ближайших платежей'].map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" /> {item}
                      </li>
                    ))}
                  </ul>
                  <Button 
                    onClick={handleExportPDF} 
                    className="w-full h-12 rounded-2xl gap-2 font-bold shadow-lg shadow-primary/20"
                    disabled={isExporting !== null}
                  >
                    {isExporting === 'pdf' ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Download className="h-5 w-5" />
                    )}
                    Скачать PDF Отчет
                  </Button>
                </CardContent>
              </Card>

              <Card className="group shadow-xl border-none overflow-hidden hover:ring-2 hover:ring-accent/20 transition-all duration-300">
                <CardHeader className="bg-accent/5 border-b pb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-white rounded-2xl text-accent shadow-sm group-hover:scale-110 transition-transform">
                      <TableIcon className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Финансовая модель Excel</CardTitle>
                      <CardDescription>Все расчеты в виде таблицы для ручного анализа</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <ul className="space-y-3">
                    {['Таблица поквартальной выручки', 'Детализация НДС и прибыли', 'График всех транзакций'].map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" /> {item}
                      </li>
                    ))}
                  </ul>
                  <Button 
                    variant="outline" 
                    onClick={handleExportExcel}
                    className="w-full h-12 rounded-2xl gap-2 font-bold border-accent/20 text-accent hover:bg-accent/5"
                    disabled={isExporting !== null}
                  >
                    {isExporting === 'excel' ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Download className="h-5 w-5" />
                    )}
                    Выгрузить в .XLSX
                  </Button>
                </CardContent>
              </Card>
            </div>

            <Card className="shadow-2xl border-none bg-slate-900 text-white rounded-[2.5rem] overflow-hidden">
              <CardContent className="p-10 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="space-y-4 text-center md:text-left">
                  <Badge className="bg-emerald-500 text-white border-none font-bold px-3 py-1">Готов к печати</Badge>
                  <h3 className="text-2xl font-black">Сформируйте полный пакет документов</h3>
                  <p className="text-white/60 text-sm max-w-md">Мы подготовим все необходимые цифры для вашей декларации и платежных поручений в один клик.</p>
                </div>
                <div className="shrink-0">
                   <div className="h-32 w-32 bg-white/5 rounded-full flex items-center justify-center border border-white/10 relative">
                      <FileText className="h-12 w-12 text-primary animate-bounce" />
                      <div className="absolute -bottom-2 -right-2 h-12 w-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-xl">
                         <CheckCircle2 className="h-6 w-6 text-white" />
                      </div>
                   </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
