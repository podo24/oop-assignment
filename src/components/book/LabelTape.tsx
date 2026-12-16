import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export function LabelTape({ children, rotate = 0, className }: {
  children: ReactNode
  rotate?: number
  className?: string
}) {
  return (
    <p
      className={cn("w-fit rounded-[2px] bg-ink px-3 py-1.5 font-mono text-[0.8125rem] uppercase tracking-[0.08em] text-paper", className)}
      style={{ rotate: `${rotate}deg` }}
    >
      {children}
    </p>
  )
}
