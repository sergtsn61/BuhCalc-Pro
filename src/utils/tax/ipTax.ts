'use client';

/**
 * @fileOverview Математическое ядро для расчета налогов ИП.
 * Реализует логику УСН 6% (Доходы) в соответствии с алгоритмом кумулятивного расчета.
 */

import { IPCalculationInput, IPCalculationResult, QuarterResult, PaymentScheduleItem } from '@/types/calculations';
import { TAX_RATES_2025 } from '@/utils/tax/constants';

export function calculateIPUSN6(input: IPCalculationInput): IPCalculationResult {
  const { quarters, hasEmployees } = input;
  
  // 1. Считаем страховые взносы за весь год (база для вычета)
  // В 2024-2025 годах взносы на УСН "Доходы" уменьшают налог по мере начисления за год
  const totalIncomeForYear = quarters.reduce((sum, q) => sum + q.income, 0);
  
  // Фиксированные взносы
  const fixedPart = TAX_RATES_2025.IP_FIXED_2025;
  
  // Дополнительный взнос 1% с превышения 300 000 руб.
  const additionalPart = Math.max(
    0, 
    (totalIncomeForYear - TAX_RATES_2025.IP_INCOME_THRESHOLD) * (TAX_RATES_2025.IP_ADDITIONAL_PENSION_RATE / 100)
  );
  
  // Ограничение максимального доп. взноса
  const finalAdditionalPart = Math.min(additionalPart, TAX_RATES_2025.IP_ADDITIONAL_PENSION_MAX);
  
  // Итого взносов за год
  const totalYearlyContributions = fixedPart + finalAdditionalPart;

  // 2. Поквартальный расчет нарастающим итогом
  let cumulativeIncome = 0;
  let cumulativeNetTaxPaidSoFar = 0;
  let totalDeductionApplied = 0;

  const quarterResults: QuarterResult[] = quarters.map((q) => {
    cumulativeIncome += q.income;
    
    // Налог "брутто" (до вычета) нарастающим итогом
    const grossTaxCumulative = cumulativeIncome * (TAX_RATES_2025.USN_INCOME / 100);
    
    // Лимит вычета: 50% для ИП с сотрудниками, 100% для ИП без сотрудников
    const deductionLimitMultiplier = hasEmployees ? 0.5 : 1.0;
    
    // Максимально возможный вычет на текущий момент (не может превышать годовые взносы)
    // Налоговый кодекс позволяет уменьшать авансы на всю сумму годовых взносов ИП "за себя" сразу
    const maxDeductionAtThisPoint = Math.min(
      grossTaxCumulative * deductionLimitMultiplier,
      totalYearlyContributions
    );

    // Чистый налог к уплате (нарастающим итогом)
    const netTaxCumulative = Math.max(0, grossTaxCumulative - maxDeductionAtThisPoint);
    
    // Аванс за текущий квартал = Текущий чистый налог - Уже начисленные авансы за прошлые периоды
    const currentAdvanceToPay = Math.max(0, netTaxCumulative - cumulativeNetTaxPaidSoFar);
    
    // Обновляем счетчики
    cumulativeNetTaxPaidSoFar += currentAdvanceToPay;
    totalDeductionApplied = maxDeductionAtThisPoint;

    return {
      quarter: q.quarter,
      income: q.income,
      expenses: q.expenses,
      taxBase: cumulativeIncome,
      calculatedTax: grossTaxCumulative, // Накопленный налог до вычетов
      deduction: maxDeductionAtThisPoint, // Примененный вычет нарастающим итогом
      advancePayment: currentAdvanceToPay, // Сумма к оплате в этом квартале
      cumulativeIncome,
      cumulativeTax: netTaxCumulative // Чистый налог нарастающим итогом
    };
  });

  // 3. Формирование итогового результата
  const totalGrossTax = totalIncomeForYear * (TAX_RATES_2025.USN_INCOME / 100);
  const finalTaxToPay = quarterResults[3].cumulativeTax;
  const totalFiscalLoad = finalTaxToPay + totalYearlyContributions;
  const effectiveRate = totalIncomeForYear > 0 ? (totalFiscalLoad / totalIncomeForYear) * 100 : 0;

  // 4. Календарь платежей (на 2025 год)
  const schedule: PaymentScheduleItem[] = [
    { 
      date: '28.04.2025', 
      description: 'Авансовый платеж УСН за 1 квартал', 
      amount: quarterResults[0].advancePayment, 
      type: 'advance', 
      status: 'upcoming' 
    },
    { 
      date: '28.07.2025', 
      description: 'Авансовый платеж УСН за 2 квартал', 
      amount: quarterResults[1].advancePayment, 
      type: 'advance', 
      status: 'upcoming' 
    },
    { 
      date: '28.10.2025', 
      description: 'Авансовый платеж УСН за 3 квартал', 
      amount: quarterResults[2].advancePayment, 
      type: 'advance', 
      status: 'upcoming' 
    },
    { 
      date: '31.12.2025', 
      description: 'Фиксированные страховые взносы ИП (крайний срок)', 
      amount: fixedPart, 
      type: 'contribution', 
      status: 'upcoming' 
    },
    { 
      date: '28.04.2026', 
      description: 'Итоговый налог УСН за 2025 год', 
      amount: quarterResults[3].advancePayment, 
      type: 'tax', 
      status: 'upcoming' 
    },
    { 
      date: '01.07.2026', 
      description: 'Дополнительный взнос 1% (доход свыше 300к)', 
      amount: finalAdditionalPart, 
      type: 'contribution', 
      status: 'upcoming' 
    },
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
