
"use client";

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { User } from 'lucide-react';

export default function IPPage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary-700">Индивидуальный предприниматель</h1>
          <p className="text-muted-foreground">Управление налогами и взносами для ИП.</p>
        </div>
        
        <Card className="shadow-xl border-none">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <User className="h-5 w-5 text-primary" />
              </div>
              <CardTitle>Обзор ИП</CardTitle>
            </div>
            <CardDescription>Раздел находится в разработке</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground italic">Здесь будут отображаться специфические расчеты для ИП на УСН и Патенте.</p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
