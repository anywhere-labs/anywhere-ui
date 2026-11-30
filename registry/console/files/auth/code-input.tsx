"use client"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** Numeric one-time code input with autofill and wide monospace tracking. */
export function CodeInput({
  value,
  onChange,
  length = 6,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "value" | "onChange" | "type"> & {
  value: string
  onChange: (value: string) => void
  length?: number
}) {
  return (
    <Input
      type="text"
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern={`[0-9]{${length}}`}
      maxLength={length}
      placeholder={"0".repeat(length)}
      value={value}
      onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, length))}
      className={cn(
        "h-11 text-center font-mono text-lg tracking-[0.5em] placeholder:tracking-[0.5em]",
        className
      )}
      {...props}
    />
  )
}
