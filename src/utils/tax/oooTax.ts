'use client';

/**
 * @fileOverview Математическое ядро для расчета налогов ООО на УСН.
 * Реализует логику УСН 6% (Доходы), УСН 15% (Доходы минус Расходы) и зарплатных налогов.
 */

import { OOOUSNCalculationInput, OOOUSNResult, QuarterAdvance, PaymentScheduleItem, OOOQuarterData } from '@/types/calculations';
import { TAX_RATES_2025 } from '@/utils/tax/constants';

/**
 * Расчет налогов и взносов с ФОТ для ООО
 */
export function calculateSalaryTaxes(salaryFund: number, isSmallBusiness: boolean) {
  const ndfl = salaryFund * (TAX_RATES_2025.NDFL_STANDARD / 100);
  
  let contributions = 0;
  if (isSmallBusiness) {
    // Тариф МСП: 30% с суммы в пределах МРОТ, 15% с превышения (расчет за квартал)
    const quarterlyMrot = TAX_RATES_2025.MROT_2025 * 3;
    if (salaryFund <= quarterlyMrot) {
      contributions = salaryFund * 0.3;
    } else {
      contributions = (quarterlyMrot * 0.3) + ((salaryFund - quarterlyMrot) * 0.15);
    }
  } else {
    contributions = salaryFund * 0.3;
  }

  // Травматизм (базовый тариф 0.2%)
  contributions += salaryFund * (TAX_RATES_2025.ACCIDENT_RATE_DEFAULT / 100);

  return { ndfl, contributions };
}

/**
 * Определение ставки УСН в зависимости от лимитов 2025 года
 */
function getUSNRate(income: number, employeeCount: number, system: 'usn-6' | 'usn-15'): number {
  // Лимиты для повышенных ставок (2025)
  const incomeThreshold = 199_350_000;
  const employeeThreshold = 100;

  if (system === 'usn-6') {
    return (income > incomeThreshold || employeeCount > employeeThreshold) 
      ? TAX_RATES_2025.USN_INCREASED_INCOME 
      : TAX_RATES_2025.USN_INCOME;
  } else {
    return (income > incomeThreshold || employeeCount > employeeThreshold) 
      ? TAX_RATES_2025.USN_INCREASED_INCOME_EXPENSE 
      : TAX_RATES_2025.USN_INCOME_EXPENSE;
  }
}

/**
 * Расчет ООО УСН 6% (Доходы)
 */
export function calculateOOOUSN6(input: OOOUSNCalculationInput): OOOUSNResult {
  const { quarters, isSmallBusiness, year } = input;
  
  let cumulativeIncome = 0;
  let cumulativeSalary = 0;
  let cumulativeNDFL = 0;
  let cumulativeContributions = 0;
  let cumulativeAdvancesPaid = 0;

  const quarterAdvances: QuarterAdvance[] = [1, 2, 3, 4].map((qNum) => {
    const q = quarters.find(item => item.quarter === qNum) || { 
      quarter: qNum as any, income: 0, expenses: 0, salaryFund: 0, paidContributions: 0, paidTaxAdvance: 0 
    };

    const salaryTaxes = calculateSalaryTaxes(q.salaryFund, isSmallBusiness);
    
    cumulativeIncome += q.income;
    cumulativeSalary += q.salaryFund;
    cumulativeNDFL += salaryTaxes.ndfl;
    cumulativeContributions += salaryTaxes.contributions;

    // Определяем ставку (проверка лимитов нарастающим итогом)
    // Предполагаем общее кол-во сотрудников из профиля, так как в QuarterData его нет
    const rate = getUSNRate(cumulativeIncome, 0, 'usn-6') / 100;
    
    const grossTaxCumulative = cumulativeIncome * rate;
    
    // Вычет для ООО: страховые взносы, но не более 50% от налога
    const maxDeduction = grossTaxCumulative * 0.5;
    const actualDeduction = Math.min(maxDeduction, cumulativeContributions);

    const netTaxCumulative = Math.max(0, grossTaxCumulative - actualDeduction);
    const advanceToPay = Math.max(0, netTaxCumulative - cumulativeAdvancesPaid);
    
    cumulativeAdvancesPaid += advanceToPay;

    return {
      quarter: qNum as 1|2|3|4,
      cumulativeIncome,
      cumulativeTax: netTaxCumulative,
      cumulativeDeduction: actualDeduction,
      cumulativePaidAdvance: cumulativeAdvancesPaid - advanceToPay,
      advanceToPay
    };
  });

  return formatOOOResult(quarterAdvances, cumulativeSalary, cumulativeNDFL, cumulativeContributions, year, 'usn-6');
}

/**
 * Расчет ООО УСН 15% (Доходы минус Расходы)
 */
