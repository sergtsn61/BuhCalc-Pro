'use client';

import { OOOUSNCalculationInput, OOOUSNResult, QuarterAdvance, PaymentScheduleItem } from '@/types/calculations';
import { TAX_RATES_2025 } from '@/utils/tax/constants';
import { calculateSalaryTaxes } from './contributions';

/**
 * Интегральный расчет ООО на УСН
 */
export function calculateOOOUSN(input: OOOUSNCalculationInput): OOOUSNResult {
  const { quarters, isSmallBusiness, year, employees, taxSystem } = input;
  
  // 1. Считаем ФОТ за месяц (сумма всех сотрудников)
  const monthlySalaryResults = employees.filter(e => e.isActive).map(e => calculateSalaryTaxes(e.salary, 0, isSmallBusiness));
  const monthlySalaryFund = employees.filter(e => e.isActive).reduce((sum, e) => sum + e.salary, 0);
  const monthlyNDFL = monthlySalaryResults.reduce((sum, r) => sum + r.ndfl, 0);
  const monthlyContributions = monthlySalaryResults.reduce((sum, r) => sum + r.contributions + r.accidentInsurance, 0);

  let cumulativeIncome = 0;
  let cumulativeExpenses = 0;
  let cumulativeAdvancesPaid = 0;
  let cumulativeContributionsForDeduction = 0;

  const quarterAdvances: QuarterAdvance[] = [1, 2, 3, 4].map((qNum) => {
    const q = quarters.find(item => item.quarter === qNum) || { 
      quarter: qNum as any, income: 0, expenses: 0, salaryFund: 0, paidContributions: 0, paidTaxAdvance: 0 
    };

    // ФОТ и взносы за квартал (3 месяца)
    const qSalaryFund = monthlySalaryFund * 3;
    const qContributions = monthlyContributions * 3;

    cumulativeIncome += q.income;
    cumulativeSalary += qSalaryFund;
    cumulativeContributionsForDeduction += qContributions;

    const rate = (cumulativeIncome > 199350000) 
      ? (taxSystem === 'usn-6' ? 0.08 : 0.20) 
      : (taxSystem === 'usn-6' ? 0.06 : 0.15);
    
    let netTaxCumulative = 0;
    let actualDeduction = 0;

    if (taxSystem === 'usn-6') {
      const grossTax = cumulativeIncome * rate;
      const maxDeduction = grossTax * 0.5;
      actualDeduction = Math.min(maxDeduction, cumulativeContributionsForDeduction);
      netTaxCumulative = Math.max(0, grossTax - actualDeduction);
    } else {
      // УСН 15: расходы включают ФОТ и взносы
      cumulativeExpenses += q.expenses + qSalaryFund + qContributions;
      const base = Math.max(0, cumulativeIncome - cumulativeExpenses);
      const grossTax = base * rate;
      const minTax = cumulativeIncome * 0.01;
      netTaxCumulative = Math.max(grossTax, minTax);
    }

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

  const lastQ = quarterAdvances[3];
  const totalNDFL = monthlyNDFL * 12;
  const totalContributions = monthlyContributions * 12;
  const totalSalary = monthlySalaryFund * 12;
  const totalTaxBurden = lastQ.cumulativeTax + totalNDFL + totalContributions;

  const schedule: PaymentScheduleItem[] = [];
  quarterAdvances.forEach(adv => {
    if (adv.advanceToPay > 0) {
      schedule.push({
        date: adv.quarter === 4 ? `28.03.${year + 1}` : `28.${(adv.quarter * 3 + 1).toString().padStart(2, '0')}.${year}`,
        description: `Аванс УСН ООО (${adv.quarter} кв)`,
        amount: adv.advanceToPay,
        type: adv.quarter === 4 ? 'tax' : 'advance',
        status: 'upcoming'
      });
    }
  });

  return {
    totalIncome: lastQ.cumulativeIncome,
    totalExpenses: cumulativeExpenses,
    taxBase: lastQ.cumulativeIncome,
    calculatedTax: lastQ.cumulativeTax + lastQ.cumulativeDeduction,
    totalSalary,
    totalNDFL,
    totalContributions,
    totalSalaryExpenses: totalSalary + totalContributions,
    maxDeduction: (lastQ.cumulativeTax + lastQ.cumulativeDeduction) * 0.5,
    actualDeduction: lastQ.cumulativeDeduction,
    usnTax: lastQ.cumulativeTax,
    totalPayments: totalTaxBurden,
    quarterAdvances,
    effectiveRate: lastQ.cumulativeIncome > 0 ? (totalTaxBurden / lastQ.cumulativeIncome) * 100 : 0,
    totalTaxBurden,
    taxBurdenPercent: lastQ.cumulativeIncome > 0 ? (totalTaxBurden / lastQ.cumulativeIncome) * 100 : 0,
    paymentSchedule: schedule
  };
}

let cumulativeSalary = 0; // Вспомогательная для функции выше
