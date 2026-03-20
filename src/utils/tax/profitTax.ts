'use client';

/**
 * @fileOverview Математическое ядро для расчета налога на прибыль организаций (20%).
 * Реализует разделение налога между федеральным (3%) и региональным (17%) бюджетами.
 */

/**
 * Расчет налога на прибыль
 * 
 * @param revenue - Доходы за период (без НДС)
 * @param expenses - Расходы за период (без НДС, включая ФОТ и взносы)
 * @param rates - Объект с процентными ставками налога
 * 
 * @returns Объект с прибылью и суммами налога по бюджетам
 */
export function calculateProfitTax(
  revenue: number,
  expenses: number,
  rates: { total: number; federal: number; regional: number } = { total: 20, federal: 3, regional: 17 }
): {
  profit: number;
  tax: number;
  taxFederal: number;
  taxRegional: number;
} {
  // 1. Налоговая база (прибыль)
  const profit = Math.max(0, revenue - expenses);

  if (profit <= 0) {
    return {
      profit: 0,
      tax: 0,
      taxFederal: 0,
      taxRegional: 0,
    };
  }

  // 2. Расчет сумм налога
  // Налоги в РФ обычно округляются до целых рублей при уплате, 
  // но в калькуляторе оставляем точность до 2 знаков для промежуточных итогов
  const taxFederal = profit * (rates.federal / 100);
  const taxRegional = profit * (rates.regional / 100);
  const taxTotal = profit * (rates.total / 100);

  return {
    profit: Number(profit.toFixed(2)),
    tax: Number(taxTotal.toFixed(2)),
    taxFederal: Number(taxFederal.toFixed(2)),
    taxRegional: Number(taxRegional.toFixed(2)),
  };
}

/**
 * Расчет авансовых платежей по налогу на прибыль (вариант нарастающего итога)
 * 
 * @param cumulativeProfit - Прибыль нарастающим итогом с начала года
 * @param alreadyPaid - Сумма уже уплаченных авансов за предыдущие периоды
 * @returns Сумма аванса к доплате
 */
export function calculateProfitTaxAdvance(
  cumulativeProfit: number,
  alreadyPaid: number,
  rate: number = 20
): number {
  const totalTaxCumulative = Math.max(0, cumulativeProfit * (rate / 100));
  return Math.max(0, totalTaxCumulative - alreadyPaid);
}
