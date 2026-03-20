"use client";

import React from 'react';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { AppHeader } from './AppHeader';

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full bg-slate-50/50 font-body">
        {/* Sidebar (260px / 72px) */}
        <AppSidebar />
        
        <SidebarInset className="flex-1 flex flex-col min-w-0 bg-transparent">
          {/* Header (64px) */}
          <AppHeader />
          
          {/* Main Content (Scrollable, padding 24px) */}
          <main className="p-6 flex-1 overflow-y-auto">
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
              {children}
            </div>
          </main>

          {/* Footer (32px) */}
          <footer className="h-8 flex items-center justify-between px-6 border-t bg-white/50 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
            <span>&copy; 2024 BuhCalc Pro</span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                Система активна
              </span>
              <span>v0.1.2</span>
            </div>
          </footer>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
