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
  totalIncome: number;
  totalExpenses: number;
  taxBase: number;
  calculatedTax: number;
  fixedContributions: number;
  additionalPension: number;
  totalContributions: number;
  taxDeduction: number;
  taxToPay: number;
  totalPayments: number;
  minTax?: number;
  useMinTax?: boolean;
  effectiveRate: number;
  paymentSchedule: PaymentScheduleItem[];
}

// ООО УСН
export interface OOOUSNCalculationInput {
  taxSystem: 'usn-6' | 'usn-15';
  year: number;
  quarters: OOOQuarterData[];
  isSmallBusiness: boolean;
  employees: EmployeeSalary[];
}

export interface EmployeeSalary {
  id: string;
  name: string;
  salary: number; // Оклад (Gross)
  isActive: boolean;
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
  totalIncome: number;
  totalExpenses: number;
  taxBase: number;
  calculatedTax: number;
  totalSalary: number;
  totalNDFL: number;
  totalContributions: number;
  totalSalaryExpenses: number;
  maxDeduction: number;
  actualDeduction: number;
  usnTax: number;
  minTax?: number;
  useMinTax?: boolean;
  totalPayments: number;
  quarterAdvances: QuarterAdvance[];
  effectiveRate: number;
  totalTaxBurden: number;
  taxBurdenPercent: number;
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

// ООО ОСНО (НДС)
export interface OOONDSCalculationInput {
  year: number;
  quarters: OSONOQuarterData[];
  employees: EmployeeSalary[];
  isSmallBusiness: boolean;
  ndsRate: number;                    // 20% по умолчанию
  hasReducedNDS: boolean;             // Есть ли операции с 10% НДС
}

export interface OSONOQuarterData {
  quarter: 1 | 2 | 3 | 4;
  revenueWithNDS: number;            // Выручка с НДС
  revenueWithoutNDS: number;         // Выручка без НДС (авторасчёт)
  ndsFromSales: number;              // НДС с продаж (исходящий)
  expensesWithNDS: number;           // Расходы с НДС
  expensesWithoutNDS: number;        // Расходы без НДС (авторасчёт)
  ndsFromPurchases: number;          // НДС с покупок (входящий)
  salaryExpenses: number;            // ФОТ
  contributionExpenses: number;      // Взносы
  otherExpensesNoNDS: number;        // Аренда, амортизация и т.д.
}

export interface OOONDSResult {
  ndsFromSales: number;
  ndsFromPurchases: number;
  ndsToPay: number;
  ndsToRefund: number;
  revenue: number;
  expenses: number;
  profit: number;
  profitTax: number;
  profitTaxFederal: number;
  profitTaxRegional: number;
  totalSalary: number;
  totalNDFL: number;
  totalContributions: number;
  totalTaxes: number;
  netProfit: number;
  effectiveRate: number;
  taxBurdenPercent: number;
  dividendsBeforeNDFL: number;
  dividendsNDFL: number;
  dividendsNet: number;
  quarterResults: OSONOQuarterResult[];
  paymentSchedule: PaymentScheduleItem[];
}

export interface OSONOQuarterResult {
  quarter: 1 | 2 | 3 | 4;
  nds: number;
  profitTaxAdvance: number;
  ndsMonthly: number[];
}
