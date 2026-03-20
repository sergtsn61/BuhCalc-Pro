
"use client";

import { useState, useEffect } from 'react';
import { BusinessProfile, QuarterData, AppSettings, TaxRates } from './types';

const STORAGE_KEYS = {
  PROFILE: 'buhcalc_profile',
  TRACKING: 'buhcalc_tracking',
  SETTINGS: 'buhcalc_settings',
};

const defaultTaxRates: TaxRates = {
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
};

const defaultProfile: BusinessProfile = {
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

const defaultSettings: AppSettings = {
  roundingMode: 'nearest',
  theme: 'light',
  language: 'ru',
  autoSave: true,
  showFormulas: true,
  showKBK: false,
  numberFormat: 'spaces',
  showHints: true,
  taxRates: defaultTaxRates,
};

export const useStore = () => {
  const [profile, setProfile] = useState<BusinessProfile>(defaultProfile);
  const [tracking, setTracking] = useState<QuarterData[]>([]);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const p = localStorage.getItem(STORAGE_KEYS.PROFILE);
    const t = localStorage.getItem(STORAGE_KEYS.TRACKING);
    const s = localStorage.getItem(STORAGE_KEYS.SETTINGS);

    if (p) setProfile(JSON.parse(p));
    if (t) setTracking(JSON.parse(t));
    if (s) setSettings(JSON.parse(s));
    setIsLoaded(true);
  }, []);

  const updateProfile = (newProfile: BusinessProfile) => {
    setProfile(newProfile);
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(newProfile));
  };

  const updateTracking = (newData: QuarterData[]) => {
    setTracking(newData);
    localStorage.setItem(STORAGE_KEYS.TRACKING, JSON.stringify(newData));
  };

  const updateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(newSettings));
  };

  return { profile, tracking, settings, updateProfile, updateTracking, updateSettings, isLoaded };
};
