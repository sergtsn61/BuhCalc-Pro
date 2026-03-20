
'use client';

import { TAX_RATES_2025 } from './constants';

export type ContributionTariff = 
  | 'standard'    // 30% / 15.1%
  | 'msp'         // МСП: 30% (до МРОТ) / 15% (свыше МРОТ)
  | 'it'          // IT-компании: 7.6% / 0%
  | 'sez';        // ОЭЗ, СЭЗ, Сколково: 7.6% / 0%

/**
 * Расчет налогов и взносов с зарплаты одного сотрудника (2025)
 * С учетом предельной базы и прогрессивного НДФЛ.
 */
export function calculateSalaryTaxes(
  monthlySalary: number,
  cumulativeIncomeBefore: number,
  regime: ContributionTariff | boolean = 'standard',
  accidentRate: number = 0.2
): {
  ndfl: number;
  contributions: number;
  accidentInsurance: number;
  netSalary: number;
  totalCost: number;
} {
  // Валидация входных данных для предотвращения NaN
  const salary = Math.max(0, Number(monthlySalary) || 0);
  const cumulative = Math.max(0, Number(cumulativeIncomeBefore) || 0);
  const accRate = Math.max(0, Number(accidentRate) || 0);

  // Нормализация режима для совместимости с булевым флагом isSmallBusiness
  let tariff: ContributionTariff = 'standard';
  if (typeof regime === 'boolean') {
    tariff = regime ? 'msp' : 'standard';
  } else {
    tariff = regime;
  }

  // 1. Расчет НДФЛ (Прогрессивная шкала 2025)
  let ndfl = 0;
  let remainingSalary = salary;
  let currentNDFLBase = cumulative;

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

  if (tariff === 'it' || tariff === 'sez') {
    // Льготный тариф 7.6%: платится только до предельной базы, после - 0%
    const beforeLimit = Math.max(0, Math.min(salary, limit - cumulative));
    contributions = beforeLimit * (TAX_RATES_2025.DISCOUNTED_TARIFF_RATE / 100);
  } else if (tariff === 'msp') {
    // МСП: 30% до МРОТ (пока не превышен лимит), 15% свыше МРОТ
    const mrotPart = Math.min(salary, mrot);
    const aboveMrotPart = Math.max(0, salary - mrot);
    
    // Логика для части МРОТ (30% -> 15.1% при превышении лимита)
    if (cumulative + mrotPart <= limit) {
      contributions += mrotPart * 0.3;
    } else {
      const beforeLimit = Math.max(0, limit - cumulative);
      const afterLimit = mrotPart - beforeLimit;
      contributions += (beforeLimit * 0.3) + (afterLimit * 0.151);
    }
    
    // Часть выше МРОТ: 15% для МСП (фиксировано законом как пониженный тариф)
    contributions += aboveMrotPart * 0.15;
  } else {
    // Обычный тариф: 30% до лимита, 15.1% после
    const beforeLimit = Math.max(0, Math.min(salary, limit - cumulative));
    const afterLimit = Math.max(0, salary - beforeLimit);
    contributions = (beforeLimit * 0.3) + (afterLimit * 0.151);
  }

  const accidentInsurance = salary * (accRate / 100);
  const netSalary = salary - ndfl;
  const totalCost = salary + contributions + accidentInsurance;

  return {
    ndfl: Math.round(ndfl),
    contributions: Number(contributions.toFixed(2)),
    accidentInsurance: Number(accidentInsurance.toFixed(2)),
    netSalary: Math.round(netSalary),
    totalCost: Number(totalCost.toFixed(2))
  };
}
