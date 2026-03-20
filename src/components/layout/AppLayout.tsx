
"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Settings, 
  User, 
  Building2, 
  Factory, 
  Coins, 
  FileText,
  Calculator,
  TrendingUp,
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
  SidebarProvider,
  SidebarTrigger,
  SidebarInset
} from '@/components/ui/sidebar';

const navItems = [
  { id: 'dashboard', label: 'Сводка', icon: LayoutDashboard, path: '/' },
  { id: 'settings', label: 'Настройки', icon: Settings, path: '/settings' },
  { id: 'ip', label: 'ИП', icon: User, path: '/ip' },
  { id: 'ooo-usn', label: 'ООО УСН', icon: Building2, path: '/ooo-usn' },
  { id: 'ooo-nds', label: 'ООО с НДС', icon: Factory, path: '/ooo-nds' },
  { id: 'contributions', label: 'Взносы', icon: Coins, path: '/contributions' },
  { id: 'export', label: 'Экспорт', icon: FileText, path: '/export' },
  { id: 'assistant', label: 'AI Помощник', icon: MessageSquareQuote, path: '/assistant' },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full">
        <Sidebar className="border-r border-sidebar-border bg-sidebar shadow-sm">
          <SidebarHeader className="p-6 border-b border-sidebar-border">
            <div className="flex items-center gap-3">
              <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/20">
                <Calculator className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-sidebar-primary">BuhCalc <span className="text-accent">Pro</span></h1>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">v0.1</p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-4">
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.path}
                    tooltip={item.label}
                    className={cn(
                      "transition-all duration-200 py-6 px-4 rounded-xl",
                      pathname === item.path 
                        ? "bg-primary/10 text-primary font-semibold shadow-inner" 
                        : "hover:bg-accent/10"
                    )}
                  >
                    <Link href={item.path} className="flex items-center gap-3">
                      <item.icon className={cn("h-5 w-5", pathname === item.path ? "text-primary" : "text-muted-foreground")} />
                      <span className="text-sm">{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <SidebarInset className="flex-1 bg-background">
          <header className="sticky top-0 z-30 flex h-16 items-center border-b bg-card/50 backdrop-blur-md px-6 shadow-sm">
            <SidebarTrigger className="mr-4" />
            <div className="flex-1">
              <h2 className="text-lg font-semibold capitalize text-foreground/80">
                {navItems.find(i => i.path === pathname)?.label || 'BuhCalc Pro'}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-accent/10 px-3 py-1 rounded-full">
                <TrendingUp className="h-4 w-4 text-accent" />
                <span className="text-xs font-bold text-accent uppercase tracking-tighter">Live Stats</span>
              </div>
            </div>
          </header>
          <main className="p-4 md:p-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
