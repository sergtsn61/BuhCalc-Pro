"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Minus, Plus, Info, AlertTriangle } from "lucide-react";
import { Button } from "./button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

interface NumberInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
  error?: string;
  tooltip?: string;
  allowDecimals?: boolean;
}

export function NumberInput({
  label,
  value,
  onChange,
  step = 1000,
  min = 0,
  max = 10000000000,
  suffix = "₽",
  error,
  tooltip,
  className,
  id,
  allowDecimals = true,
  ...props
}: NumberInputProps) {
  const [localError, setLocalError] = React.useState<string | null>(null);
  const inputId = id || React.useId();

  const formatDisplay = (val: number) => {
    if (isNaN(val)) return '0';
    return new Intl.NumberFormat('ru-RU', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(val);
  };

  const validateAndChange = (val: number) => {
    let cleanVal = val;
    if (cleanVal < min) {
      cleanVal = min;
      setLocalError(`Минимальное значение: ${min}`);
    } else if (cleanVal > max) {
      setLocalError(`Внимание: сумма превышает лимит (${formatDisplay(max)})`);
    } else if (cleanVal > 1000000000) {
      setLocalError("Предупреждение: сумма более 1 млрд ₽");
    } else {
      setLocalError(null);
    }

    if (allowDecimals) {
      cleanVal = Math.round(cleanVal * 100) / 100;
    } else {
      cleanVal = Math.floor(cleanVal);
    }
    onChange(cleanVal);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/\s/g, '').replace(',', '.');
    if (rawValue === '' || rawValue === '.') {
      onChange(0);
      return;
    }
    const numValue = parseFloat(rawValue);
    if (!isNaN(numValue)) {
      validateAndChange(numValue);
    }
  };

  const increment = () => validateAndChange(value + step);
  const decrement = () => validateAndChange(value - step);

  const hasError = !!error || !!localError;
  const isWarning = localError?.includes("Внимание") || localError?.includes("Предупреждение");

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <div className="flex items-center gap-2 ml-1">
          <label htmlFor={inputId} className="text-sm font-semibold text-slate-700 cursor-pointer">
            {label}
          </label>
          {tooltip && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button type="button" aria-label={`Пояснение к полю ${label}`} className="focus-visible:ring-primary/50 rounded-full">
                    <Info className="h-3.5 w-3.5 text-slate-300 hover:text-primary transition-colors" />
                  </button>
                </TooltipTrigger>
                <TooltipContent className="max-w-[200px] text-[10px] leading-relaxed">
                  {tooltip}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
      )}
      <div className="relative flex items-center">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="absolute left-1 h-9 w-9 rounded-lg border-none hover:bg-slate-100"
          onClick={decrement}
          disabled={value <= min}
          aria-label={`Уменьшить значение на ${step}`}
        >
          <Minus className="h-4 w-4" />
        </Button>
        
        <input
          id={inputId}
          type="text"
          value={formatDisplay(value)}
          onChange={handleInputChange}
          className={cn(
            "flex h-11 w-full rounded-xl border border-input bg-background px-12 py-2 text-center text-sm font-bold ring-offset-background focus-visible:outline-none focus-visible:ring-2 transition-all",
            hasError && !isWarning ? "border-destructive focus-visible:ring-destructive/20" : "focus-visible:ring-primary/20 focus-visible:border-primary",
            isWarning && "border-amber-400 focus-visible:ring-amber-200",
            className
          )}
          aria-invalid={hasError && !isWarning}
          {...props}
        />

        <div className="absolute right-12 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400 pointer-events-none" aria-hidden="true">
          {suffix}
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          className="absolute right-1 h-9 w-9 rounded-lg border-none hover:bg-slate-100"
          onClick={increment}
          disabled={value >= max}
          aria-label={`Увеличить значение на ${step}`}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      
      {hasError && (
        <div 
          className={cn(
            "flex items-center gap-1.5 text-[10px] font-bold uppercase ml-1 mt-1",
            isWarning ? "text-amber-700" : "text-destructive"
          )}
          role={isWarning ? undefined : "alert"}
        >
          {isWarning ? <AlertTriangle className="h-3 w-3" aria-hidden="true" /> : null}
          {error || localError}
        </div>
      )}
    </div>
  );
}