'use client';

import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { BusinessProfile } from '@/lib/types';
import { CalculationResult } from '@/hooks/useCalculation';

/**
 * Сервис для экспорта финансовых данных в профессиональные форматы.
 * Поддерживает расширенную стилизацию PDF и многостраничный Excel.
 */
export class ExportService {
  /**
   * Генерация PDF-отчета с поддержкой кириллицы и сложной версткой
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
    doc.setFillColor(31, 41, 55); // Slate-900 (Dark background)
    doc.rect(0, 0, pageWidth, 45, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text('НАЛОГОВЫЙ ОТЧЕТ', margin, 22);
    doc.setFontSize(10);
    doc.text(`Система BuhCalc Pro v0.1.2 | Дата формирования: ${date}`, margin, 32);

    // --- 2. Информация об организации ---
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text('ДАННЫЕ НАЛОГОПЛАТЕЛЬЩИКА:', margin, 60);
    doc.setFontSize(16);
    doc.text(profile.name || 'Организация без названия', margin, 70);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`ИНН: ${profile.inn || '—'}`, margin, 78);
    doc.text(`Период: ${profile.year} год`, margin, 84);
    doc.text(`Система налогообложения: ${this.getTaxSystemLabel(profile.taxSystem)}`, margin, 90);

    // --- 3. Основные показатели (Сводка) ---
    const res = result.result;
    const totalTax = res.totalPayments || (res as any).totalTaxes || (res as any).totalPayable || 0;
    const revenue = (res as any).totalIncome || (res as any).revenue || 0;
    
    const summaryData = [
      ['Наименование показателя', 'Значение'],
      ['Валовый доход (Выручка) за год', `${this.formatCurrency(revenue)} руб.`],
      ['Общая налоговая нагрузка (Налоги + Взносы)', `${this.formatCurrency(totalTax)} руб.`],
      ['Эффективная ставка налога', `${res.effectiveRate.toFixed(2)} %`],
      ['Оценка чистой прибыли', `${this.formatCurrency(revenue - totalTax)} руб.`],
    ];

    doc.autoTable({
      startY: 100,
      head: [summaryData[0]],
      body: summaryData.slice(1),
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], halign: 'center', fontStyle: 'bold' },
      bodyStyles: { fontSize: 10 },
      columnStyles: {
        0: { cellWidth: 100 },
        1: { halign: 'right', fontStyle: 'bold' }
      }
    });

    // --- 4. Календарь платежей ---
    if (res.paymentSchedule && res.paymentSchedule.length > 0) {
      doc.setFontSize(14);
      doc.setTextColor(37, 99, 235);
      doc.text('КАЛЕНДАРЬ ПРЕДСТОЯЩИХ ПЛАТЕЖЕЙ', margin, (doc as any).lastAutoTable.finalY + 15);

      const scheduleData = res.paymentSchedule.map(item => [
        item.date,
        item.description,
        `${this.formatCurrency(item.amount)} руб.`,
        this.getPaymentTypeLabel(item.type)
      ]);

      doc.autoTable({
        startY: (doc as any).lastAutoTable.finalY + 20,
        head: [['Срок уплаты', 'Описание платежа', 'Сумма к оплате', 'Тип']],
        body: scheduleData,
        theme: 'striped',
        headStyles: { fillColor: [16, 185, 129] },
        bodyStyles: { fontSize: 9 },
        columnStyles: {
          2: { halign: 'right', fontStyle: 'bold' },
          3: { halign: 'center' }
        }
      });
    }

    // --- 5. Нижний колонтитул (Footer) ---
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `Отчет сформирован в ознакомительных целях. Страница ${i} из ${pageCount}`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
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

    // --- Лист 1: СВОДКА ---
    const summaryData = [
      ['ФИНАНСОВЫЙ ОТЧЕТ — ' + profile.year],
      ['Дата экспорта:', new Date().toLocaleDateString('ru-RU')],
      [],
      ['ПРОФИЛЬ БИЗНЕСА'],
      ['Название', profile.name || '—'],
      ['ИНН', profile.inn || '—'],
      ['Режим', this.getTaxSystemLabel(profile.taxSystem)],
      ['Регион', profile.region],
      [],
      ['ИТОГОВЫЕ ПОКАЗАТЕЛИ'],
      ['Общий доход', (res as any).totalIncome || (res as any).revenue || 0],
      ['Всего налогов и взносов', res.totalPayments || (res as any).totalTaxes || 0],
      ['Эффективная ставка (%)', res.effectiveRate / 100],
      ['Чистая прибыль', ((res as any).totalIncome || (res as any).revenue || 0) - (res.totalPayments || (res as any).totalTaxes || 0)],
    ];
    
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    
    // Форматирование процентов и валют в Excel
    wsSummary['B11'] = { v: (res as any).totalIncome || (res as any).revenue || 0, t: 'n', z: '#,##0.00' };
    wsSummary['B12'] = { v: res.totalPayments || (res as any).totalTaxes || 0, t: 'n', z: '#,##0.00' };
    wsSummary['B13'] = { v: res.effectiveRate / 100, t: 'n', z: '0.00%' };
    wsSummary['B14'] = { v: ((res as any).totalIncome || (res as any).revenue || 0) - (res.totalPayments || (res as any).totalTaxes || 0), t: 'n', z: '#,##0.00' };

    wsSummary['!cols'] = [{ wch: 30 }, { wch: 30 }];
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Сводка');

    // --- Лист 2: ДЕТАЛИЗАЦИЯ (Зависит от типа) ---
    let detailsHeader: string[] = [];
    let detailsData: any[][] = [];

    if (result.type === 'IP') {
      const ip = res as any;
      detailsHeader = ['Квартал', 'Доходы', 'Расходы', 'База', 'Начислен налог', 'Вычет', 'К уплате'];
      detailsData = ip.quarterResults.map((q: any) => [
        q.quarter, q.income, q.expenses, q.taxBase, q.calculatedTax, q.deduction, q.advancePayment
      ]);
    } else if (result.type === 'OOO_USN') {
      const ooo = res as any;
      detailsHeader = ['Квартал', 'Доходы (кумулятивно)', 'Исчислен налог', 'Применен вычет', 'Авансовый платеж'];
      detailsData = ooo.quarterAdvances.map((adv: any) => [
        adv.quarter, adv.cumulativeIncome, adv.cumulativeTax + adv.cumulativeDeduction, adv.cumulativeDeduction, adv.advanceToPay
      ]);
    } else if (result.type === 'OOO_NDS') {
      const nds = res as any;
      detailsHeader = ['Квартал', 'НДС к уплате', 'Налог на прибыль (аванс)'];
      detailsData = nds.quarterResults.map((q: any) => [
        q.quarter, q.nds, q.profitTaxAdvance
      ]);
    }

    if (detailsHeader.length > 0) {
      const wsDetails = XLSX.utils.aoa_to_sheet([detailsHeader, ...detailsData]);
      wsDetails['!cols'] = detailsHeader.map(() => ({ wch: 18 }));
      XLSX.utils.book_append_sheet(wb, wsDetails, 'Детализация');
    }

    // --- Лист 3: КАЛЕНДАРЬ ---
    if (res.paymentSchedule && res.paymentSchedule.length > 0) {
      const scheduleHeader = [['Дата', 'Наименование платежа', 'Сумма (руб.)', 'Тип начисления']];
      const scheduleRows = res.paymentSchedule.map(item => [
        item.date,
        item.description,
        item.amount,
        this.getPaymentTypeLabel(item.type)
      ]);
      const wsSchedule = XLSX.utils.aoa_to_sheet([...scheduleHeader, ...scheduleRows]);
      wsSchedule['!cols'] = [{ wch: 15 }, { wch: 50 }, { wch: 15 }, { wch: 15 }];
      XLSX.utils.book_append_sheet(wb, wsSchedule, 'Календарь');
    }

    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    saveAs(blob, `BuhCalc_Export_${profile.year}_${profile.name.substring(0, 10)}.xlsx`);
  }

  private static formatCurrency(val: number) {
    return new Intl.NumberFormat('ru-RU').format(Math.round(val));
  }

  private static getTaxSystemLabel(sys: string) {
    const labels: Record<string, string> = {
      'usn-6': 'УСН Доходы (6%)',
      'usn-15': 'УСН Доходы-Расходы (15%)',
      'osno': 'ОСНО (НДС 20% + Прибыль)',
      'patent': 'Патент',
      'npd': 'НПД (Самозанятость)'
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
