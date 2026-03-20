
import { BusinessProfile, QuarterData, TaxCalculationResult } from './types';

export const calculateTaxes = (
  profile: BusinessProfile,
  data: QuarterData
): TaxCalculationResult => {
  const result: TaxCalculationResult = {
    mainTax: 0,
    nds: 0,
    ndfl: 0,
    pensionContributions: 0,
    medicalContributions: 0,
    socialContributions: 0,
    injuryContributions: 0,
    totalPayable: 0,
    breakdown: [],
    deadlines: [],
  };

  // 1. Insurance Contributions (Simplistic model for 2024 rates)
  // Pension: 22% (or unified 30% for small business threshold)
  // Social: 2.9%
  // Medical: 5.1%
  // Injury: 0.2% (min)
  
  if (profile.hasEmployees) {
    const rate = profile.isSmallBusiness ? 0.15 : 0.30;
    const totalContributions = data.salaryFund * rate;
    
    result.pensionContributions = data.salaryFund * (rate * 0.73); // Estimated split
    result.medicalContributions = data.salaryFund * (rate * 0.17);
    result.socialContributions = data.salaryFund * (rate * 0.10);
    result.injuryContributions = data.salaryFund * 0.002;
    
    result.breakdown.push({
      label: 'Страховые взносы',
      value: totalContributions,
      formula: `ФОТ (${data.salaryFund}) * Ставка (${rate * 100}%)`,
    });
  }

  // 2. Main Tax (USN example)
  if (profile.legalEntityType === 'OOO_USN' || profile.legalEntityType === 'IP') {
    if (profile.usnType === 'income') {
      const rate = profile.usnRate || 6;
      let tax = data.revenue * (rate / 100);
      
      // Deduct contributions (max 50% for OOO, 100% for IP without employees)
      const deductionLimit = (profile.legalEntityType === 'IP' && !profile.hasEmployees) ? 1.0 : 0.5;
      const contributionsPaid = data.paidContributions;
      const deduction = Math.min(tax * deductionLimit, contributionsPaid);
      
      result.mainTax = tax - deduction;
      result.breakdown.push({
        label: 'Налог УСН (Доходы)',
        value: result.mainTax,
        formula: `Доходы (${data.revenue}) * ${rate}% - Вычет (${deduction.toFixed(0)})`,
      });
    } else if (profile.usnType === 'income_expense') {
      const rate = profile.usnRate || 15;
      const base = Math.max(0, data.revenue - data.expenses);
      result.mainTax = base * (rate / 100);
      
      // Minimum tax check (1% of revenue)
      const minTax = data.revenue * 0.01;
      if (result.mainTax < minTax) {
        result.mainTax = minTax;
        result.breakdown.push({
          label: 'Минимальный налог УСН (1%)',
          value: minTax,
          formula: `Доходы (${data.revenue}) * 1% (так как расчетный налог ниже минимального)`,
        });
      } else {
        result.breakdown.push({
          label: 'Налог УСН (Доходы-Расходы)',
          value: result.mainTax,
          formula: `(Доходы - Расходы) * ${rate}%`,
        });
      }
    }
  }

  // 3. NDS (For NDS entity)
  if (profile.legalEntityType === 'OOO_NDS') {
    result.nds = Math.max(0, data.ndsOutgoing - data.ndsIncoming);
    result.breakdown.push({
      label: 'НДС к уплате',
      value: result.nds,
      formula: `НДС Исходящий (${data.ndsOutgoing}) - НДС Входящий (${data.ndsIncoming})`,
    });
  }

  // 4. IP Fixed Contributions (Simplistic 2024: ~49,500 + 1% above 300k)
  if (profile.legalEntityType === 'IP') {
    const fixed = 49500 / 4; // Quarterly fixed
    result.fixedPensionIP = fixed;
    const additional = Math.max(0, (data.revenue - 75000) * 0.01); // quarterly threshold
    result.additionalPensionIP = additional;
    
    result.breakdown.push({
      label: 'Фикс. взносы ИП',
      value: fixed + additional,
      formula: `Фикс. часть + 1% свыше лимита`,
    });
  }

  result.totalPayable = result.mainTax + result.nds + result.pensionContributions + result.medicalContributions + (result.fixedPensionIP || 0) + (result.additionalPensionIP || 0);

  return result;
};
