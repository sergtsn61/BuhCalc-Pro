import * as React from "react"
import { cn } from "@/lib/utils"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  suffix?: string
  error?: string
  hint?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, suffix, error, hint, id, ...props }, ref) => {
    const inputId = id || React.useId();
    
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label 
            htmlFor={inputId}
            className="text-sm font-semibold text-slate-700 ml-1 cursor-pointer"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <input
            id={inputId}
            type={type}
            className={cn(
              "flex h-11 w-full rounded-xl border border-input bg-background px-4 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 transition-all",
              suffix && "pr-12",
              error && "border-destructive focus-visible:ring-destructive/20",
              className
            )}
            ref={ref}
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
            {...props}
          />
          {suffix && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400 pointer-events-none" aria-hidden="true">
              {suffix}
            </div>
          )}
        </div>
        {error ? (
          <p id={`${inputId}-error`} className="text-[10px] text-destructive font-bold uppercase ml-1" role="alert">{error}</p>
        ) : hint ? (
          <p id={`${inputId}-hint`} className="text-[10px] text-muted-foreground ml-1">{hint}</p>
        ) : null}
      </div>
    )
  }
)
Input.displayName = "Input"

export { Input }