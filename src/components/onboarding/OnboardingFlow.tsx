
"use client";

import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useSettingsStore } from '@/store/settingsStore';
import { 
  Sparkles, 
  UserCircle, 
  Calculator, 
  FileText, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export function OnboardingFlow() {
  const { hasSeenOnboarding, setHasSeenOnboarding } = useSettingsStore();
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  if (hasSeenOnboarding) return null;

  const nextStep = () => {
    if (step < totalSteps) setStep(step + 1);
    else setHasSeenOnboarding(true);
  };

  const steps = [
    {
      title: "Добро пожаловать в BuhCalc Pro",
      description: "Ваш персональный финансовый ассистент для точного расчета налогов и взносов в соответствии с законодательством РФ 2025 года.",
      icon: Sparkles,
      color: "text-amber-500",
      bg: "bg-amber-50"
    },
    {
      title: "Настройте свой профиль",
      description: "Укажите форму собственности (ИП или ООО) и систему налогообложения в разделе настроек. Это обеспечит максимальную точность расчетов.",
      icon: UserCircle,
      color: "text-primary",
      bg: "bg-primary/10"
    },
    {
      title: "Профессиональные расчеты",
      description: "Вносите данные поквартально. Система автоматически рассчитает УСН, НДС, прибыль, НДФЛ и страховые взносы с учетом всех льгот.",
      icon: Calculator,
      color: "text-emerald-500",
      bg: "bg-emerald-50"
    },
    {
      title: "Готовая отчетность",
      description: "Экспортируйте результаты в PDF или Excel за считанные секунды. Календарь платежей напомнит о важных дедлайнах.",
      icon: FileText,
      color: "text-blue-500",
      bg: "bg-blue-50"
    }
  ];

  const currentStep = steps[step - 1];

  return (
    <Dialog open={!hasSeenOnboarding} onOpenChange={() => {}}>
      <DialogContent className="max-w-md rounded-[2.5rem] p-0 overflow-hidden border-none shadow-2xl">
        <div className="bg-slate-900 p-12 flex flex-col items-center justify-center relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[60px] rounded-full -translate-y-16 translate-x-16" />
          <div className={cn("p-6 rounded-3xl mb-6 shadow-xl", currentStep.bg)}>
            <currentStep.icon className={cn("h-12 w-12", currentStep.color)} />
          </div>
          <div className="space-y-2 text-center relative z-10">
            <DialogTitle className="text-2xl font-black text-white">{currentStep.title}</DialogTitle>
            <DialogDescription className="text-slate-400 text-sm leading-relaxed">
              {currentStep.description}
            </DialogDescription>
          </div>
        </div>

        <div className="p-8 space-y-6 bg-white">
          <div className="space-y-2">
            <div className="flex justify-between text-[10px] font-black uppercase text-slate-400 tracking-widest">
              <span>Шаг {step} из {totalSteps}</span>
              <span>{Math.round((step / totalSteps) * 100)}%</span>
            </div>
            <Progress value={(step / totalSteps) * 100} className="h-1.5" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button 
              variant="ghost" 
              onClick={() => setHasSeenOnboarding(true)}
              className="rounded-xl text-slate-400 font-bold hover:text-slate-600"
            >
              Пропустить
            </Button>
            <Button 
              onClick={nextStep}
              className="rounded-xl font-black gap-2 shadow-lg shadow-primary/20"
            >
              {step === totalSteps ? 'Начать работу' : 'Далее'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="pt-4 border-t flex items-center gap-2 justify-center">
            <ShieldCheck className="h-3 w-3 text-emerald-500" />
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Все расчеты соответствуют НК РФ 2025</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
