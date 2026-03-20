'use client';

import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { BusinessProfile } from '@/lib/types';
import { CalculationResult } from '@/hooks/useCalculation';

/**
 * Сервис для экспорта финансовых данных в форматы PDF и Excel.
 */
export class ExportService {
  /**
   * Генерация PDF-отчета
   */
  static async exportToPDF(result: CalculationResult, profile: BusinessProfile) {
    if (!result.isReady || !result.result) return;

    const doc = new jsPDF() as any;
    const date = new Date().toLocaleDateString('ru-RU');

    // Заголовок
    doc.setFontSize(20);
    doc.text('Налоговый отчет BuhCalc Pro', 14, 20);
    
    doc.setFontSize(10);
    doc.text(`Сформирован: ${date}`, 14, 28);
    doc.text(`Организация: ${profile.name || 'Не указано'}`, 14, 34);
    doc.text(`ИНН: ${profile.inn || 'Не указано'}`, 14, 40);
    doc.text(`Период: ${profile.year} год`, 14, 46);

    // Основные показатели
    const summaryData = [
      ['Показатель', 'Значение'],
      ['Система налогообложения', this.getTaxSystemLabel(profile.taxSystem)],
      ['Итого налогов к уплате', `${this.formatCurrency(result.result.totalPayments || (result.result as any).totalTaxes || (result.result as any).totalPayable)} руб.`],
      ['Эффективная ставка', `${result.result.effectiveRate.toFixed(2)}%`],
    ];

    doc.autoTable({
      startY: 55,
      head: [summaryData[0]],
      body: summaryData.slice(1),
      theme: 'grid',
      headStyles: { fillColor: [31, 106, 192] },
    });

    // График платежей
    if (result.result.paymentSchedule && result.result.paymentSchedule.length > 0) {
      doc.setFontSize(14);
      doc.text('Календарь предстоящих платежей', 14, (doc as any).lastAutoTable.finalY + 15);

      const scheduleData = result.result.paymentSchedule.map(item => [
        item.date,
        item.description,
        `${this.formatCurrency(item.amount)} руб.`
      ]);

      doc.autoTable({
        startY: (doc as any).lastAutoTable.finalY + 20,
        head: [['Дата', 'Назначение платежа', 'Сумма']],
        body: scheduleData,
        theme: 'striped',
        headStyles: { fillColor: [16, 185, 129] },
      });
    }

    doc.save(`BuhCalc_Report_${profile.year}_${profile.name.replace(/\s/g, '_')}.pdf`);
  }

  /**
   * Генерация Excel-таблицы
   */
  static exportToExcel(result: CalculationResult, profile: BusinessProfile) {
    if (!result.isReady || !result.result) return;

    const wb = XLSX.utils.book_new();

    // 1. Лист со сводкой
    const summaryData = [
      ['ОТЧЕТ ПО НАЛОГАМ'],
      ['Организация', profile.name],
      ['ИНН', profile.inn],
      ['Год', profile.year],
      ['Система', this.getTaxSystemLabel(profile.taxSystem)],
      [],
      ['ИТОГОВЫЕ ПОКАЗАТЕЛИ'],
      ['Налоги к уплате', result.result.totalPayments || (result.result as any).totalTaxes],
      ['Эффективная ставка (%)', result.result.effectiveRate],
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Сводка');

    // 2. Лист с графиком платежей
    if (result.result.paymentSchedule && result.result.paymentSchedule.length > 0) {
      const scheduleHeader = [['Дата', 'Описание', 'Сумма (руб.)', 'Тип']];
      const scheduleRows = result.result.paymentSchedule.map(item => [
        item.date,
        item.description,
        item.amount,
        item.type
      ]);
      const wsSchedule = XLSX.utils.aoa_to_sheet([...scheduleHeader, ...scheduleRows]);
      XLSX.utils.book_append_sheet(wb, wsSchedule, 'Календарь платежей');
    }

    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    saveAs(data, `BuhCalc_Data_${profile.year}.xlsx`);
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
      'npd': 'НПД (Самозанятость)'
    };
    return labels[sys] || sys;
  }
}
