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
  Home 
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function AppHeader() {
  const pathname = usePathname();
  const { profile, isLoaded } = useStore();
  
  const currentItem = NAV_ITEMS.find(i => i.path === pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-white px-4 md:px-6 shadow-sm">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="text-slate-500 hover:text-primary-600 transition-colors" />
        
        {/* Breadcrumbs */}
        <nav className="hidden md:flex items-center gap-2 text-sm font-medium">
          <Home className="h-4 w-4 text-slate-400" />
          <ChevronRight className="h-4 w-4 text-slate-300" />
          <span className="text-slate-500">BuhCalc Pro</span>
          {currentItem && pathname !== '/' && (
            <>
              <ChevronRight className="h-4 w-4 text-slate-300" />
              <span className="text-primary-700 font-bold">{currentItem.label}</span>
            </>
          )}
          {pathname === '/' && (
            <>
              <ChevronRight className="h-4 w-4 text-slate-300" />
              <span className="text-primary-700 font-bold">Сводка</span>
            </>
          )}
        </nav>
      </div>

      <div className="flex items-center gap-3 md:gap-6">
        {isLoaded && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-100 transition-all hover:bg-white hover:shadow-sm">
            <Building2 className="h-4 w-4 text-primary-600" />
            <span className="text-sm font-bold text-slate-700 truncate max-w-[120px] md:max-w-[200px]">
              {profile.name || 'Организация'}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="bg-accent/10 text-accent hover:bg-accent/20 border-accent/20 rounded-lg px-2 py-1 font-bold flex gap-1.5 items-center">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>2024 Q4</span>
          </Badge>
        </div>
      </div>
    </header>
  );
}
