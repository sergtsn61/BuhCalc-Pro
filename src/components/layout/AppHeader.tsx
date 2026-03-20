"use client";

import React from 'react';
import { usePathname } from 'next/navigation';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useStore } from '@/lib/store';
import { NAV_ITEMS } from '@/lib/types';
import { 
  Building2, 
  CalendarDays, 
  ChevronRight, 
  Home,
  Cloud,
  Check,
  CloudUpload,
  Clock,
  Save
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function AppHeader() {
  const pathname = usePathname();
  const { profile, isLoaded, isDirty, lastSavedAt, markAsSaved } = useStore();
  
  const currentItem = NAV_ITEMS.find(i => i.path === pathname);

  const formattedTime = lastSavedAt ? new Date(lastSavedAt).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }) : '';

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-white/80 backdrop-blur-md px-4 md:px-6 shadow-sm">
      <div className="flex items-center gap-4">
        <SidebarTrigger 
          className="text-slate-500 hover:text-primary-600 transition-colors" 
          aria-label="Переключить боковое меню"
        />
        
        {/* Breadcrumbs */}
        <nav className="hidden lg:flex items-center gap-2 text-sm font-medium" aria-label="Путь к текущей странице">
          <Home className="h-4 w-4 text-slate-400" aria-hidden="true" />
          <ChevronRight className="h-4 w-4 text-slate-300" aria-hidden="true" />
          <span className="text-slate-500">BuhCalc Pro</span>
          {currentItem && pathname !== '/' && (
            <>
              <ChevronRight className="h-4 w-4 text-slate-300" aria-hidden="true" />
              <span className="text-primary-700 font-bold">{currentItem.label}</span>
            </>
          )}
          {pathname === '/' && (
            <>
              <ChevronRight className="h-4 w-4 text-slate-300" aria-hidden="true" />
              <span className="text-primary-700 font-bold">Сводка</span>
            </>
          )}
        </nav>
      </div>

      <div className="flex items-center gap-3 md:gap-6">
        {/* Sync Status Indicator */}
        <div className="flex items-center gap-3 pr-4 border-r border-slate-100">
          {isDirty ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 animate-pulse border border-amber-100" role="status" aria-label="Есть несохраненные изменения">
              <CloudUpload className="h-4 w-4" aria-hidden="true" />
              <div className="flex flex-col leading-none">
                <span className="text-[10px] font-black uppercase tracking-tight">Изменено</span>
                <span className="text-[8px] font-bold opacity-70">Требуется сохранение</span>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6 ml-1 hover:bg-amber-200/50"
                onClick={() => markAsSaved()}
                aria-label="Сохранить изменения вручную"
              >
                <Save className="h-3.5 w-3.5" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100 group transition-all hover:bg-emerald-100/50" role="status" aria-label={`Данные сохранены в ${formattedTime}`}>
              <div className="relative">
                <Cloud className="h-4 w-4" aria-hidden="true" />
                <Check className="h-2 w-2 absolute -right-0.5 -bottom-0.5 bg-emerald-50 rounded-full" aria-hidden="true" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-[10px] font-black uppercase tracking-tight">Сохранено</span>
                <span className="text-[8px] font-bold opacity-70 flex items-center gap-1">
                  <Clock className="h-2 w-2" aria-hidden="true" /> {formattedTime}
                </span>
              </div>
            </div>
          )}
        </div>

        {isLoaded && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-100 transition-all hover:bg-white hover:shadow-sm" aria-label={`Текущая организация: ${profile.name || 'Не указана'}`}>
            <Building2 className="h-4 w-4 text-primary-600" aria-hidden="true" />
            <span className="text-sm font-bold text-slate-700 truncate max-w-[120px] md:max-w-[200px]">
              {profile.name || 'Организация'}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="bg-accent/10 text-accent hover:bg-accent/20 border-accent/20 rounded-lg px-2.5 py-1 font-bold flex gap-1.5 items-center transition-all" aria-label={`Отчетный год: ${profile.year}`}>
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{profile.year} год</span>
          </Badge>
        </div>
      </div>
    </header>
  );
}