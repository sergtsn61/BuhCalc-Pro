
"use client";

import React from 'react';
import { usePathname } from 'next/navigation';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { TrendingUp } from 'lucide-react';
import { NAV_ITEMS } from '@/lib/types';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const currentItem = NAV_ITEMS.find(i => i.path === pathname);

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full bg-slate-50/50">
        <AppSidebar />
        <SidebarInset className="flex-1 flex flex-col min-w-0 bg-transparent">
          <header className="sticky top-0 z-30 flex h-16 items-center border-b bg-white/80 backdrop-blur-md px-6 shadow-sm">
            <SidebarTrigger className="mr-4 text-slate-500 hover:text-primary-600 transition-colors" />
            <div className="flex-1">
              <h2 className="text-lg font-bold text-slate-800 tracking-tight">
                {currentItem?.label || 'BuhCalc Pro'}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-wider">Live Stats</span>
              </div>
            </div>
          </header>
          <main className="p-4 md:p-8 flex-1">
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
