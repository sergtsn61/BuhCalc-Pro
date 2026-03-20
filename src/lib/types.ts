
export type LegalEntityType = 'OOO_USN' | 'OOO_NDS' | 'IP';
export type TaxpayerType = 'ip' | 'ooo-usn' | 'ooo-nds';
export type UsnType = 'income' | 'income_expense';
export type TaxPeriod = 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'Year';

export interface BusinessProfile {
  legalEntityType: LegalEntityType;
  inn: string;
  name: string;
  region: string;
  usnType?: UsnType;
  usnRate?: number;
  hasEmployees: boolean;
  employeeCount: number;
  isSmallBusiness: boolean;
  usesPatent?: boolean;
  reducedRates: boolean;
  itCompany: boolean;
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

export interface AppSettings {
  roundingMode: 'up' | 'down' | 'nearest';
  theme: 'light' | 'dark' | 'system';
  language: 'ru' | 'en';
  autoSave: boolean;
  showFormulas: boolean;
  showKBK: boolean;
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  badge?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Сводка', icon: '📊', path: '/' },
  { id: 'ip', label: 'ИП', icon: '👤', path: '/ip' },
  { id: 'ooo-usn', label: 'ООО УСН', icon: '🏢', path: '/ooo-usn' },
  { id: 'ooo-nds', label: 'ООО с НДС', icon: '🏭', path: '/ooo-nds' },
  { id: 'contributions', label: 'Взносы', icon: '💰', path: '/contributions' },
  { id: 'assistant', label: 'AI Помощник', icon: '🤖', path: '/assistant' },
  { id: 'export', label: 'Экспорт', icon: '📄', path: '/export' },
  { id: 'ui-showcase', label: 'Витрина UI', icon: '🎨', path: '/ui-showcase' },
  { id: 'settings', label: 'Настройки', icon: '⚙️', path: '/settings' },
];
