
"use client";

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Coins } from 'lucide-react';

export default function ContributionsPage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary-700">Страховые взносы</h1>
          <p className="text-muted-foreground">Учет фиксированных взносов ИП и взносов за сотрудников.</p>
        </div>
        
        <Card className="shadow-xl border-none">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-accent/10 rounded-lg">
                <Coins className="h-5 w-5 text-accent" />
              </div>
              <CardTitle>График взносов</CardTitle>
            </div>
            <CardDescription>Раздел находится в разработке</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground italic">Информация о платежах в ПФР, ФФОМС и ФСС.</p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
