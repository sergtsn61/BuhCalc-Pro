'use client';

import { TAX_RATES_2025 } from './constants';

/**
 * Расчет налогов и взносов с зарплаты одного сотрудника (2025)
 * С учетом предельной базы и прогрессивного НДФЛ.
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
  let currentNDFLBase = cumulativeIncomeBefore;

  const brackets = TAX_RATES_2025.NDFL_BRACKETS_2025;

  for (const bracket of brackets) {
    if (remainingSalary <= 0) break;
    if (currentNDFLBase < bracket.to) {
      const availableInBracket = bracket.to - currentNDFLBase;
      const salaryInThisBracket = Math.min(remainingSalary, availableInBracket);
      ndfl += salaryInThisBracket * (bracket.rate / 100);
      remainingSalary -= salaryInThisBracket;
      currentNDFLBase += salaryInThisBracket;
    }
  }

  // 2. Страховые взносы
  let contributions = 0;
  const mrot = TAX_RATES_2025.MROT_2025;
  const limit = TAX_RATES_2025.UNIFIED_LIMIT_2025;

  if (isSmallBusiness) {
    // МСП: 30% до МРОТ (пока не превышен лимит), 15% свыше МРОТ
    // Часть в пределах МРОТ
    const mrotPart = Math.min(monthlySalary, mrot);
    const aboveMrotPart = Math.max(0, monthlySalary - mrot);
    
    // Логика для части МРОТ (30% -> 15.1% при превышении лимита)
    if (cumulativeIncomeBefore + mrotPart <= limit) {
      contributions += mrotPart * 0.3;
    } else {
      const beforeLimit = Math.max(0, limit - cumulativeIncomeBefore);
      const afterLimit = mrotPart - beforeLimit;
      contributions += (beforeLimit * 0.3) + (afterLimit * 0.151);
    }
    
    // Часть выше МРОТ (всегда льготные 15% для МСП, т.к. это меньше чем 15.1%)
    // Примечание: льгота 15% для МСП не ограничена предельной базой, если она выгоднее (а она выгоднее)
    contributions += aboveMrotPart * 0.15;
  } else {
    // Обычный тариф: 30% до лимита, 15.1% после
    const beforeLimit = Math.max(0, Math.min(monthlySalary, limit - cumulativeIncomeBefore));
    const afterLimit = Math.max(0, monthlySalary - beforeLimit);
    contributions = (beforeLimit * 0.3) + (afterLimit * 0.151);
  }

  const accidentInsurance = monthlySalary * (accidentRate / 100);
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
