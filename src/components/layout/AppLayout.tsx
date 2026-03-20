"use client";

import React, { useEffect } from 'react';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { AppHeader } from './AppHeader';
import { useStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { isDirty, markAsSaved } = useStore();
  const { toast } = useToast();

  // 1. Автосохранение каждые 30 секунд при наличии изменений
  useEffect(() => {
    if (!isDirty) return;

    const interval = setInterval(() => {
      markAsSaved();
      console.log('[BuhCalc Pro] Auto-saved active session');
    }, 30000);

    return () => clearInterval(interval);
  }, [isDirty, markAsSaved]);

  // 2. Глобальные горячие клавиши (Ctrl+S / Cmd+S)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (isDirty) {
          markAsSaved();
          toast({
            title: "Данные сохранены",
            description: "Все изменения успешно записаны в локальное хранилище.",
            duration: 2500,
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDirty, markAsSaved, toast]);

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
      <div className="flex min-h-screen w-full bg-slate-50/50 font-body">
        <AppSidebar />
        
        <SidebarInset className="flex-1 flex flex-col min-w-0 bg-transparent">
          <AppHeader />
          
          <main className="p-6 flex-1 overflow-y-auto">
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
              {children}
            </div>
          </main>

          <footer className="h-10 flex items-center justify-between px-6 border-t bg-white/50 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
            <div className="flex items-center gap-4">
              <span>&copy; 2025 BuhCalc Pro</span>
              <span className="hidden sm:inline opacity-30">|</span>
              <span className="hidden sm:inline">Professional FinTech Edition</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                Локальный режим активен
              </div>
              <span className="opacity-60">v0.1.5</span>
            </div>
          </footer>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
