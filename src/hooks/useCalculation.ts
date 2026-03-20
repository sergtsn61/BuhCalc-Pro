
"use client";

import { useMemo } from 'react';
import { useStore } from '@/lib/store';
import { calculateIPUSN6, calculateIPUSN15 } from '@/utils/tax/ipTax';
import { calculateOOOUSN } from '@/utils/tax/oooTax';
import { calculateOOONDS } from '@/utils/tax/osnoTax';
import { EmployeeSalary, IPCalculationResult, OOOUSNResult, OOONDSResult } from '@/types/calculations';
import { toast } from '@/hooks/use-toast';

/**
 * Единый хук для выполнения всех налоговых расчетов приложения.
 * Автоматически определяет нужную логику на основе профиля бизнеса.
 */
export function useCalculation(overrideEmployees?: EmployeeSalary[]) {
  const { profile, tracking, isLoaded } = useStore();

  const calculation = useMemo(() => {
    if (!isLoaded) return { result: null, type: null, isReady: false };

    try {
      // 1. Расчет для ИП
      if (profile.legalEntityType === 'IP') {
        const quarters = [1, 2, 3, 4].map(q => {
          const t = tracking.find(item => item.period === `Q${q}`);
          return {
            quarter: q as 1 | 2 | 3 | 4,
            income: Number(t?.revenue) || 0,
            expenses: Number(t?.expenses) || 0,
            paidContributions: Number(t?.paidContributions) || 0,
            paidTaxAdvance: Number(t?.paidAdvances) || 0,
          };
        });

        const input = {
          taxSystem: (profile.taxSystem as any) || 'usn-6',
          year: profile.year,
          quarters,
          hasEmployees: profile.hasEmployees
        };

        const result = profile.taxSystem === 'usn-15' 
          ? calculateIPUSN15(input) 
          : calculateIPUSN6(input);

        return { result, type: 'IP', isReady: true };
      }

      // 2. Расчет для ООО на УСН
      if (profile.legalEntityType === 'OOO_USN') {
        const quarters = [1, 2, 3, 4].map(q => {
          const t = tracking.find(item => item.period === `Q${q}`);
          return {
            quarter: q as 1 | 2 | 3 | 4,
            income: Number(t?.revenue) || 0,
            expenses: Number(t?.expenses) || 0,
            salaryFund: Number(t?.salaryFund) || 0,
            paidContributions: Number(t?.paidContributions) || 0,
            paidTaxAdvance: Number(t?.paidAdvances) || 0,
          };
        });

        const result = calculateOOOUSN({
          taxSystem: (profile.taxSystem as any) || 'usn-6',
          year: profile.year,
          quarters,
          isSmallBusiness: profile.isSmallBusiness,
          employees: overrideEmployees || []
        });

        return { result, type: 'OOO_USN', isReady: true };
      }

      // 3. Расчет для ООО на ОСНО (НДС)
      if (profile.legalEntityType === 'OOO_NDS') {
        const quarters = [1, 2, 3, 4].map(q => {
          const t = tracking.find(item => item.period === `Q${q}`);
          return {
            quarter: q as 1 | 2 | 3 | 4,
            revenueWithNDS: Number(t?.revenue) || 0,
            expensesWithNDS: Number(t?.expenses) || 0,
            salaryExpenses: Number(t?.salaryFund) || 0,
            contributionExpenses: Number(t?.paidContributions) || 0,
            otherExpensesNoNDS: Number(t?.ndsIncoming) || 0,
            revenueWithoutNDS: 0,
            ndsFromSales: 0,
            expensesWithoutNDS: 0,
            ndsFromPurchases: 0
          } as any;
        });

        const result = calculateOOONDS({
          year: profile.year,
          quarters,
          employees: overrideEmployees || [],
          isSmallBusiness: profile.isSmallBusiness,
          ndsRate: 20,
          hasReducedNDS: false
        });

        return { result, type: 'OOO_NDS', isReady: true };
      }

      return { result: null, type: null, isReady: false };
    } catch (error) {
      console.error('Unified calculation error:', error);
      
      // Показываем ошибку пользователю
      toast({
        variant: "destructive",
        title: "Ошибка расчёта",
        description: "Проверьте корректность введённых данных. Некоторые значения могут быть слишком велики.",
      });

      return { result: null, type: null, isReady: false, error };
    }
  }, [profile, tracking, isLoaded, overrideEmployees]);

  return {
    ...calculation,
    isCalculating: !isLoaded
  };
}

export type CalculationResult = {
  result: IPCalculationResult | OOOUSNResult | OOONDSResult | null;
  type: 'IP' | 'OOO_USN' | 'OOO_NDS' | null;
  isReady: boolean;
  isCalculating: boolean;
  error?: any;
};
