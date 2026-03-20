'use client';

import { TAX_RATES_2025 } from './constants';

/**
 * Расчет налогов и взносов с зарплаты одного сотрудника (2025)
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
    if (currentBase < bracket.to) {
      const availableInBracket = bracket.to - currentBase;
      const salaryInThisBracket = Math.min(remainingSalary, availableInBracket);
      ndfl += salaryInThisBracket * (bracket.rate / 100);
      remainingSalary -= salaryInThisBracket;
      currentBase += salaryInThisBracket;
    }
  }

  // 2. Страховые взносы
  let contributions = 0;
  const mrot = TAX_RATES_2025.MROT_2025;
  const limit = TAX_RATES_2025.UNIFIED_LIMIT_2025;

  if (isSmallBusiness) {
    // МСП: 30% до МРОТ, 15% свыше
    const mrotPart = Math.min(monthlySalary, mrot);
    const aboveMrotPart = Math.max(0, monthlySalary - mrot);
    
    // В пределах лимита часть МРОТ облагается 30%
    if (cumulativeIncomeBefore + mrotPart <= limit) {
      contributions += mrotPart * 0.3;
    } else {
      contributions += mrotPart * 0.151;
    }
    
    // Часть выше МРОТ - всегда льготные 15% для МСП (т.к. 15 < 15.1)
    contributions += aboveMrotPart * 0.15;
  } else {
    // Обычный тариф
    if (cumulativeIncomeBefore + monthlySalary <= limit) {
      contributions = monthlySalary * 0.3;
    } else {
      const beforeLimit = Math.max(0, limit - cumulativeIncomeBefore);
      const afterLimit = Math.max(0, monthlySalary - beforeLimit);
      contributions = (beforeLimit * 0.3) + (afterLimit * 0.151);
    }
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
