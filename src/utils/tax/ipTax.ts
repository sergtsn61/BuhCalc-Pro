'use client';

/**
 * @fileOverview Математическое ядро для расчета налогов ИП.
 * Реализует логику УСН 6% (Доходы) и УСН 15% (Доходы минус Расходы).
 */

import { IPCalculationInput, IPCalculationResult, QuarterResult, PaymentScheduleItem } from '@/types/calculations';
import { TAX_RATES_2025 } from '@/utils/tax/constants';

/**
 * Расчет УСН 6% (Доходы)
 */
export function calculateIPUSN6(input: IPCalculationInput): IPCalculationResult {
  const { quarters, hasEmployees } = input;
  
  const totalIncomeForYear = quarters.reduce((sum, q) => sum + q.income, 0);
  const fixedPart = TAX_RATES_2025.IP_FIXED_2025;
  const additionalPart = Math.max(
    0, 
    (totalIncomeForYear - TAX_RATES_2025.IP_INCOME_THRESHOLD) * (TAX_RATES_2025.IP_ADDITIONAL_PENSION_RATE / 100)
  );
  const finalAdditionalPart = Math.min(additionalPart, TAX_RATES_2025.IP_ADDITIONAL_PENSION_MAX);
  const totalYearlyContributions = fixedPart + finalAdditionalPart;

  let cumulativeIncome = 0;
  let cumulativeNetTaxPaidSoFar = 0;
  let totalDeductionApplied = 0;

  const quarterResults: QuarterResult[] = quarters.map((q) => {
    cumulativeIncome += q.income;
    const grossTaxCumulative = cumulativeIncome * (TAX_RATES_2025.USN_INCOME / 100);
    const deductionLimitMultiplier = hasEmployees ? 0.5 : 1.0;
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
    { date: '31.12.2025', description: 'Фиксированные страховые взносы ИП', amount: fixedPart, type: 'contribution', status: 'upcoming' },
    { date: '28.04.2026', description: 'Итоговый налог УСН за 2025 год', amount: quarterResults[3].advancePayment, type: 'tax', status: 'upcoming' },
    { date: '01.07.2026', description: 'Дополнительный взнос 1% (доход > 300к)', amount: finalAdditionalPart, type: 'contribution', status: 'upcoming' },
  ];

  return {
    quarterResults,
    totalIncome: totalIncomeForYear,
    totalExpenses: quarters.reduce((sum, q) => sum + q.expenses, 0),
    taxBase: totalIncomeForYear,
    calculatedTax: totalGrossTax,
    fixedContributions: fixedPart,
    additionalPension: finalAdditionalPart,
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
  const fixedPart = TAX_RATES_2025.IP_FIXED_2025;
  const additionalPart = Math.max(
    0, 
    (totalIncomeForYear - TAX_RATES_2025.IP_INCOME_THRESHOLD) * (TAX_RATES_2025.IP_ADDITIONAL_PENSION_RATE / 100)
  );
  const finalAdditionalPart = Math.min(additionalPart, TAX_RATES_2025.IP_ADDITIONAL_PENSION_MAX);
  const totalYearlyContributions = fixedPart + finalAdditionalPart;

  let cumulativeIncome = 0;
  let cumulativeExpenses = 0;
  let cumulativeNetTaxPaidSoFar = 0;

  const quarterResults: QuarterResult[] = quarters.map((q) => {
    cumulativeIncome += q.income;
    // На УСН 15% взносы ИП входят в расходы. Добавляем их пропорционально для расчета базы.
    // В реальности они учитываются в момент оплаты, здесь мы распределяем годовую сумму.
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
      deduction: 0, // На УСН 15% вычета нет, взносы в расходах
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
    { date: '31.12.2025', description: 'Фиксированные страховые взносы ИП', amount: fixedPart, type: 'contribution', status: 'upcoming' },
    { date: '28.04.2026', description: isMinTaxApplied ? 'Минимальный налог УСН (1%) за 2025 год' : 'Итоговый налог УСН (15%) за 2025 год', amount: quarterResults[3].advancePayment, type: 'tax', status: 'upcoming' },
    { date: '01.07.2026', description: 'Дополнительный взнос 1% (доход > 300к)', amount: finalAdditionalPart, type: 'contribution', status: 'upcoming' },
  ];

  return {
    quarterResults,
    totalIncome: totalIncomeForYear,
    totalExpenses: quarters.reduce((sum, q) => sum + q.expenses, 0),
    taxBase: yearlyTaxBase,
    calculatedTax: yearlyGrossTax,
    fixedContributions: fixedPart,
    additionalPension: finalAdditionalPart,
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
