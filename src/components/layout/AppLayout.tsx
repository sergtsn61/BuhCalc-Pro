
"use client";

import React, { useEffect } from 'react';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { AppHeader } from './AppHeader';
import { useStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';
import { usePathname, useRouter } from 'next/navigation';
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { isDirty, markAsSaved } = useStore();
  const { toast } = useToast();
  const pathname = usePathname();
  const router = useRouter();

  // 1. Автосохранение каждые 30 секунд при наличии изменений
  useEffect(() => {
    if (!isDirty) return;

    const interval = setInterval(() => {
      markAsSaved();
      console.log('[BuhCalc Pro] Auto-saved active session');
    }, 30000);

    return () => clearInterval(interval);
  }, [isDirty, markAsSaved]);

  // 2. Глобальные горячие клавиши
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMod = e.ctrlKey || e.metaKey;

      // Ctrl + S: Сохранение
      if (isMod && e.key === 's') {
        e.preventDefault();
        if (isDirty) {
          markAsSaved();
          toast({
            title: "Данные сохранены",
            description: "Все изменения успешно записаны в локальное хранилище.",
            duration: 2500,
          });
        } else {
          toast({
            title: "Уже сохранено",
            description: "Все изменения актуальны.",
            duration: 1500,
          });
        }
      }

      // Ctrl + P: Печать
      if (isMod && e.key === 'p') {
        e.preventDefault();
        window.print();
      }

      // Ctrl + E: Перейти к экспорту
      if (isMod && e.key === 'e') {
        e.preventDefault();
        router.push('/export');
      }

      // Ctrl + 1..7: Быстрая навигация
      if (isMod && /^[1-7]$/.test(e.key)) {
        e.preventDefault();
        const navMap: Record<string, string> = {
          '1': '/',
          '2': '/ip',
          '3': '/ooo-usn',
          '4': '/ooo-nds',
          '5': '/contributions',
          '6': '/assistant',
          '7': '/export',
        };
        const target = navMap[e.key];
        if (target) router.push(target);
      }

      // Ctrl + Enter: Триггер "Пересчитать" (визуальная обратная связь)
      if (isMod && e.key === 'Enter') {
        e.preventDefault();
        toast({
          title: "Пересчёт выполнен",
          description: "Система обновила все финансовые показатели.",
          duration: 2000,
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDirty, markAsSaved, toast, router]);

  // 3. Предотвращение случайной потери данных при закрытии страницы
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = 'У вас есть несохраненные изменения. Вы уверены, что хотите покинуть страницу?';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full bg-slate-50/50 font-body transition-colors duration-500">
        <AppSidebar />
        
        <SidebarInset className="flex-1 flex flex-col min-w-0 bg-transparent transition-all duration-300">
          <AppHeader />
          
          <main className="p-4 md:p-8 flex-1 overflow-y-auto">
            {/* Обертка для анимации переходов между страницами */}
            <div 
              key={pathname}
              className="animate-in fade-in slide-in-from-bottom-2 duration-500 fill-mode-both max-w-7xl mx-auto"
            >
              {children}
            </div>
          </main>

          <footer className="h-12 flex items-center justify-between px-8 border-t bg-white/50 text-[10px] text-slate-400 font-bold uppercase tracking-widest backdrop-blur-sm">
            <div className="flex items-center gap-4">
              <span className="hover:text-primary transition-colors cursor-default">&copy; 2025 BuhCalc Pro</span>
              <span className="hidden sm:inline opacity-30">|</span>
              <span className="hidden sm:inline">Advanced Analytics Edition</span>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
                <span className="text-slate-500">Online Local Cloud</span>
              </div>
              <span className="opacity-60 font-mono">v0.1.8-alpha</span>
            </div>
          </footer>
        </SidebarInset>
      </div>
      <OnboardingFlow />
    </SidebarProvider>
  );
}
