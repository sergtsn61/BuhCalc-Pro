
import { IPCalculationInput, IPCalculationResult, QuarterResult, PaymentScheduleItem } from '@/types/calculations';
import { TAX_RATES_2025 } from '@/utils/tax/constants';

/**
 * Ядро расчета налогов ИП
 */
export function calculateIPTaxes(input: IPCalculationInput): IPCalculationResult {
  const { taxSystem, quarters, hasEmployees } = input;
  
  // 1. Считаем взносы (фиксированные на 2025 год)
  const fixedPart = TAX_RATES_2025.IP_FIXED_2025;
  const totalIncome = quarters.reduce((sum, q) => sum + q.income, 0);
  const additionalPart = Math.max(0, (totalIncome - TAX_RATES_2025.IP_INCOME_THRESHOLD) * (TAX_RATES_2025.IP_ADDITIONAL_PENSION_RATE / 100));
  const finalAdditionalPart = Math.min(additionalPart, TAX_RATES_2025.IP_ADDITIONAL_PENSION_MAX);
  
  const totalContributions = fixedPart + finalAdditionalPart;

  // 2. Расчет по кварталам (нарастающим итогом)
  let cumulativeIncome = 0;
  let cumulativeExpenses = 0;
  let cumulativeAdvancesPaid = 0;
  
  const quarterResults: QuarterResult[] = [1, 2, 3, 4].map((qNum) => {
    const q = quarters.find(item => item.quarter === qNum) || { quarter: qNum as any, income: 0, expenses: 0, paidContributions: 0, paidTaxAdvance: 0 };
    
    cumulativeIncome += q.income;
    cumulativeExpenses += q.expenses;
    
    let taxBase = 0;
    let rate = 0;
    
    if (taxSystem === 'usn-6') {
      taxBase = cumulativeIncome;
      rate = TAX_RATES_2025.USN_INCOME / 100;
    } else if (taxSystem === 'usn-15') {
      taxBase = Math.max(0, cumulativeIncome - cumulativeExpenses);
      rate = TAX_RATES_2025.USN_INCOME_EXPENSE / 100;
    }

    const calculatedTaxCumulative = taxBase * rate;
    
    // Вычет взносов (для УСН 6% и патента)
    // ИП без сотрудников: 100% налога можно перекрыть взносами
    // ИП с сотрудниками: 50% налога
    let deduction = 0;
    if (taxSystem === 'usn-6') {
      const deductionLimit = hasEmployees ? 0.5 : 1.0;
      // В 2025 году ИП на УСН "Доходы" могут вычитать взносы, даже если они еще не уплачены физически (по начислению)
      deduction = Math.min(calculatedTaxCumulative * deductionLimit, totalContributions);
    }

    const netTaxCumulative = Math.max(0, calculatedTaxCumulative - deduction);
    const currentAdvance = Math.max(0, netTaxCumulative - cumulativeAdvancesPaid);
    
    cumulativeAdvancesPaid += currentAdvance;

    return {
      quarter: qNum as 1|2|3|4,
      income: q.income,
      expenses: q.expenses,
      taxBase,
      calculatedTax: currentAdvance,
      cumulativeIncome,
      cumulativeTax: netTaxCumulative,
      deduction: deduction,
      advancePayment: currentAdvance
    };
  });

  // 3. Итоговые значения
  const totalCalculatedTax = quarterResults[3].cumulativeTax;
  const totalExpenses = quarters.reduce((sum, q) => sum + q.expenses, 0);
  
  // Для УСН 15% проверяем минимальный налог (1% от доходов)
  let isMinTaxApplied = false;
  let minTaxAmount = 0;
  let finalTaxToPay = totalCalculatedTax;

  if (taxSystem === 'usn-15') {
    minTaxAmount = totalIncome * 0.01;
    if (totalCalculatedTax < minTaxAmount) {
      isMinTaxApplied = true;
      finalTaxToPay = minTaxAmount;
    }
  }

  const totalFiscalLoad = finalTaxToPay + totalContributions;
  const effectiveTaxRate = totalIncome > 0 ? (totalFiscalLoad / totalIncome) * 100 : 0;

  // 4. Календарь платежей
  const schedule: PaymentScheduleItem[] = [
    { date: '28.04.2025', description: 'Аванс УСН за 1 квартал', amount: quarterResults[0].advancePayment, type: 'advance', status: 'upcoming' },
    { date: '28.07.2025', description: 'Аванс УСН за 2 квартал', amount: quarterResults[1].advancePayment, type: 'advance', status: 'upcoming' },
    { date: '28.10.2025', description: 'Аванс УСН за 3 квартал', amount: quarterResults[2].advancePayment, type: 'advance', status: 'upcoming' },
    { date: '31.12.2025', description: 'Фиксированные взносы ИП (крайний срок)', amount: fixedPart, type: 'contribution', status: 'upcoming' },
    { date: '28.04.2026', description: 'Налог УСН за 2025 год (итого)', amount: quarterResults[3].advancePayment, type: 'tax', status: 'upcoming' },
    { date: '01.07.2026', description: 'Доп. взнос 1% свыше 300к', amount: finalAdditionalPart, type: 'contribution', status: 'upcoming' },
  ];

  return {
    quarterResults,
    totalIncome,
    totalExpenses,
    taxBase: quarterResults[3].taxBase,
    calculatedTax: totalCalculatedTax,
    fixedContributions: fixedPart,
    additionalPension: finalAdditionalPart,
    totalContributions,
    taxDeduction: quarterResults[3].deduction,
    taxToPay: finalTaxToPay,
    totalPayments: totalFiscalLoad,
    effectiveRate: effectiveTaxRate,
    minTax: minTaxAmount,
    useMinTax: isMinTaxApplied,
    paymentSchedule: schedule.filter(s => s.amount > 0)
  };
}
