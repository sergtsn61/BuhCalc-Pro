export type IPStatus = 'active' | 'closed' | 'registered_midyear';

export interface QuarterData {
  quarter: 1 | 2 | 3 | 4;
  income: number;
  expenses: number;               // Для УСН 15%
  paidContributions: number;      // Уплаченные взносы в этом квартале (для вычета)
  paidTaxAdvance: number;         // Уже уплаченные авансы (для расчета остатка)
}

export interface IPCalculationInput {
  taxSystem: 'usn-6' | 'usn-15' | 'patent' | 'npd';
  year: number;
  quarters: QuarterData[];
  hasEmployees: boolean;
  patentCost?: number;
}

export interface PaymentScheduleItem {
  date: string;
  description: string;
  amount: number;
  type: 'tax' | 'contribution' | 'advance';
  status: 'upcoming' | 'overdue' | 'paid';
}

export interface QuarterResult {
  quarter: 1 | 2 | 3 | 4;
  income: number;
  expenses: number;
  taxBase: number;
  calculatedTax: number;          // Налог за конкретный квартал
  cumulativeIncome: number;       // Нарастающий итог с начала года
  cumulativeTax: number;          // Налог нарастающим итогом
  deductionAvailable: number;     // Доступный вычет по взносам
  advanceToPay: number;           // Итого к уплате за период
}

export interface IPCalculationResult {
  quarterResults: QuarterResult[];
  
  // Итоги за год
  totalIncome: number;
  totalExpenses: number;
  taxBase: number;
  totalCalculatedTax: number;
  
  // Страховые взносы
  fixedContributions: number;     // 53 658 руб на 2025
  additionalPension: number;      // 1% свыше 300 000 руб
  totalContributions: number;
  
  // Вычеты и налоги
  totalTaxDeduction: number;      // На сколько уменьшили налог
  finalTaxToPay: number;          // Остаток налога к уплате
  totalFiscalLoad: number;        // Налоги + взносы итого
  
  // Специфика УСН 15%
  isMinTaxApplied?: boolean;
  minTaxAmount?: number;
  
  effectiveTaxRate: number;       // Реальный % нагрузки от дохода
  paymentSchedule: PaymentScheduleItem[];
}
