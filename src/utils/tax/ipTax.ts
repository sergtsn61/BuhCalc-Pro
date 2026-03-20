'use client';

/**
 * @fileOverview Математическое ядро для расчета налогов ИП.
 * Реализует логику УСН 6% (Доходы), УСН 15% (Доходы минус Расходы) и расчет взносов.
 */

import { IPCalculationInput, IPCalculationResult, QuarterResult, PaymentScheduleItem } from '@/types/calculations';
import { TAX_RATES_2025 } from '@/utils/tax/constants';

/**
 * Расчет страховых взносов ИП (Фиксированные + 1%)
 */
export function calculateIPContributions(
  income: number, 
  expenses: number,
  taxSystem: 'usn-6' | 'usn-15',
  year: number
): {
  fixed: number;
  additional: number;
  total: number;
  quarterlyPayment: number;
} {
  // Фиксированная сумма на 2025 год (ОПС + ОМС)
  const fixed = TAX_RATES_2025.IP_FIXED_2025;
  
  // Определение базы для дополнительного 1% взноса
  let baseForAdditional = 0;
  if (taxSystem === 'usn-6') {
    baseForAdditional = income;
  } else {
    // С 2025 года на УСН 15% база для 1% — это (Доходы - Расходы)
    baseForAdditional = Math.max(0, income - expenses);
  }

  // Расчет 1% с превышения 300 000 руб.
  const additionalRaw = Math.max(
    0, 
    (baseForAdditional - TAX_RATES_2025.IP_INCOME_THRESHOLD) * (TAX_RATES_2025.IP_ADDITIONAL_PENSION_RATE / 100)
  );
  
  // Ограничение максимальной суммы дополнительных взносов
  const additional = Math.min(additionalRaw, TAX_RATES_2025.IP_ADDITIONAL_PENSION_MAX);
  
  const total = fixed + additional;

  return {
    fixed,
    additional,
    total,
    quarterlyPayment: total / 4 // Рекомендуемый платеж для равномерного вычета
  };
}

/**
 * Расчет УСН 6% (Доходы)
 */
export function calculateIPUSN6(input: IPCalculationInput): IPCalculationResult {
  const { quarters, hasEmployees } = input;
  
  const totalIncomeForYear = quarters.reduce((sum, q) => sum + q.income, 0);
  const { fixed, additional, total: totalYearlyContributions } = calculateIPContributions(
    totalIncomeForYear, 
    0, 
    'usn-6', 
    2025
  );

  let cumulativeIncome = 0;
  let cumulativeNetTaxPaidSoFar = 0;
  let totalDeductionApplied = 0;

  const quarterResults: QuarterResult[] = quarters.map((q) => {
    cumulativeIncome += q.income;
    const grossTaxCumulative = cumulativeIncome * (TAX_RATES_2025.USN_INCOME / 100);
    const deductionLimitMultiplier = hasEmployees ? 0.5 : 1.0;
    
    // В 2025 году на УСН "Доходы" взносы можно вычитать по начислению (даже не оплаченные)
    const maxDeductionAtThisPoint = Math.min(
      grossTaxCumulative * deductionLimitMultiplier,
      totalYearlyContributions
    );

    const netTaxCumulative = Math.max(0, grossTaxCumulative - maxDeductionAtThisPoint);
    const currentAdvanceToPay = Math.max(0, netTaxCumulative - cumulativeNetTaxPaidSoFar);
    
    cumulativeNetTaxPaidSoFar += currentAdvanceToPay;
    totalDeductionApplied = maxDeductionAtThisPoint;

    return {
      quarter: q.quarter,
      income: q.income,
      expenses: q.expenses,
      taxBase: cumulativeIncome,
      calculatedTax: grossTaxCumulative,
      deduction: maxDeductionAtThisPoint,
      advancePayment: currentAdvanceToPay,
      cumulativeIncome,
      cumulativeTax: netTaxCumulative
    };
  });

  const totalGrossTax = totalIncomeForYear * (TAX_RATES_2025.USN_INCOME / 100);
  const finalTaxToPay = quarterResults[3].cumulativeTax;
  const totalFiscalLoad = finalTaxToPay + totalYearlyContributions;
  const effectiveRate = totalIncomeForYear > 0 ? (totalFiscalLoad / totalIncomeForYear) * 100 : 0;

  const schedule: PaymentScheduleItem[] = [
    { date: '28.04.2025', description: 'Авансовый платеж УСН за 1 квартал', amount: quarterResults[0].advancePayment, type: 'advance', status: 'upcoming' },
    { date: '28.07.2025', description: 'Авансовый платеж УСН за 2 квартал', amount: quarterResults[1].advancePayment, type: 'advance', status: 'upcoming' },
    { date: '28.10.2025', description: 'Авансовый платеж УСН за 3 квартал', amount: quarterResults[2].advancePayment, type: 'advance', status: 'upcoming' },
    { date: '31.12.2025', description: 'Фиксированные страховые взносы ИП', amount: fixed, type: 'contribution', status: 'upcoming' },
    { date: '28.04.2026', description: 'Итоговый налог УСН за 2025 год', amount: quarterResults[3].advancePayment, type: 'tax', status: 'upcoming' },
    { date: '01.07.2026', description: 'Дополнительный взнос 1% (доход > 300к)', amount: additional, type: 'contribution', status: 'upcoming' },
  ];

  return {
    quarterResults,
    totalIncome: totalIncomeForYear,
    totalExpenses: quarters.reduce((sum, q) => sum + q.expenses, 0),
    taxBase: totalIncomeForYear,
    calculatedTax: totalGrossTax,
    fixedContributions: fixed,
    additionalPension: additional,
    totalContributions: totalYearlyContributions,
    taxDeduction: totalDeductionApplied,
    taxToPay: finalTaxToPay,
    totalPayments: totalFiscalLoad,
    effectiveRate,
    paymentSchedule: schedule.filter(item => item.amount > 0)
  };
}

