'use client';

import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { BusinessProfile } from '@/lib/types';
import { CalculationResult } from '@/hooks/useCalculation';

/**
 * Сервис для экспорта финансовых данных в профессиональные форматы.
 */
export class ExportService {
  /**
   * Генерация PDF-отчета
   */
  static async exportToPDF(result: CalculationResult, profile: BusinessProfile) {
    if (!result.isReady || !result.result) return;

    const doc = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4',
    }) as any;

    const date = new Date().toLocaleDateString('ru-RU');
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 14;

    // --- 1. Шапка документа ---
    doc.setFillColor(15, 23, 42); // Slate-900
    doc.rect(0, 0, pageWidth, 45, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('ФИНАНСОВЫЙ ОТЧЕТ', margin, 22);
    doc.setFontSize(10);
    doc.text(`Сформировано в BuhCalc Pro | Дата: ${date}`, margin, 32);

    // --- 2. Информация об организации ---
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text('ОРГАНИЗАЦИЯ:', margin, 60);
    doc.setFontSize(16);
    doc.text(profile.name || 'Название не указано', margin, 70);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`ИНН: ${profile.inn || '—'}`, margin, 78);
    doc.text(`Период: ${profile.year} год`, margin, 84);
    doc.text(`Система: ${this.getTaxSystemLabel(profile.taxSystem)}`, margin, 90);

    // --- 3. Основные показатели ---
    const res = result.result;
    const totalTax = res.totalPayments || (res as any).totalTaxes || (res as any).totalPayable || 0;
    const revenue = (res as any).totalIncome || (res as any).revenue || 0;
    
    const summaryData = [
      ['Показатель', 'Значение'],
      ['Общая выручка за год', `${this.formatCurrency(revenue)} руб.`],
      ['Всего налогов и взносов', `${this.formatCurrency(totalTax)} руб.`],
      ['Эффективная ставка налога', `${res.effectiveRate.toFixed(2)} %`],
      ['Прогноз чистой прибыли', `${this.formatCurrency(revenue - totalTax)} руб.`],
    ];

    doc.autoTable({
      startY: 100,
      head: [summaryData[0]],
      body: summaryData.slice(1),
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], halign: 'left' },
      bodyStyles: { fontSize: 10, cellPadding: 5 },
      columnStyles: {
        1: { halign: 'right', fontStyle: 'bold' }
      }
    });

    // --- 4. Календарь платежей ---
    if (res.paymentSchedule && res.paymentSchedule.length > 0) {
      const currentY = (doc as any).lastAutoTable.finalY + 15;
      doc.setFontSize(14);
      doc.setTextColor(37, 99, 235);
      doc.text('ГРАФИК ПРЕДСТОЯЩИХ ПЛАТЕЖЕЙ', margin, currentY);

      const scheduleData = res.paymentSchedule.map(item => [
        item.date,
        item.description,
        `${this.formatCurrency(item.amount)} руб.`,
        this.getPaymentTypeLabel(item.type)
      ]);

      doc.autoTable({
        startY: currentY + 5,
        head: [['Дата', 'Событие', 'Сумма', 'Тип']],
        body: scheduleData,
        theme: 'striped',
        headStyles: { fillColor: [16, 185, 129] },
        bodyStyles: { fontSize: 9 },
        columnStyles: {
          2: { halign: 'right', fontStyle: 'bold' }
        }
      });
    }

    doc.save(`BuhCalc_Report_${profile.year}_${(profile.name || 'Company').replace(/\s/g, '_')}.pdf`);
  }

  /**
   * Генерация многостраничной Excel-книги
   */
  static exportToExcel(result: CalculationResult, profile: BusinessProfile) {
    if (!result.isReady || !result.result) return;

    const wb = XLSX.utils.book_new();
    const res = result.result;

    // --- Лист 1: Общая сводка ---
    const summaryData = [
      ['ОТЧЕТ ПО НАЛОГАМ И ВЗНОСАМ'],
      ['Дата формирования', new Date().toLocaleDateString('ru-RU')],
      [],
      ['ПРОФИЛЬ КОМПАНИИ'],
      ['Название', profile.name || '—'],
      ['ИНН', profile.inn || '—'],
      ['Режим', this.getTaxSystemLabel(profile.taxSystem)],
      ['Год', profile.year],
      [],
      ['ИТОГОВЫЕ ПОКАЗАТЕЛИ'],
      ['Выручка за период', (res as any).totalIncome || (res as any).revenue || 0],
      ['Налоговая нагрузка (всего)', res.totalPayments || (res as any).totalTaxes || 0],
      ['Эффективная ставка', res.effectiveRate / 100],
      ['Чистая прибыль (прогноз)', ((res as any).totalIncome || (res as any).revenue || 0) - (res.totalPayments || (res as any).totalTaxes || 0)],
    ];
    
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    
    // Применяем форматы (числовой, процентный)
    wsSummary['B11'] = { v: (res as any).totalIncome || (res as any).revenue || 0, t: 'n', z: '#,##0.00' };
    wsSummary['B12'] = { v: res.totalPayments || (res as any).totalTaxes || 0, t: 'n', z: '#,##0.00' };
    wsSummary['B13'] = { v: res.effectiveRate / 100, t: 'n', z: '0.00%' };
    wsSummary['B14'] = { v: ((res as any).totalIncome || (res as any).revenue || 0) - (res.totalPayments || (res as any).totalTaxes || 0), t: 'n', z: '#,##0.00' };

    XLSX.utils.book_append_sheet(wb, wsSummary, 'Сводка');

    // --- Лист 2: Детализация по периодам ---
    let detailHeaders: string[] = [];
    let detailRows: any[][] = [];

    if (result.type === 'IP') {
      const ip = res as any;
      detailHeaders = ['Квартал', 'Доход', 'Расход', 'Налог (начисл.)', 'Вычет', 'К уплате'];
      detailRows = ip.quarterResults.map((q: any) => [
        q.quarter, q.income, q.expenses, q.calculatedTax, q.deduction, q.advancePayment
      ]);
    } else {
      detailHeaders = ['Период', 'Выручка', 'Налоги', 'Взносы', 'ФОТ'];
      // Для ООО данные обычно агрегированы или поквартально
      detailRows = [[profile.year, (res as any).totalIncome || (res as any).revenue, (res as any).usnTax || (res as any).ndsToPay, (res as any).totalContributions, (res as any).totalSalary]];
    }

    const wsDetails = XLSX.utils.aoa_to_sheet([detailHeaders, ...detailRows]);
    XLSX.utils.book_append_sheet(wb, wsDetails, 'Детализация');

    // --- Лист 3: Календарь платежей ---
    if (res.paymentSchedule && res.paymentSchedule.length > 0) {
      const scheduleRows = [
        ['Дата', 'Описание платежа', 'Сумма (₽)', 'Тип'],
        ...res.paymentSchedule.map(item => [item.date, item.description, item.amount, this.getPaymentTypeLabel(item.type)])
      ];
      const wsCalendar = XLSX.utils.aoa_to_sheet(scheduleRows);
      wsCalendar['!cols'] = [{ wch: 15 }, { wch: 45 }, { wch: 15 }, { wch: 15 }];
      XLSX.utils.book_append_sheet(wb, wsCalendar, 'Календарь');
    }

    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    saveAs(blob, `BuhCalc_${profile.year}_Report.xlsx`);
  }

  private static formatCurrency(val: number) {
    return new Intl.NumberFormat('ru-RU').format(Math.round(val));
  }

  private static getTaxSystemLabel(sys: string) {
    const labels: Record<string, string> = {
      'usn-6': 'УСН Доходы (6%)',
      'usn-15': 'УСН Доходы-Расходы (15%)',
      'osno': 'ОСНО (НДС + Прибыль)',
      'patent': 'Патент',
      'npd': 'НПД'
    };
    return labels[sys] || sys;
  }

  private static getPaymentTypeLabel(type: string) {
    const types: Record<string, string> = {
      'tax': 'Налог',
      'advance': 'Аванс',
      'contribution': 'Взносы',
      'ndfl': 'НДФЛ'
    };
    return types[type] || type;
  }
}
