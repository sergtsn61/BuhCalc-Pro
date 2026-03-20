'use client';

/**
 * @fileOverview Расчет зарплатных налогов (НДФЛ) и страховых взносов для ООО и ИП с сотрудниками.
 * Актуально для законодательства РФ 2025 года.
 */

import { TAX_RATES_2025 } from './constants';

/**
 * Расчет налогов и взносов с зарплаты одного сотрудника
 * 
 * @param monthlySalary - Начисленная зарплата (оклад) до вычета налогов
 * @param cumulativeIncomeBefore - Доход сотрудника с начала года до текущего месяца (для прогрессивного НДФЛ и лимитов взносов)
 * @param isSmallBusiness - Является ли работодатель субъектом МСП (льготные взносы)
 * @param accidentRate - Ставка взносов на травматизм (в процентах, например 0.2)
 */
export function calculateSalaryTaxes(
  monthlySalary: number,
  cumulativeIncomeBefore: number,
  isSmallBusiness: boolean,
  accidentRate: number = 0.2
): {
  ndfl: number;
  contributions: number;
  accidentInsurance: number;
  netSalary: number;
  totalCost: number;
} {
  // 1. Расчет НДФЛ (Прогрессивная шкала 2025)
  let ndfl = 0;
  let remainingSalary = monthlySalary;
  let currentBase = cumulativeIncomeBefore;

  const brackets = TAX_RATES_2025.NDFL_BRACKETS_2025;

  for (const bracket of brackets) {
    if (remainingSalary <= 0) break;

    // Определяем, попадает ли текущая часть зарплаты в этот диапазон
    if (currentBase < bracket.to) {
      const availableInBracket = bracket.to - currentBase;
      const salaryInThisBracket = Math.min(remainingSalary, availableInBracket);
      
      ndfl += salaryInThisBracket * (bracket.rate / 100);
      
      remainingSalary -= salaryInThisBracket;
      currentBase += salaryInThisBracket;
    }
  }

  // 2. Расчет страховых взносов (Единый тариф + Травматизм)
  let contributions = 0;
  const mrot = TAX_RATES_2025.MROT_2025;
  const limit = TAX_RATES_2025.UNIFIED_LIMIT_2025;

  if (isSmallBusiness) {
    // Тариф МСП: 30% с части в пределах МРОТ, 15% с превышения
    // При этом общая база за год все равно сравнивается с лимитом (2.225 млн)
    
    // Часть в пределах МРОТ (всегда 30%, если не превышен общий лимит)
    const mrotPart = Math.min(monthlySalary, mrot);
    const aboveMrotPart = Math.max(0, monthlySalary - mrot);

    // Считаем взносы с учетом годового лимита для части в пределах МРОТ
    if (cumulativeIncomeBefore + mrotPart <= limit) {
      contributions += mrotPart * (TAX_RATES_2025.UNIFIED_RATE / 100);
    } else if (cumulativeIncomeBefore >= limit) {
      contributions += mrotPart * (TAX_RATES_2025.UNIFIED_REDUCED_RATE / 100);
    } else {
      const beforeLimit = limit - cumulativeIncomeBefore;
      const afterLimit = mrotPart - beforeLimit;
      contributions += (beforeLimit * 0.3) + (afterLimit * 0.151);
    }

    // Часть выше МРОТ (льготная ставка 15% для МСП)
    // Важно: в 2025 году ставка МСП 15% применяется к части выше МРОТ независимо от общего лимита, 
    // так как она ниже ставки "сверх лимита" (15.1%).
    contributions += aboveMrotPart * 0.15;

  } else {
    // Обычный тариф (30% до лимита, 15.1% после)
    if (cumulativeIncomeBefore + monthlySalary <= limit) {
      contributions = monthlySalary * (TAX_RATES_2025.UNIFIED_RATE / 100);
    } else if (cumulativeIncomeBefore >= limit) {
      contributions = monthlySalary * (TAX_RATES_2025.UNIFIED_REDUCED_RATE / 100);
    } else {
      const beforeLimit = limit - cumulativeIncomeBefore;
      const afterLimit = monthlySalary - beforeLimit;
      contributions = (beforeLimit * 0.3) + (afterLimit * 0.151);
    }
  }

  // 3. Травматизм (всегда со всей суммы)
  const accidentInsurance = monthlySalary * (accidentRate / 100);

  // 4. Итоговые показатели
  const netSalary = monthlySalary - ndfl;
  const totalCost = monthlySalary + contributions + accidentInsurance;

  return {
    ndfl: Math.round(ndfl),
    contributions: Number(contributions.toFixed(2)),
    accidentInsurance: Number(accidentInsurance.toFixed(2)),
    netSalary: Math.round(netSalary),
    totalCost: Number(totalCost.toFixed(2))
  };
}
