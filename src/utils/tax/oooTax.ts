'use client';

/**
 * @fileOverview Математическое ядро для расчета налогов ООО на УСН.
 * Учитывает зарплатные налоги, взносы МСП и кумулятивный расчет УСН.
 */

import { OOOUSNCalculationInput, OOOUSNResult, QuarterAdvance, PaymentScheduleItem } from '@/types/calculations';
import { TAX_RATES_2025 } from '@/utils/tax/constants';

/**
 * Расчет налогов и взносов с ФОТ
 */
export function calculateSalaryTaxes(salaryFund: number, isSmallBusiness: boolean) {
  const ndfl = salaryFund * (TAX_RATES_2025.NDFL_STANDARD / 100);
  
  let contributions = 0;
  if (isSmallBusiness) {
    // Упрощенный расчет МСП: 30% с суммы до МРОТ, 15% с превышения
    // Для простоты квартального расчета берем МРОТ * 3 месяца
    const quarterlyMrot = TAX_RATES_2025.MROT_2025 * 3;
    if (salaryFund <= quarterlyMrot) {
      contributions = salaryFund * 0.3;
    } else {
      contributions = (quarterlyMrot * 0.3) + ((salaryFund - quarterlyMrot) * 0.15);
    }
  } else {
    contributions = salaryFund * 0.3;
  }

  // Добавляем травматизм (базовый 0.2%)
  contributions += salaryFund * 0.002;

  return { ndfl, contributions };
}

/**
 * Основной расчет ООО на УСН
 */
export function calculateOOOUSN(input: OOOUSNCalculationInput): OOOUSNResult {
  const { taxSystem, quarters, isSmallBusiness, year } = input;
  
  let cumulativeIncome = 0;
  let cumulativeExpenses = 0;
  let cumulativeSalary = 0;
  let cumulativeNDFL = 0;
  let cumulativeContributions = 0;
  let cumulativeAdvancesPaid = 0;

  const quarterAdvances: QuarterAdvance[] = [1, 2, 3, 4].map((qNum) => {
    const q = quarters.find(item => item.quarter === qNum) || { 
      quarter: qNum as any, 
      income: 0, 
      expenses: 0, 
      salaryFund: 0, 
      paidContributions: 0, 
      paidTaxAdvance: 0 
    };

    const salaryTaxes = calculateSalaryTaxes(q.salaryFund, isSmallBusiness);
    
    cumulativeIncome += q.income;
    cumulativeSalary += q.salaryFund;
    cumulativeNDFL += salaryTaxes.ndfl;
    cumulativeContributions += salaryTaxes.contributions;

    let taxBase = 0;
    let grossTaxCumulative = 0;
    let deductionCumulative = 0;

    if (taxSystem === 'usn-6') {
      taxBase = cumulativeIncome;
      grossTaxCumulative = taxBase * (TAX_RATES_2025.USN_INCOME / 100);
      // Вычет для ООО: максимум 50% от налога
      deductionCumulative = Math.min(grossTaxCumulative * 0.5, cumulativeContributions);
    } else {
      // На УСН 15% взносы идут в расходы
      cumulativeExpenses += q.expenses + salaryTaxes.contributions + q.salaryFund;
      taxBase = Math.max(0, cumulativeIncome - cumulativeExpenses);
      grossTaxCumulative = taxBase * (TAX_RATES_2025.USN_INCOME_EXPENSE / 100);
    }

    const netTaxCumulative = Math.max(0, grossTaxCumulative - deductionCumulative);
    const advanceToPay = Math.max(0, netTaxCumulative - cumulativeAdvancesPaid);
    
    cumulativeAdvancesPaid += advanceToPay;

    return {
      quarter: qNum as 1|2|3|4,
      cumulativeIncome,
      cumulativeTax: netTaxCumulative,
      cumulativeDeduction: deductionCumulative,
      cumulativePaidAdvance: cumulativeAdvancesPaid - advanceToPay,
      advanceToPay
    };
  });

  const totalIncome = quarterAdvances[3].cumulativeIncome;
  const totalSalary = cumulativeSalary;
  const totalNDFL = cumulativeNDFL;
  const totalContributions = cumulativeContributions;
  const usnTax = quarterAdvances[3].cumulativeTax;

  // Проверка минимального налога для УСН 15%
  let minTax = 0;
  let useMinTax = false;
  let finalUsnTax = usnTax;

  if (taxSystem === 'usn-15') {
    minTax = totalIncome * 0.01;
    if (usnTax < minTax) {
      useMinTax = true;
      finalUsnTax = minTax;
    }
  }

  const totalTaxBurden = finalUsnTax + totalNDFL + totalContributions;
  const effectiveRate = totalIncome > 0 ? (totalTaxBurden / totalIncome) * 100 : 0;

  const schedule: PaymentScheduleItem[] = [];
  [1, 2, 3, 4].forEach(q => {
    const adv = quarterAdvances[q-1].advanceToPay;
    if (adv > 0) {
      const date = q === 4 ? `28.03.${year + 1}` : `28.${(q * 3 + 1).toString().padStart(2, '0')}.${year}`;
      schedule.push({
        date,
        description: `Аванс УСН (${q} кв)`,
        amount: adv,
        type: q === 4 ? 'tax' : 'advance',
        status: 'upcoming'
      });
    }
  });

  return {
    totalIncome,
    totalExpenses: cumulativeExpenses,
    taxBase: quarterAdvances[3].cumulativeIncome,
    calculatedTax: quarterAdvances[3].cumulativeTax,
    totalSalary,
    totalNDFL,
    totalContributions,
    totalSalaryExpenses: totalSalary + totalContributions,
    maxDeduction: quarterAdvances[3].cumulativeTax * 0.5,
    actualDeduction: quarterAdvances[3].cumulativeDeduction,
    usnTax: finalUsnTax,
    minTax: taxSystem === 'usn-15' ? minTax : undefined,
    useMinTax,
    totalPayments: totalTaxBurden,
    quarterAdvances,
    effectiveRate,
    totalTaxBurden,
    taxBurdenPercent: effectiveRate,
    paymentSchedule: schedule.sort((a, b) => a.date.localeCompare(b.date))
  };
}