/**
 * Расчет УСН 15% (Доходы минус Расходы)
 */
export function calculateIPUSN15(input: IPCalculationInput): IPCalculationResult {
  const { quarters } = input;
  
  const totalIncomeForYear = quarters.reduce((sum, q) => sum + q.income, 0);
  const totalExpensesExclContr = quarters.reduce((sum, q) => sum + q.expenses, 0);
  
  const { fixed, additional, total: totalYearlyContributions } = calculateIPContributions(
    totalIncomeForYear, 
    totalExpensesExclContr, 
    'usn-15', 
    2025
  );

  let cumulativeIncome = 0;
  let cumulativeExpenses = 0;
  let cumulativeNetTaxPaidSoFar = 0;

  const quarterResults: QuarterResult[] = quarters.map((q) => {
    cumulativeIncome += q.income;
    // На УСН 15% взносы ИП входят в расходы. Распределяем их по кварталам.
    const contributionsShare = (totalYearlyContributions / 4);
    cumulativeExpenses += q.expenses + contributionsShare;
    
    const taxBaseCumulative = Math.max(0, cumulativeIncome - cumulativeExpenses);
    const grossTaxCumulative = taxBaseCumulative * (TAX_RATES_2025.USN_INCOME_EXPENSE / 100);
    
    // Минимальный налог для УСН 15% (1% от доходов)
    const minTaxCumulative = cumulativeIncome * (TAX_RATES_2025.USN_MIN_TAX / 100);
    const netTaxCumulative = Math.max(grossTaxCumulative, minTaxCumulative);
    
    const currentAdvanceToPay = Math.max(0, netTaxCumulative - cumulativeNetTaxPaidSoFar);
    cumulativeNetTaxPaidSoFar += currentAdvanceToPay;

    return {
      quarter: q.quarter,
      income: q.income,
      expenses: q.expenses,
      taxBase: taxBaseCumulative,
      calculatedTax: grossTaxCumulative,
      deduction: 0,
      advancePayment: currentAdvanceToPay,
      cumulativeIncome,
      cumulativeTax: netTaxCumulative
    };
  });

  const yearlyTaxBase = quarterResults[3].taxBase;
  const yearlyGrossTax = yearlyTaxBase * (TAX_RATES_2025.USN_INCOME_EXPENSE / 100);
  const minTaxYearly = totalIncomeForYear * (TAX_RATES_2025.USN_MIN_TAX / 100);
  const finalTaxToPay = Math.max(yearlyGrossTax, minTaxYearly);
  const isMinTaxApplied = minTaxYearly > yearlyGrossTax;

  const totalFiscalLoad = finalTaxToPay + totalYearlyContributions;
  const effectiveRate = totalIncomeForYear > 0 ? (totalFiscalLoad / totalIncomeForYear) * 100 : 0;

  const schedule: PaymentScheduleItem[] = [
    { date: '28.04.2025', description: 'Авансовый платеж УСН (15%) за 1 квартал', amount: quarterResults[0].advancePayment, type: 'advance', status: 'upcoming' },
    { date: '28.07.2025', description: 'Авансовый платеж УСН (15%) за 2 квартал', amount: quarterResults[1].advancePayment, type: 'advance', status: 'upcoming' },
    { date: '28.10.2025', description: 'Авансовый платеж УСН (15%) за 3 квартал', amount: quarterResults[2].advancePayment, type: 'advance', status: 'upcoming' },
    { date: '31.12.2025', description: 'Фиксированные страховые взносы ИП', amount: fixed, type: 'contribution', status: 'upcoming' },
    { date: '28.04.2026', description: isMinTaxApplied ? 'Минимальный налог УСН (1%) за 2025 год' : 'Итоговый налог УСН (15%) за 2025 год', amount: quarterResults[3].advancePayment, type: 'tax', status: 'upcoming' },
    { date: '01.07.2026', description: 'Дополнительный взнос 1% (доход > 300к)', amount: additional, type: 'contribution', status: 'upcoming' },
  ];

  return {
    quarterResults,
    totalIncome: totalIncomeForYear,
    totalExpenses: totalExpensesExclContr,
    taxBase: yearlyTaxBase,
    calculatedTax: yearlyGrossTax,
    fixedContributions: fixed,
    additionalPension: additional,
    totalContributions: totalYearlyContributions,
    taxDeduction: 0,
    taxToPay: finalTaxToPay,
    totalPayments: totalFiscalLoad,
    effectiveRate,
    minTax: minTaxYearly,
    useMinTax: isMinTaxApplied,
    paymentSchedule: schedule.filter(item => item.amount > 0)
  };
}
