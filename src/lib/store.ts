
"use client";

import { useState, useEffect } from 'react';
import { BusinessProfile, QuarterData, AppSettings } from './types';

const STORAGE_KEYS = {
  PROFILE: 'buhcalc_profile',
  TRACKING: 'buhcalc_tracking',
  SETTINGS: 'buhcalc_settings',
};

const defaultProfile: BusinessProfile = {
  legalEntityType: 'IP',
  inn: '',
  name: 'Мой Бизнес',
  region: '77',
  usnType: 'income',
  usnRate: 6,
  hasEmployees: false,
  employeeCount: 0,
  isSmallBusiness: true,
  reducedRates: false,
  itCompany: false,
};

const defaultSettings: AppSettings = {
  roundingMode: 'nearest',
  theme: 'light',
  language: 'ru',
  autoSave: true,
  showFormulas: true,
  showKBK: false,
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
