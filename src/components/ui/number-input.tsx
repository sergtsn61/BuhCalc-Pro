
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Minus, Plus, Info } from "lucide-react";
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
}

export function NumberInput({
  label,
  value,
  onChange,
  step = 1000,
  min = 0,
  max,
  suffix = "₽",
  error,
  tooltip,
  className,
  ...props
}: NumberInputProps) {
  // Форматирование для отображения: 1 000 000
  const formatDisplay = (val: number) => {
    return new Intl.NumberFormat('ru-RU').format(val);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/\s/g, '').replace(',', '.');
    const numValue = parseFloat(rawValue);
    if (!isNaN(numValue)) {
      if (max !== undefined && numValue > max) return;
      onChange(numValue);
    } else if (rawValue === '') {
      onChange(0);
    }
  };

  const increment = () => {
    const newVal = value + step;
    if (max === undefined || newVal <= max) onChange(newVal);
  };

  const decrement = () => {
    const newVal = value - step;
    if (newVal >= min) onChange(newVal);
  };

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <div className="flex items-center gap-2 ml-1">
          <label className="text-sm font-semibold text-slate-700">
            {label}
          </label>
          {tooltip && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-3.5 w-3.5 text-slate-300 hover:text-primary transition-colors cursor-help" />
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
        >
          <Minus className="h-4 w-4" />
        </Button>
        
        <input
          type="text"
          value={formatDisplay(value)}
          onChange={handleInputChange}
          className={cn(
            "flex h-11 w-full rounded-xl border border-input bg-background px-12 py-2 text-center text-sm font-bold ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary transition-all",
            error && "border-destructive focus-visible:ring-destructive/20",
            className
          )}
          {...props}
        />

        <div className="absolute right-12 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400 pointer-events-none">
          {suffix}
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          className="absolute right-1 h-9 w-9 rounded-lg border-none hover:bg-slate-100"
          onClick={increment}
          disabled={max !== undefined && value >= max}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      {error && <p className="text-[10px] text-destructive font-bold uppercase ml-1">{error}</p>}
    </div>
  );
}
