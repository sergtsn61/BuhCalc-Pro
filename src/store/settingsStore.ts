import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { BusinessProfile, TaxRates, AppSettings, QuarterData, AiSettings } from '@/lib/types';
import { TAX_RATES_2025 } from '@/utils/tax/constants';

export const DEFAULT_TAX_RATES: TaxRates = {
  usnIncomeRate: TAX_RATES_2025.USN_INCOME,
  usnIncomeExpenseRate: TAX_RATES_2025.USN_INCOME_EXPENSE,
  usnMinTaxRate: TAX_RATES_2025.USN_MIN_TAX,
  ndsRate: TAX_RATES_2025.NDS_STANDARD,
  ndsReducedRate: TAX_RATES_2025.NDS_REDUCED,
  profitTaxRate: TAX_RATES_2025.PROFIT_TAX,
  profitTaxFederal: TAX_RATES_2025.PROFIT_TAX_FEDERAL,
  profitTaxRegional: TAX_RATES_2025.PROFIT_TAX_REGIONAL,
  ndflRate: TAX_RATES_2025.NDFL_STANDARD,
  ndflHighRate: TAX_RATES_2025.NDFL_HIGH,
  pensionRate: TAX_RATES_2025.PENSION_RATE,
  medicalRate: TAX_RATES_2025.MEDICAL_RATE,
  socialRate: TAX_RATES_2025.SOCIAL_RATE,
  accidentRate: TAX_RATES_2025.ACCIDENT_RATE_DEFAULT,
  unifiedRate: TAX_RATES_2025.UNIFIED_RATE,
  unifiedReducedRate: TAX_RATES_2025.UNIFIED_REDUCED_RATE,
  unifiedLimit: TAX_RATES_2025.UNIFIED_LIMIT_2025,
  ipFixedContribution: TAX_RATES_2025.IP_FIXED_2025,
  ipAdditionalPensionRate: TAX_RATES_2025.IP_ADDITIONAL_PENSION_RATE,
  ipPensionMax: TAX_RATES_2025.IP_ADDITIONAL_PENSION_MAX,
};

const DEFAULT_AI_SETTINGS: AiSettings = {
  provider: 'google',
  ollamaBaseUrl: 'http://localhost:11434',
  model: 'googleai/gemini-2.5-flash',
  systemPrompt: 'Вы — экспертный ИИ-ассистент по налогам РФ. Помогайте пользователям разбираться в законодательстве, терминах и расчетах на основе предоставленного профиля бизнеса.',
  temperature: 0.7,
  topP: 0.9,
  numCtx: 4096,
};

const DEFAULT_PROFILE: BusinessProfile = {
  name: 'Мой Бизнес',
  inn: '',
  legalEntityType: 'IP',
  taxSystem: 'usn-6',
  region: '77',
  year: 2025,
  currentQuarter: 'q1',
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
  ai: DEFAULT_AI_SETTINGS,
};

interface SettingsState {
  profile: BusinessProfile;
  tracking: QuarterData[];
  settings: AppSettings;
  isDirty: boolean;
  lastSavedAt: string | null;
  hasSeenOnboarding: boolean;
  updateProfile: (profile: Partial<BusinessProfile>) => void;
  updateTracking: (tracking: QuarterData[]) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  updateTaxRates: (rates: Partial<TaxRates>) => void;
  updateAiSettings: (ai: Partial<AiSettings>) => void;
  markAsSaved: () => void;
  setHasSeenOnboarding: (val: boolean) => void;
  resetToDefaults: () => void;
  importFullState: (data: { profile: BusinessProfile; tracking: QuarterData[]; settings: AppSettings }) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      profile: DEFAULT_PROFILE,
      tracking: [],
      settings: DEFAULT_SETTINGS,
      isDirty: false,
      lastSavedAt: new Date().toISOString(),
      hasSeenOnboarding: false,
      updateProfile: (newProfile) => set((state) => ({ 
        profile: { ...state.profile, ...newProfile },
        isDirty: true
      })),
      updateTracking: (tracking) => set({ tracking, isDirty: true }),
      updateSettings: (newSettings) => set((state) => ({ 
        settings: { ...state.settings, ...newSettings },
        isDirty: true
      })),
      updateTaxRates: (newRates) => set((state) => ({
        settings: {
          ...state.settings,
          taxRates: { ...state.settings.taxRates, ...newRates }
        },
        isDirty: true
      })),
      updateAiSettings: (newAi) => set((state) => ({
        settings: {
          ...state.settings,
          ai: { ...state.settings.ai, ...newAi }
        },
        isDirty: true
      })),
      markAsSaved: () => set({ 
        isDirty: false, 
        lastSavedAt: new Date().toISOString() 
      }),
      setHasSeenOnboarding: (val) => set({ hasSeenOnboarding: val }),
      resetToDefaults: () => set({
        profile: DEFAULT_PROFILE,
        tracking: [],
        settings: DEFAULT_SETTINGS,
        isDirty: false,
        hasSeenOnboarding: false,
        lastSavedAt: new Date().toISOString()
      }),
      importFullState: (data) => set({
        profile: data.profile,
        tracking: data.tracking,
        settings: data.settings,
        isDirty: false,
        lastSavedAt: new Date().toISOString()
      }),
    }),
    {
      name: 'buhcalc-pro-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        profile: state.profile,
        tracking: state.tracking,
        settings: state.settings,
        lastSavedAt: state.lastSavedAt,
        hasSeenOnboarding: state.hasSeenOnboarding,
      }),
    }
  )
);
