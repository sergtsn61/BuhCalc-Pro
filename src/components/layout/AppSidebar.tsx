
"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Calculator, 
  ChevronLeft,
  LayoutDashboard,
  Settings,
  User,
  Building2,
  Factory,
  Coins,
  FileText,
  MessageSquareQuote
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  Sidebar, 
  SidebarContent, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
  SidebarRail
} from '@/components/ui/sidebar';

const iconMap: Record<string, any> = {
  dashboard: LayoutDashboard,
  settings: Settings,
  ip: User,
  'ooo-usn': Building2,
  'ooo-nds': Factory,
  contributions: Coins,
  export: FileText,
  assistant: MessageSquareQuote,
};

import { NAV_ITEMS } from '@/lib/types';

export function AppSidebar() {
  const pathname = usePathname();
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === 'collapsed';

  return (
    <Sidebar 
      collapsible="icon" 
      className="border-r border-slate-200 bg-white shadow-[1px_0_10px_rgba(0,0,0,0.02)] transition-all duration-300"
      style={{ 
        width: isCollapsed ? '72px' : '260px' 
      } as React.CSSProperties}
    >
      <SidebarHeader className="p-4 h-16 border-b border-slate-100 flex flex-row items-center justify-between overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="bg-primary-600 p-2 rounded-xl shadow-lg shadow-primary-600/20 shrink-0">
            <Calculator className="h-5 w-5 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col animate-in fade-in duration-300">
              <h1 className="text-lg font-black tracking-tighter text-slate-900 leading-none">
                БухКалк <span className="text-emerald-500">Pro</span>
              </h1>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">FinTech Solutions</span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="p-3">
        <SidebarMenu className="gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = iconMap[item.id] || FileText;
            const isActive = pathname === item.path;
            
            return (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  tooltip={item.label}
                  className={cn(
                    "h-11 px-3 rounded-lg transition-all duration-200 group",
                    isActive 
                      ? "bg-primary-600 text-white shadow-md shadow-primary-600/20 hover:bg-primary-700 hover:text-white" 
                      : "text-slate-500 hover:bg-slate-50 hover:text-primary-600"
                  )}
                >
                  <Link href={item.path} className="flex items-center gap-3">
                    <Icon className={cn(
                      "h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110",
                      isActive ? "text-white" : "text-slate-400 group-hover:text-primary-600"
                    )} />
                    {!isCollapsed && (
                      <span className="text-sm font-semibold truncate animate-in fade-in slide-in-from-left-2 duration-300">
                        {item.label}
                      </span>
                    )}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-slate-100 bg-slate-50/50">
        <div className={cn(
          "flex items-center text-slate-400",
          isCollapsed ? "justify-center" : "justify-between"
        )}>
          {!isCollapsed && (
            <span className="text-[10px] font-mono font-bold uppercase tracking-tighter animate-in fade-in duration-300">
              BuhCalc v0.1.2
            </span>
          )}
          <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
