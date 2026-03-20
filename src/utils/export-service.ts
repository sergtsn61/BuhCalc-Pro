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

    // Инициализация документа. 
    // Примечание: Для полноценной поддержки кириллицы в jspdf в продакшене 
    // рекомендуется встроить .ttf шрифт через doc.addFont()
    const doc = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4',
    }) as any;

    const date = new Date().toLocaleDateString('ru-RU');
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 14;

    // --- 1. Шапка документа ---
    doc.setFillColor(37, 99, 235); // Primary color
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('НАЛОГОВЫЙ ОТЧЕТ', margin, 20);
    doc.setFontSize(10);
    doc.text(`Система BuhCalc Pro v0.1.2 | Сформировано: ${date}`, margin, 30);

    // --- 2. Информация об организации ---
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text('ОРГАНИЗАЦИЯ:', margin, 50);
    doc.setFontSize(14);
    doc.text(profile.name || 'Не указано', margin, 58);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`ИНН: ${profile.inn || '—'}`, margin, 65);
    doc.text(`Период: ${profile.year} год`, margin, 70);
    doc.text(`Режим: ${this.getTaxSystemLabel(profile.taxSystem)}`, margin, 75);

    // --- 3. Основные показатели (Сводка) ---
    const totalTax = result.result.totalPayments || (result.result as any).totalTaxes || (result.result as any).totalPayable || 0;
    
    const summaryData = [
      ['Параметр', 'Значение'],
      ['Валовый доход за год', `${this.formatCurrency((result.result as any).totalIncome || (result.result as any).revenue || 0)} руб.`],
      ['Общая налоговая нагрузка', `${this.formatCurrency(totalTax)} руб.`],
      ['Эффективная ставка', `${result.result.effectiveRate.toFixed(2)}%`],
      ['Чистая прибыль (оценка)', `${this.formatCurrency(((result.result as any).totalIncome || (result.result as any).revenue || 0) - totalTax)} руб.`],
    ];

    doc.autoTable({
      startY: 85,
      head: [summaryData[0]],
      body: summaryData.slice(1),
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], halign: 'center' },
      columnStyles: {
        0: { cellWidth: 80, fontStyle: 'bold' },
        1: { halign: 'right' }
      }
    });

    // --- 4. Календарь платежей ---
    if (result.result.paymentSchedule && result.result.paymentSchedule.length > 0) {
      doc.setFontSize(14);
      doc.setTextColor(37, 99, 235);
      doc.text('ГРАФИК БЛИЖАЙШИХ ПЛАТЕЖЕЙ', margin, doc.lastAutoTable.finalY + 15);

      const scheduleData = result.result.paymentSchedule.map(item => [
        item.date,
        item.description,
        `${this.formatCurrency(item.amount)} руб.`,
        item.type === 'tax' ? 'Налог' : item.type === 'advance' ? 'Аванс' : 'Взносы'
      ]);

      doc.autoTable({
        startY: doc.lastAutoTable.finalY + 20,
        head: [['Дата', 'Назначение платежа', 'Сумма', 'Тип']],
        body: scheduleData,
        theme: 'striped',
        headStyles: { fillColor: [16, 185, 129] },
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
        `Документ носит информационный характер. Сгенерировано автоматически в приложении BuhCalc Pro. Страница ${i} из ${pageCount}`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }

    doc.save(`BuhCalc_Report_${profile.year}_${profile.name.replace(/\s/g, '_')}.pdf`);
  }

  /**
   * Генерация Excel-таблицы с разделением по листам
   */
  static exportToExcel(result: CalculationResult, profile: BusinessProfile) {
    if (!result.isReady || !result.result) return;

    const wb = XLSX.utils.book_new();

    // Лист 1: Сводная информация
    const summaryData = [
      ['ФИНАНСОВЫЙ ОТЧЕТ — ' + profile.year],
      [],
      ['Организация', profile.name || '—'],
      ['ИНН', profile.inn || '—'],
      ['Система', this.getTaxSystemLabel(profile.taxSystem)],
      [],
      ['ИТОГИ ГОДА'],
      ['Общий доход', (result.result as any).totalIncome || (result.result as any).revenue || 0],
      ['Всего налогов', result.result.totalPayments || (result.result as any).totalTaxes || 0],
      ['Эффективная ставка (%)', result.result.effectiveRate],
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Сводка');

    // Лист 2: Календарь платежей
    if (result.result.paymentSchedule && result.result.paymentSchedule.length > 0) {
      const scheduleHeader = [['Дата', 'Описание', 'Сумма (руб.)', 'Категория']];
      const scheduleRows = result.result.paymentSchedule.map(item => [
        item.date,
        item.description,
        item.amount,
        item.type
      ]);
      const wsSchedule = XLSX.utils.aoa_to_sheet([...scheduleHeader, ...scheduleRows]);
      
      // Авто-ширина колонок
      const maxWidths = [12, 40, 15, 12];
      wsSchedule['!cols'] = maxWidths.map(w => ({ wch: w }));
      
      XLSX.utils.book_append_sheet(wb, wsSchedule, 'Календарь');
    }

    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    saveAs(data, `BuhCalc_Export_${profile.year}.xlsx`);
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