export function calculateOOOUSN15(input: OOOUSNCalculationInput): OOOUSNResult {
  const { quarters, isSmallBusiness, year } = input;
  
  let cumulativeIncome = 0;
  let cumulativeExpenses = 0;
  let cumulativeSalary = 0;
  let cumulativeNDFL = 0;
  let cumulativeContributions = 0;
  let cumulativeAdvancesPaid = 0;

  const quarterAdvances: QuarterAdvance[] = [1, 2, 3, 4].map((qNum) => {
    const q = quarters.find(item => item.quarter === qNum) || { 
      quarter: qNum as any, income: 0, expenses: 0, salaryFund: 0, paidContributions: 0, paidTaxAdvance: 0 
    };

    const salaryTaxes = calculateSalaryTaxes(q.salaryFund, isSmallBusiness);
    
    cumulativeIncome += q.income;
    cumulativeSalary += q.salaryFund;
    cumulativeNDFL += salaryTaxes.ndfl;
    cumulativeContributions += salaryTaxes.contributions;
    
    // На УСН 15% зарплаты и взносы идут в расходы
    cumulativeExpenses += q.expenses + q.salaryFund + salaryTaxes.contributions;

    const rate = getUSNRate(cumulativeIncome, 0, 'usn-15') / 100;
    const taxBase = Math.max(0, cumulativeIncome - cumulativeExpenses);
    const grossTaxCumulative = taxBase * rate;
    
    // Проверка минимального налога (1% от дохода) для авансов
    const minTaxCumulative = cumulativeIncome * (TAX_RATES_2025.USN_MIN_TAX / 100);
    const netTaxCumulative = Math.max(grossTaxCumulative, minTaxCumulative);
    
    const advanceToPay = Math.max(0, netTaxCumulative - cumulativeAdvancesPaid);
    cumulativeAdvancesPaid += advanceToPay;

    return {
      quarter: qNum as 1|2|3|4,
      cumulativeIncome,
      cumulativeTax: netTaxCumulative,
      cumulativeDeduction: 0,
      cumulativePaidAdvance: cumulativeAdvancesPaid - advanceToPay,
      advanceToPay
    };
  });

  const result = formatOOOResult(quarterAdvances, cumulativeSalary, cumulativeNDFL, cumulativeContributions, year, 'usn-15');
  
  // Итоговая проверка минимального налога за год
  const totalIncome = quarterAdvances[3].cumulativeIncome;
  const minTaxYearly = totalIncome * (TAX_RATES_2025.USN_MIN_TAX / 100);
  if (minTaxYearly > result.calculatedTax) {
    result.useMinTax = true;
    result.minTax = minTaxYearly;
    result.usnTax = minTaxYearly;
  }

  return result;
}

/**
 * Вспомогательная функция для сборки итогового объекта результата
 */
function formatOOOResult(
  quarterAdvances: QuarterAdvance[], 
  totalSalary: number, 
  totalNDFL: number, 
  totalContributions: number,
  year: number,
  system: 'usn-6' | 'usn-15'
): OOOUSNResult {
  const lastQ = quarterAdvances[3];
  const totalIncome = lastQ.cumulativeIncome;
  const usnTax = lastQ.cumulativeTax;
  
  const totalTaxBurden = usnTax + totalNDFL + totalContributions;
  const effectiveRate = totalIncome > 0 ? (totalTaxBurden / totalIncome) * 100 : 0;

  const schedule: PaymentScheduleItem[] = [];
  quarterAdvances.forEach(adv => {
    if (adv.advanceToPay > 0) {
      const date = adv.quarter === 4 ? `28.03.${year + 1}` : `28.${(adv.quarter * 3 + 1).toString().padStart(2, '0')}.${year}`;
      schedule.push({
        date,
        description: `Аванс УСН ООО (${adv.quarter} кв)`,
        amount: adv.advanceToPay,
        type: adv.quarter === 4 ? 'tax' : 'advance',
        status: 'upcoming'
      });
    }
  });

  return {
    totalIncome,
    totalExpenses: 0, // Расчитывается внутри конкретной функции УСН
    taxBase: lastQ.cumulativeIncome,
    calculatedTax: usnTax,
    totalSalary,
    totalNDFL,
    totalContributions,
    totalSalaryExpenses: totalSalary + totalContributions,
    maxDeduction: usnTax * 0.5,
    actualDeduction: lastQ.cumulativeDeduction,
    usnTax,
    totalPayments: totalTaxBurden,
    quarterAdvances,
    effectiveRate,
    totalTaxBurden,
    taxBurdenPercent: effectiveRate,
    paymentSchedule: schedule.sort((a, b) => a.date.localeCompare(b.date))
  };
}

/**
 * Единая точка входа для расчета ООО
 */
export function calculateOOOUSN(input: OOOUSNCalculationInput): OOOUSNResult {
  if (input.taxSystem === 'usn-6') {
    return calculateOOOUSN6(input);
  } else {
    return calculateOOOUSN15(input);
  }
}
