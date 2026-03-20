'use client';

/**
 * @fileOverview Математическое ядро для расчета НДС (Налога на добавленную стоимость).
 * Реализует логику выделения налога из суммы (расчет «в том числе») и вычисления суммы к уплате.
 */

/**
 * Расчет НДС для ОСНО или УСН с НДС (с 2025 года)
 * 
 * @param revenueWithNDS - Выручка (доходы) с учетом входящего налога
 * @param expensesWithNDS - Расходы (покупки у поставщиков с НДС) с учетом налога
 * @param ndsRate - Ставка налога (20, 10, 5 или 7)
 * 
 * @returns Объект с результатами расчета налога и сумм без НДС
 */
export function calculateNDS(
  revenueWithNDS: number,
  expensesWithNDS: number,
  ndsRate: number = 20
): {
  ndsFromSales: number;
  ndsFromPurchases: number;
  ndsToPay: number;
  revenueWithoutNDS: number;
  expensesWithoutNDS: number;
} {
  // Расчет коэффициента для выделения НДС "внутри" суммы (например, 20/120)
  const factor = ndsRate / (100 + ndsRate);

  // 1. НДС исходящий (с продаж)
  const ndsFromSales = revenueWithNDS * factor;
  const revenueWithoutNDS = revenueWithNDS - ndsFromSales;

  // 2. НДС входящий (с покупок) — к вычету
  const ndsFromPurchases = expensesWithNDS * factor;
  const expensesWithoutNDS = expensesWithNDS - ndsFromPurchases;

  // 3. НДС к уплате (разница между начисленным и вычетом)
  const ndsToPay = Math.max(0, ndsFromSales - ndsFromPurchases);

  return {
    ndsFromSales: Number(ndsFromSales.toFixed(2)),
    ndsFromPurchases: Number(ndsFromPurchases.toFixed(2)),
    ndsToPay: Number(ndsToPay.toFixed(2)),
    revenueWithoutNDS: Number(revenueWithoutNDS.toFixed(2)),
    expensesWithoutNDS: Number(expensesWithoutNDS.toFixed(2)),
  };
}

/**
 * Расчет ежемесячных платежей НДС (1/3 от квартальной суммы)
 * 
 * @param totalQuarterNDS - Общая сумма НДС к уплате за квартал
 * @returns Массив из 3 платежей
 */
export function calculateNDSMonthlyPayments(totalQuarterNDS: number): number[] {
  const basePayment = Math.floor(totalQuarterNDS / 3);
  const remaining = totalQuarterNDS - (basePayment * 2); // Последний платеж забирает остаток от округления
  
  return [basePayment, basePayment, remaining];
}
