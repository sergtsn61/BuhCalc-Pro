'use client';

import { OOONDSCalculationInput, OOONDSResult, OSONOQuarterResult, PaymentScheduleItem } from '@/types/calculations';
import { TAX_RATES_2025 } from './constants';
import { calculateSalaryTaxes } from './contributions';
import { calculateNDS, calculateNDSMonthlyPayments } from './ndsTax';
import { calculateProfitTax } from './profitTax';

/**
 * Расчет налогов на ОСНО (НДС + Налог на прибыль + Зарплаты)
 */
export function calculateOOONDS(input: OOONDSCalculationInput): OOONDSResult {
  const { quarters, employees, isSmallBusiness, year, ndsRate } = input;

  // 1. Расчет зарплатных налогов (годовые показатели)
  const salaryResults = employees
    .filter(e => e.isActive)
    .map(e => calculateSalaryTaxes(e.salary, 0, isSmallBusiness));

  const monthlyGross = employees.filter(e => e.isActive).reduce((sum, e) => sum + e.salary, 0);
  const monthlyNDFL = salaryResults.reduce((sum, r) => sum + r.ndfl, 0);
  const monthlyContributions = salaryResults.reduce((sum, r) => sum + r.contributions + r.accidentInsurance, 0);
  const monthlyAccident = salaryResults.reduce((sum, r) => sum + r.accidentInsurance, 0);

  const totalSalaryYear = monthlyGross * 12;
  const totalNDFLYear = monthlyNDFL * 12;
  const totalContributionsYear = (monthlyContributions - monthlyAccident) * 12;
  const totalAccidentYear = monthlyAccident * 12;

  // 2. Поквартальный расчет НДС и Прибыли
  let totalRevenueNoNDS = 0;
  let totalCostNoNDS = 0;
  let totalNDFSales = 0;
  let totalNDFPurchases = 0;
  let totalOtherExpenses = 0;

  const schedule: PaymentScheduleItem[] = [];

  const quarterResults: OSONOQuarterResult[] = quarters.map(q => {
    // НДС расчеты через ядро ndsTax
    const ndsCalc = calculateNDS(q.revenueWithNDS, q.expensesWithNDS, ndsRate);
    
    totalRevenueNoNDS += ndsCalc.revenueWithoutNDS;
    totalCostNoNDS += ndsCalc.expensesWithoutNDS;
    totalNDFSales += ndsCalc.ndsFromSales;
    totalNDFPurchases += ndsCalc.ndsFromPurchases;
    totalOtherExpenses += q.otherExpensesNoNDS;

    // Формируем график платежей НДС (1/3 ежемесячно)
    if (ndsCalc.ndsToPay > 0) {
      const monthly = calculateNDSMonthlyPayments(ndsCalc.ndsToPay);
      const nextMonth = q.quarter * 3 + 1;
      
      monthly.forEach((amt, idx) => {
        const payMonth = (nextMonth + idx) % 12 || 12;
        const payYear = nextMonth + idx > 12 ? year + 1 : year;
        schedule.push({
          date: `28.${payMonth.toString().padStart(2, '0')}.${payYear}`,
          description: `НДС ${idx + 1}/3 за ${q.quarter} кв`,
          amount: amt,
          type: 'tax',
          status: 'upcoming'
        });
      });
    }

    return {
      quarter: q.quarter,
      nds: ndsCalc.ndsToPay,
      profitTaxAdvance: 0, // упрощенно
      ndsMonthly: calculateNDSMonthlyPayments(ndsCalc.ndsToPay)
    };
  });

  // 3. Итоговый налог на прибыль
  // Расходы для прибыли = Себестоимость (без НДС) + ФОТ + Взносы + Прочие расходы
  const totalExpensesForProfit = totalCostNoNDS + totalSalaryYear + totalContributionsYear + totalAccidentYear + totalOtherExpenses;
  const profitTaxCalc = calculateProfitTax(totalRevenueNoNDS, totalExpensesForProfit);

  const ndsToPayTotal = Math.max(0, totalNDFSales - totalNDFPurchases);
  const totalTaxes = ndsToPayTotal + profitTaxCalc.tax + totalNDFLYear + totalContributionsYear + totalAccidentYear;
  
  const netProfit = profitTaxCalc.profit - profitTaxCalc.tax;

  // 4. Дивиденды (НДФЛ 13%)
  const divNDFL = netProfit > 0 ? netProfit * 0.13 : 0;

  // Добавляем налог на прибыль в график
  if (profitTaxCalc.tax > 0) {
    schedule.push({
      date: `28.03.${year + 1}`,
      description: `Налог на прибыль за ${year} год`,
      amount: profitTaxCalc.tax,
      type: 'tax',
      status: 'upcoming'
    });
  }

  return {
    ndsFromSales: totalNDFSales,
    ndsFromPurchases: totalNDFPurchases,
    ndsToPay: ndsToPayTotal,
    ndsToRefund: totalNDFPurchases > totalNDFSales ? totalNDFPurchases - totalNDFSales : 0,
    revenue: totalRevenueNoNDS,
    expenses: totalExpensesForProfit,
    profit: profitTaxCalc.profit,
    profitTax: profitTaxCalc.tax,
    profitTaxFederal: profitTaxCalc.taxFederal,
    profitTaxRegional: profitTaxCalc.taxRegional,
    totalSalary: totalSalaryYear,
    totalNDFL: totalNDFLYear,
    totalContributions: totalContributionsYear + totalAccidentYear,
    totalTaxes,
    netProfit,
    effectiveRate: totalRevenueNoNDS > 0 ? (totalTaxes / totalRevenueNoNDS) * 100 : 0,
    taxBurdenPercent: totalRevenueNoNDS > 0 ? (totalTaxes / totalRevenueNoNDS) * 100 : 0,
    dividendsBeforeNDFL: netProfit,
    dividendsNDFL: divNDFL,
    dividendsNet: netProfit - divNDFL,
    quarterResults,
    paymentSchedule: schedule.sort((a, b) => {
      const dateA = a.date.split('.').reverse().join('');
      const dateB = b.date.split('.').reverse().join('');
      return dateA.localeCompare(dateB);
    })
  };
}
