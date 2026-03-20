
"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  UserCircle, 
  Calculator, 
  LineChart, 
  Settings, 
  MessageSquareQuote, 
  ArrowLeftRight,
  TrendingUp,
  FileText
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
  { name: 'Обзор', href: '/', icon: LayoutDashboard },
  { name: 'Профиль бизнеса', href: '/profile', icon: UserCircle },
  { name: 'Учет доходов', href: '/tracking', icon: Calculator },
  { name: 'Сравнение систем', href: '/comparison', icon: ArrowLeftRight },
  { name: 'Отчеты', href: '/reports', icon: FileText },
  { name: 'AI Помощник', href: '/assistant', icon: MessageSquareQuote },
  { name: 'Настройки', href: '/settings', icon: Settings },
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
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Enterprise</p>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-4">
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    tooltip={item.name}
                    className={cn(
                      "transition-all duration-200 py-6 px-4 rounded-xl",
                      pathname === item.href 
                        ? "bg-primary/10 text-primary font-semibold shadow-inner" 
                        : "hover:bg-accent/10"
                    )}
                  >
                    <Link href={item.href} className="flex items-center gap-3">
                      <item.icon className={cn("h-5 w-5", pathname === item.href ? "text-primary" : "text-muted-foreground")} />
                      <span className="text-sm">{item.name}</span>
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
                {navItems.find(i => i.href === pathname)?.name || 'BuhCalc Pro'}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-accent/10 px-3 py-1 rounded-full">
                <TrendingUp className="h-4 w-4 text-accent" />
                <span className="text-xs font-bold text-accent uppercase tracking-tighter">Live Calculations</span>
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
