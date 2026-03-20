"use client";

import { useState, useEffect } from 'react';
import { useSettingsStore } from '@/store/settingsStore';

/**
 * Адаптер-хук для совместимости с существующими компонентами.
 * Обеспечивает плавный переход от старого стора на Zustand с сохранением API.
 */
export const useStore = () => {
  const store = useSettingsStore();
  const [isLoaded, setIsLoaded] = useState(false);

  // Исправляем возможные ошибки гидратации Next.js
  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return {
    ...store,
    isLoaded,
  };
};
