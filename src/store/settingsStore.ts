import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { BusinessProfile, TaxRates, AppSettings, QuarterData } from '@/lib/types';

export const DEFAULT_TAX_RATES: TaxRates = {
  usnIncomeRate: 6,
  usnIncomeExpenseRate: 15,
  usnMinTaxRate: 1,
  ndsRate: 20,
  ndsReducedRate: 10,
  profitTaxRate: 20,
  profitTaxFederal: 3,
  profitTaxRegional: 17,
  ndflRate: 13,
  ndflHighRate: 15,
  pensionRate: 22,
  medicalRate: 5.1,
  socialRate: 2.9,
  accidentRate: 0.2,
  unifiedRate: 30,
  unifiedReducedRate: 15,
  unifiedLimit: 2225000,
  ipFixedContribution: 49500,
  ipAdditionalPensionRate: 1,
  ipPensionMax: 250000,
};

const DEFAULT_PROFILE: BusinessProfile = {
  name: 'Мой Бизнес',
  inn: '',
  legalEntityType: 'IP',
  taxSystem: 'usn-6',
  region: '77',
  year: 2024,
  currentQuarter: 'q4',
  hasEmployees: false,
  employeeCount: 0,
  isSmallBusiness: true,
  itCompany: false,
  reducedRates: false,
  usnType: 'income',
  usnRate: 6,
};

const DEFAULT_SETTINGS: AppSettings = {
  roundingMode: 'nearest',
  theme: 'light',
  language: 'ru',
  autoSave: true,
  showFormulas: true,
  showKBK: false,
  numberFormat: 'spaces',
  showHints: true,
  taxRates: DEFAULT_TAX_RATES,
};

interface SettingsState {
  profile: BusinessProfile;
  tracking: QuarterData[];
  settings: AppSettings;
  updateProfile: (profile: Partial<BusinessProfile>) => void;
  updateTracking: (tracking: QuarterData[]) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  updateTaxRates: (rates: Partial<TaxRates>) => void;
  resetToDefaults: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      profile: DEFAULT_PROFILE,
      tracking: [],
      settings: DEFAULT_SETTINGS,
      updateProfile: (newProfile) => set((state) => ({ 
        profile: { ...state.profile, ...newProfile } 
      })),
      updateTracking: (tracking) => set({ tracking }),
      updateSettings: (newSettings) => set((state) => ({ 
        settings: { ...state.settings, ...newSettings } 
      })),
      updateTaxRates: (newRates) => set((state) => ({
        settings: {
          ...state.settings,
          taxRates: { ...state.settings.taxRates, ...newRates }
        }
      })),
      resetToDefaults: () => set({
        profile: DEFAULT_PROFILE,
        tracking: [],
        settings: DEFAULT_SETTINGS,
      }),
    }),
    {
      name: 'buhcalc-pro-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// Селекторы для удобного использования
export const selectProfile = (state: SettingsState) => state.profile;
export const selectTracking = (state: SettingsState) => state.tracking;
export const selectSettings = (state: SettingsState) => state.settings;
export const selectTaxRates = (state: SettingsState) => state.settings.taxRates;
