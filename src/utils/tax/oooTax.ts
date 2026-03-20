'use client';

import { OOOUSNCalculationInput, OOOUSNResult, QuarterAdvance, PaymentScheduleItem } from '@/types/calculations';
import { TAX_RATES_2025 } from '@/utils/tax/constants';
import { calculateSalaryTaxes } from './contributions';

/**
 * Интегральный расчет ООО на УСН (2025)
 * Реализует логику нарастающего итога, вычетов и лимитов.
 */
export function calculateOOOUSN(input: OOOUSNCalculationInput): OOOUSNResult {
  const { quarters, isSmallBusiness, year, employees, taxSystem } = input;
  
  // 1. Расчет ФОТ за месяц (сумма всех активных сотрудников)
  const monthlySalaryResults = employees
    .filter(e => e.isActive)
    .map(e => calculateSalaryTaxes(e.salary, 0, isSmallBusiness));

  const monthlyGrossSalary = employees
    .filter(e => e.isActive)
    .reduce((sum, e) => sum + e.salary, 0);

  const monthlyNDFL = monthlySalaryResults.reduce((sum, r) => sum + r.ndfl, 0);
  const monthlyContributions = monthlySalaryResults.reduce((sum, r) => sum + r.contributions + r.accidentInsurance, 0);

  // Накопительные переменные для нарастающего итога
  let cumulativeIncome = 0;
  let cumulativeOperatingExpenses = 0; // расходы без ФОТ и взносов
  let cumulativeSalaryExpenses = 0; // начисленная з/п (gross)
  let cumulativeContributionsPaid = 0; // уплаченные взносы
  let cumulativeAdvancesPaid = 0;

  const quarterAdvances: QuarterAdvance[] = [1, 2, 3, 4].map((qNum) => {
    const qData = quarters.find(item => item.quarter === qNum) || { 
      quarter: qNum as any, income: 0, expenses: 0, salaryFund: 0, paidContributions: 0, paidTaxAdvance: 0 
    };

    // Данные за конкретный квартал (3 месяца)
    const qIncome = qData.income;
    const qOperatingExpenses = qData.expenses;
    const qSalaryGross = monthlyGrossSalary * 3;
    const qContributions = monthlyContributions * 3;

    // Обновляем нарастающий итог
    cumulativeIncome += qIncome;
    cumulativeOperatingExpenses += qOperatingExpenses;
    cumulativeSalaryExpenses += qSalaryGross;
    cumulativeContributionsPaid += qContributions;

    // Определение ставки (с учетом лимитов 2025)
    // Лимит для перехода на повышенную ставку ~199 млн
    const isIncreased = cumulativeIncome > 199350000 || employees.length > 100;
    const rate = isIncreased 
      ? (taxSystem === 'usn-6' ? 0.08 : 0.20) 
      : (taxSystem === 'usn-6' ? 0.06 : 0.15);
    
    let netTaxCumulative = 0;
    let actualDeductionCumulative = 0;

    if (taxSystem === 'usn-6') {
      const grossTaxCumulative = cumulativeIncome * rate;
      // Для ООО вычет взносов ограничен 50% от начисленного налога
      const maxDeduction = grossTaxCumulative * 0.5;
      actualDeductionCumulative = Math.min(maxDeduction, cumulativeContributionsPaid);
      netTaxCumulative = Math.max(0, grossTaxCumulative - actualDeductionCumulative);
    } else {
      // УСН 15%: Расходы включают операционные затраты + ФОТ + Взносы
      const totalExpensesCumulative = cumulativeOperatingExpenses + cumulativeSalaryExpenses + cumulativeContributionsPaid;
      const base = Math.max(0, cumulativeIncome - totalExpensesCumulative);
      const calculatedTax = base * rate;
      
      // Минимальный налог (1% от доходов)
      const minTax = cumulativeIncome * 0.01;
      netTaxCumulative = Math.max(calculatedTax, minTax);
    }

    const advanceToPay = Math.max(0, netTaxCumulative - cumulativeAdvancesPaid);
    cumulativeAdvancesPaid += advanceToPay;

    return {
      quarter: qNum as 1|2|3|4,
      cumulativeIncome,
      cumulativeTax: netTaxCumulative,
      cumulativeDeduction: actualDeductionCumulative,
      cumulativePaidAdvance: cumulativeAdvancesPaid - advanceToPay,
      advanceToPay
    };
  });

  const lastResult = quarterAdvances[3];
  const totalIncome = lastResult.cumulativeIncome;
  const totalSalary = monthlyGrossSalary * 12;
  const totalNDFL = monthlyNDFL * 12;
  const totalContributions = monthlyContributions * 12;
  const totalSalaryCost = totalSalary + totalContributions;
  
  // Общие расходы (Оп. расходы + ФОТ + Взносы)
  const totalAllExpenses = cumulativeOperatingExpenses + totalSalaryCost;

  // Итоговая фискальная нагрузка (УСН + НДФЛ + Взносы)
  const totalTaxBurden = lastResult.cumulativeTax + totalNDFL + totalContributions;

  // Календарь платежей
  const schedule: PaymentScheduleItem[] = [];
  quarterAdvances.forEach(adv => {
    if (adv.advanceToPay > 0) {
      schedule.push({
        date: adv.quarter === 4 ? `28.03.${year + 1}` : `28.${(adv.quarter * 3 + 1).toString().padStart(2, '0')}.${year}`,
        description: adv.quarter === 4 ? `Итоговый налог УСН ООО за ${year}г.` : `Авансовый платеж УСН (${adv.quarter} кв)`,
        amount: adv.advanceToPay,
        type: adv.quarter === 4 ? 'tax' : 'advance',
        status: 'upcoming'
      });
    }
  });

  return {
    totalIncome,
    totalExpenses: cumulativeOperatingExpenses,
    taxBase: taxSystem === 'usn-6' ? totalIncome : Math.max(0, totalIncome - totalAllExpenses),
    calculatedTax: lastResult.cumulativeTax + lastResult.cumulativeDeduction,
    totalSalary,
    totalNDFL,
    totalContributions,
    totalSalaryExpenses: totalSalaryCost,
    maxDeduction: (lastResult.cumulativeTax + lastResult.cumulativeDeduction) * 0.5,
    actualDeduction: lastResult.cumulativeDeduction,
    usnTax: lastResult.cumulativeTax,
    totalPayments: totalTaxBurden,
    quarterAdvances,
    effectiveRate: totalIncome > 0 ? (totalTaxBurden / totalIncome) * 100 : 0,
    totalTaxBurden,
    taxBurdenPercent: totalIncome > 0 ? (totalTaxBurden / totalIncome) * 100 : 0,
    paymentSchedule: schedule.sort((a,b) => a.date.localeCompare(b.date))
  };
}
