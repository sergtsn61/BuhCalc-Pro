/**
 * @fileOverview Налоговые ставки и лимиты на 2025 год в соответствии с законодательством РФ.
 */

export const TAX_RATES_2025 = {
  // УСН
  USN_INCOME: 6,
  USN_INCOME_EXPENSE: 15,
  USN_MIN_TAX: 1,
  USN_INCOME_LIMIT: 265_800_000,      // Лимит для УСН 2025
  USN_INCREASED_INCOME: 8,             // Повышенная ставка
  USN_INCREASED_INCOME_EXPENSE: 20,    // Повышенная ставка

  // НДС
  NDS_STANDARD: 20,
  NDS_REDUCED: 10,
  NDS_ZERO: 0,

  // Налог на прибыль
  PROFIT_TAX: 20,
  PROFIT_TAX_FEDERAL: 3,
  PROFIT_TAX_REGIONAL: 17,

  // НДФЛ
  NDFL_STANDARD: 13,
  NDFL_HIGH: 15,
  NDFL_HIGH_THRESHOLD: 5_000_000,
  // Прогрессивная шкала НДФЛ 2025:
  NDFL_BRACKETS_2025: [
    { from: 0, to: 2_400_000, rate: 13 },
    { from: 2_400_000, to: 5_000_000, rate: 15 },
    { from: 5_000_000, to: 20_000_000, rate: 18 },
    { from: 20_000_000, to: 50_000_000, rate: 20 },
    { from: 50_000_000, to: Infinity, rate: 22 },
  ],

  // Страховые взносы (единый тариф с 2023)
  UNIFIED_RATE: 30,
  UNIFIED_REDUCED_RATE: 15.1,
  UNIFIED_LIMIT_2025: 2_225_000,
  DISCOUNTED_TARIFF_RATE: 7.6, // IT, ОЭЗ, Сколково

  // Разбивка внутри единого тарифа (информационно)
  PENSION_RATE: 22,
  MEDICAL_RATE: 5.1,
  SOCIAL_RATE: 2.9,
  ACCIDENT_RATE_DEFAULT: 0.2,

  // ИП фиксированные
  IP_FIXED_2025: 53_658,               // Фиксированные взносы ИП 2025
  IP_ADDITIONAL_PENSION_RATE: 1,        // % от дохода свыше 300 000
  IP_ADDITIONAL_PENSION_MAX: 300_888,   // Максимум доп. взносов 2025
  IP_INCOME_THRESHOLD: 300_000,

  // МРОТ
  MROT_2025: 22_440,

  // Лимиты
  USN_REVENUE_LIMIT: 265_800_000,
  USN_ASSET_LIMIT: 150_000_000,
  USN_EMPLOYEE_LIMIT: 130,
};
