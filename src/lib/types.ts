export type LegalEntityType = 'OOO_USN' | 'OOO_NDS' | 'IP';
export type TaxSystem = 'usn-6' | 'usn-15' | 'osno' | 'patent' | 'npd';
export type Quarter = 'q1' | 'q2' | 'q3' | 'q4' | 'year';
export type TaxPeriod = 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'Year';

export interface BusinessProfile {
  name: string;
  inn: string;
  legalEntityType: LegalEntityType;
  taxSystem: TaxSystem;
  region: string;
  year: number;
  currentQuarter: Quarter;
  hasEmployees: boolean;
  employeeCount: number;
  isSmallBusiness: boolean;
  registrationDate?: string;
  usnType?: 'income' | 'income_expense';
  usnRate?: number;
  itCompany: boolean;
  reducedRates: boolean;
}

export interface TaxRates {
  // УСН
  usnIncomeRate: number;
  usnIncomeExpenseRate: number;
  usnMinTaxRate: number;
  
  // НДС
  ndsRate: number;
  ndsReducedRate: number;
  
  // Налог на прибыль
  profitTaxRate: number;
  profitTaxFederal: number;
  profitTaxRegional: number;
  
  // НДФЛ
  ndflRate: number;
  ndflHighRate: number;
  
  // Страховые взносы
  pensionRate: number;
  medicalRate: number;
  socialRate: number;
  accidentRate: number;
  
  // Единый тариф (МСП)
  unifiedRate: number;
  unifiedReducedRate: number;
  unifiedLimit: number;

  // ИП фиксированные (2024-2025)
  ipFixedContribution: number;
  ipAdditionalPensionRate: number;
  ipPensionMax: number;
}

export interface AiSettings {
  provider: 'google' | 'ollama';
  ollamaBaseUrl: string;
  model: string;
  systemPrompt: string;
  temperature: number;
  topP: number;
  numCtx: number;
}

export interface AppSettings {
  roundingMode: 'up' | 'down' | 'nearest';
  theme: 'light' | 'dark' | 'system';
  language: 'ru' | 'en';
  autoSave: boolean;
  showFormulas: boolean;
  showKBK: boolean;
  numberFormat: 'spaces' | 'commas';
  showHints: boolean;
  taxRates: TaxRates;
  ai: AiSettings;
}

export interface QuarterData {
  period: TaxPeriod;
  year: number;
  revenue: number;
  expenses: number;
  ndsIncoming: number;
  ndsOutgoing: number;
  salaryFund: number;
  employeeCount: number;
  paidAdvances: number;
  paidContributions: number;
}

export interface TaxCalculationResult {
  mainTax: number;
  nds: number;
  ndfl: number;
  pensionContributions: number;
  medicalContributions: number;
  socialContributions: number;
  injuryContributions: number;
  fixedPensionIP?: number;
  additionalPensionIP?: number;
  totalPayable: number;
  breakdown: {
    label: string;
    value: number;
    formula: string;
  }[];
  deadlines: {
    event: string;
    date: string;
  }[];
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  badge?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Сводка', icon: 'dashboard', path: '/' },
  { id: 'ip', label: 'ИП', icon: 'ip', path: '/ip' },
  { id: 'ooo-usn', label: 'ООО УСН', icon: 'ooo-usn', path: '/ooo-usn' },
  { id: 'ooo-nds', label: 'ООО с НДС', icon: 'ooo-nds', path: '/ooo-nds' },
  { id: 'contributions', label: 'Взносы', icon: 'contributions', path: '/contributions' },
  { id: 'assistant', label: 'AI Помощник', icon: 'assistant', path: '/assistant' },
  { id: 'export', label: 'Экспорт', icon: 'export', path: '/export' },
  { id: 'ui-showcase', label: 'Витрина UI', icon: 'settings', path: '/ui-showcase' },
  { id: 'settings', label: 'Настройки', icon: 'settings', path: '/settings' },
];
