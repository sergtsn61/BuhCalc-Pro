'use client';

import { OOONDSCalculationInput, OOONDSResult, OSONOQuarterResult, PaymentScheduleItem } from '@/types/calculations';
import { TAX_RATES_2025 } from './constants';
import { calculateSalaryTaxes } from './contributions';

/**
 * Расчет налогов на ОСНО (НДС + Налог на прибыль)
 */
export function calculateOOONDS(input: OOONDSCalculationInput): OOONDSResult {
  const { quarters, employees, isSmallBusiness, year, ndsRate } = input;

  // 1. Расчет зарплатных налогов (годовые)
  const salaryResults = employees
    .filter(e => e.isActive)
    .map(e => calculateSalaryTaxes(e.salary, 0, isSmallBusiness));

  const monthlyGross = employees.filter(e => e.isActive).reduce((sum, e) => sum + e.salary, 0);
  const monthlyNDFL = salaryResults.reduce((sum, r) => sum + r.ndfl, 0);
  const monthlyContributions = salaryResults.reduce((sum, r) => sum + r.contributions + r.accidentInsurance, 0);

  const totalSalaryYear = monthlyGross * 12;
  const totalNDFLYear = monthlyNDFL * 12;
  const totalContributionsYear = monthlyContributions * 12;

  // 2. Расчет по кварталам
  let totalRevenueNoNDS = 0;
  let totalExpensesNoNDS = 0;
  let totalNDFSales = 0;
  let totalNDFPurchases = 0;

  const quarterResults: OSONOQuarterResult[] = quarters.map(q => {
    // НДС расчеты
    const revNoNDS = q.revenueWithNDS / (1 + ndsRate / 100);
    const ndsOut = q.revenueWithNDS - revNoNDS;
    
    const expNoNDS = q.expensesWithNDS / (1 + ndsRate / 100);
    const ndsIn = q.expensesWithNDS - expNoNDS;

    const ndsToPay = Math.max(0, ndsOut - ndsIn);
    
    totalRevenueNoNDS += revNoNDS;
    totalExpensesNoNDS += (expNoNDS + q.salaryExpenses + q.contributionExpenses + q.otherExpensesNoNDS);
    totalNDFSales += ndsOut;
    totalNDFPurchases += ndsIn;

    // Налог на прибыль (кумулятивно упрощенно для авансов)
    const currentProfit = Math.max(0, revNoNDS - (expNoNDS + q.salaryExpenses + q.contributionExpenses + q.otherExpensesNoNDS));
    const profitTaxAdv = currentProfit * (TAX_RATES_2025.PROFIT_TAX / 100);

    return {
      quarter: q.quarter,
      nds: ndsToPay,
      profitTaxAdvance: profitTaxAdv,
      ndsMonthly: [ndsToPay / 3, ndsToPay / 3, ndsToPay / 3]
    };
  });

  const totalProfit = Math.max(0, totalRevenueNoNDS - totalExpensesNoNDS);
  const profitTax = totalProfit * (TAX_RATES_2025.PROFIT_TAX / 100);
  const ndsResult = totalNDFSales - totalNDFPurchases;

  const netProfit = totalProfit - profitTax;
  const totalTaxes = (ndsResult > 0 ? ndsResult : 0) + profitTax + totalNDFLYear + totalContributionsYear;

  // Дивиденды
  const divNDFLRate = 0.13;
  const divNDFL = netProfit * divNDFLRate;

  // Платежи
  const schedule: PaymentScheduleItem[] = [];
  quarterResults.forEach(q => {
    // НДС платится 3 частями
    const m1 = (q.quarter * 3 + 1) % 12 || 12;
    schedule.push({
      date: `28.${m1.toString().padStart(2, '0')}.${year}`,
      description: `НДС 1/3 за ${q.quarter} кв`,
      amount: q.ndsMonthly[0],
      type: 'tax',
      status: 'upcoming'
    });
    // И так далее... (упрощенно для примера)
  });

  return {
    ndsFromSales: totalNDFSales,
    ndsFromPurchases: totalNDFPurchases,
    ndsToPay: ndsResult > 0 ? ndsResult : 0,
    ndsToRefund: ndsResult < 0 ? Math.abs(ndsResult) : 0,
    revenue: totalRevenueNoNDS,
    expenses: totalExpensesNoNDS,
    profit: totalProfit,
    profitTax,
    profitTaxFederal: totalProfit * (TAX_RATES_2025.PROFIT_TAX_FEDERAL / 100),
    profitTaxRegional: totalProfit * (TAX_RATES_2025.PROFIT_TAX_REGIONAL / 100),
    totalSalary: totalSalaryYear,
    totalNDFL: totalNDFLYear,
    totalContributions: totalContributionsYear,
    totalTaxes,
    netProfit,
    effectiveRate: totalRevenueNoNDS > 0 ? (totalTaxes / totalRevenueNoNDS) * 100 : 0,
    taxBurdenPercent: totalRevenueNoNDS > 0 ? (totalTaxes / totalRevenueNoNDS) * 100 : 0,
    dividendsBeforeNDFL: netProfit,
    dividendsNDFL: divNDFL,
    dividendsNet: netProfit - divNDFL,
    quarterResults,
    paymentSchedule: schedule
  };
}
