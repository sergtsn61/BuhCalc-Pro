'use client';

/**
 * @fileOverview Математическое ядро для расчета налогов ИП.
 * Реализует логику УСН 6% (Доходы) с учетом вычета страховых взносов.
 */

import { IPCalculationInput, IPCalculationResult, QuarterResult, PaymentScheduleItem } from '@/types/calculations';
import { TAX_RATES_2025 } from '@/utils/tax/constants';

export function calculateIPUSN6(input: IPCalculationInput): IPCalculationResult {
  const { quarters, hasEmployees } = input;
  
  // 1. Считаем страховые взносы за весь год (база для вычета)
  const totalIncomeForYear = quarters.reduce((sum, q) => sum + q.income, 0);
  const fixedPart = TAX_RATES_2025.IP_FIXED_2025;
  const additionalPart = Math.max(0, (totalIncomeForYear - TAX_RATES_2025.IP_INCOME_THRESHOLD) * (TAX_RATES_2025.IP_ADDITIONAL_PENSION_RATE / 100));
  const finalAdditionalPart = Math.min(additionalPart, TAX_RATES_2025.IP_ADDITIONAL_PENSION_MAX);
  const totalYearlyContributions = fixedPart + finalAdditionalPart;

  // 2. Поквартальный расчет нарастающим итогом
  let cumulativeIncome = 0;
  let cumulativeNetTaxPaid = 0;
  let totalDeductionApplied = 0;

  const quarterResults: QuarterResult[] = quarters.map((q) => {
    cumulativeIncome += q.income;
    
    // Налог "грязными" (до вычета) на текущий момент
    const grossTaxCumulative = cumulativeIncome * (TAX_RATES_2025.USN_INCOME / 100);
    
    // Лимит вычета: 50% для работодателей, 100% для ИП-одиночек
    const deductionLimitMultiplier = hasEmployees ? 0.5 : 1.0;
    
    // В 2024-2025 взносы можно вычитать по мере начисления (не дожидаясь оплаты)
    // Но вычет не может превышать начисленный налог (с учетом лимита 50/100%)
    const maxDeductionAtThisPoint = Math.min(
      grossTaxCumulative * deductionLimitMultiplier,
      totalYearlyContributions
    );

    // Чистый налог к уплате (нарастающим итогом)
    const netTaxCumulative = Math.max(0, grossTaxCumulative - maxDeductionAtThisPoint);
    
    // Аванс за текущий квартал = Текущий чистый налог - Уже начисленные авансы
    const currentAdvance = Math.max(0, netTaxCumulative - cumulativeNetTaxPaid);
    
    cumulativeNetTaxPaid += currentAdvance;
    totalDeductionApplied = maxDeductionAtThisPoint;

    return {
      quarter: q.quarter,
      income: q.income,
      expenses: q.expenses,
      taxBase: cumulativeIncome,
      calculatedTax: currentAdvance,
      deduction: maxDeductionAtThisPoint,
      advancePayment: currentAdvance,
      cumulativeIncome,
      cumulativeTax: netTaxCumulative
    };
  });

  // 3. Формирование итогового результата
  const totalGrossTax = totalIncomeForYear * (TAX_RATES_2025.USN_INCOME / 100);
  const taxToPay = quarterResults[3].cumulativeTax;
  const totalPayments = taxToPay + totalYearlyContributions;
  const effectiveRate = totalIncomeForYear > 0 ? (totalPayments / totalIncomeForYear) * 100 : 0;

  // 4. График платежей
  const schedule: PaymentScheduleItem[] = [
    { date: '28.04.2025', description: 'Аванс УСН за 1 квартал', amount: quarterResults[0].advancePayment, type: 'advance', status: 'upcoming' },
    { date: '28.07.2025', description: 'Аванс УСН за 2 квартал', amount: quarterResults[1].advancePayment, type: 'advance', status: 'upcoming' },
    { date: '28.10.2025', description: 'Аванс УСН за 3 квартал', amount: quarterResults[2].advancePayment, type: 'advance', status: 'upcoming' },
    { date: '31.12.2025', description: 'Фикс. взносы (крайний срок)', amount: fixedPart, type: 'contribution', status: 'upcoming' },
    { date: '28.04.2026', description: 'Налог за год (итоговый добор)', amount: quarterResults[3].advancePayment, type: 'tax', status: 'upcoming' },
    { date: '01.07.2026', description: 'Доп. взнос 1% свыше 300к', amount: finalAdditionalPart, type: 'contribution', status: 'upcoming' },
  ];

  return {
    quarterResults,
    totalIncome: totalIncomeForYear,
    totalExpenses: quarters.reduce((s, q) => s + q.expenses, 0),
    taxBase: totalIncomeForYear,
    calculatedTax: totalGrossTax,
    fixedContributions: fixedPart,
    additionalPension: finalAdditionalPart,
    totalContributions: totalYearlyContributions,
    taxDeduction: totalDeductionApplied,
    taxToPay: taxToPay,
    totalPayments: totalPayments,
    effectiveRate,
    paymentSchedule: schedule.filter(s => s.amount > 0)
  };
}
