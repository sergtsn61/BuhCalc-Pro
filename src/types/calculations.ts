export type IPStatus = 'active' | 'closed' | 'registered_midyear';

export interface QuarterData {
  quarter: 1 | 2 | 3 | 4;
  income: number;
  expenses: number;               // Для УСН 15%
  paidContributions: number;      // Уплаченные взносы (для истории)
  paidTaxAdvance: number;         // Уплаченные авансы (для истории)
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
  type: 'tax' | 'contribution' | 'advance' | 'ndfl';
  status: 'upcoming' | 'overdue' | 'paid';
}

export interface QuarterResult {
  quarter: 1 | 2 | 3 | 4;
  income: number;
  expenses: number;
  taxBase: number;
  calculatedTax: number;          // Налог за конкретный квартал
  deduction: number;              // Примененный вычет за период
  advancePayment: number;         // Итого к уплате за период
  cumulativeIncome: number;       // Нарастающий итог доходов
  cumulativeTax: number;          // Налог нарастающим итогом (нетто)
}

export interface IPCalculationResult {
  quarterResults: QuarterResult[];
  
  // Итоги за год
  totalIncome: number;
  totalExpenses: number;
  taxBase: number;
  calculatedTax: number;          // Итоговый начисления (брутто)
  
  // Страховые взносы
  fixedContributions: number;     // 53 658 руб на 2025
  additionalPension: number;      // 1% свыше 300 000 руб
  totalContributions: number;
  
  // Вычеты и налоги
  taxDeduction: number;           // На сколько уменьшили налог итого
  taxToPay: number;               // Остаток налога к уплате (чистый)
  totalPayments: number;          // Налоги + взносы итого
  
  // Специфика УСН 15%
  minTax?: number;
  useMinTax?: boolean;
  
  effectiveRate: number;          // Реальный % нагрузки от дохода
  paymentSchedule: PaymentScheduleItem[];
}

// ООО УСН
export interface OOOUSNCalculationInput {
  taxSystem: 'usn-6' | 'usn-15';
  year: number;
  quarters: OOOQuarterData[];
  isSmallBusiness: boolean;
}

export interface OOOQuarterData {
  quarter: 1 | 2 | 3 | 4;
  income: number;
  expenses: number;
  salaryFund: number;               // ФОТ за квартал
  paidContributions: number;        // Уплаченные взносы
  paidTaxAdvance: number;           // Уплаченные авансы
}

export interface OOOUSNResult {
  // Налог УСН
  totalIncome: number;
  totalExpenses: number;
  taxBase: number;
  calculatedTax: number;
  
  // Зарплатные расходы
  totalSalary: number;               // Общий ФОТ
  totalNDFL: number;                  // НДФЛ с зарплат
  totalContributions: number;         // Страховые взносы
  totalSalaryExpenses: number;        // ФОТ + взносы
  
  // Вычеты
  maxDeduction: number;               // Максимальный вычет (50%)
  actualDeduction: number;
  
  // К уплате
  usnTax: number;
  minTax?: number;
  useMinTax?: boolean;
  
  // Итого все платежи
  totalPayments: number;              // УСН + взносы + НДФЛ
  
  // Авансы
  quarterAdvances: QuarterAdvance[];
  
  // Эффективная нагрузка
  effectiveRate: number;
  totalTaxBurden: number;             // Все налоги и взносы
  taxBurdenPercent: number;           // % от дохода
  
  paymentSchedule: PaymentScheduleItem[];
}

export interface QuarterAdvance {
  quarter: 1 | 2 | 3 | 4;
  cumulativeIncome: number;
  cumulativeTax: number;
  cumulativeDeduction: number;
  cumulativePaidAdvance: number;
  advanceToPay: number;
}
