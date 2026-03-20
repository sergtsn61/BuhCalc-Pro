
"use client";

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { FileText, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ExportPage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary-700">Экспорт данных</h1>
          <p className="text-muted-foreground">Выгрузка отчетов и расчетов в удобные форматы.</p>
        </div>
        
        <Card className="shadow-xl border-none">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <CardTitle>Доступные отчеты</CardTitle>
            </div>
            <CardDescription>Выберите формат для выгрузки</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <Button variant="outline" className="h-24 flex-col gap-2 rounded-2xl border-dashed">
              <Download className="h-6 w-6 text-primary" />
              <span>Скачать PDF (Налоговый отчет)</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2 rounded-2xl border-dashed">
              <Download className="h-6 w-6 text-accent" />
              <span>Скачать Excel (Таблица доходов)</span>
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
