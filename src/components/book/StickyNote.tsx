import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export function StickyNote({ children, rotate = 0, className }: {
  children: ReactNode
  rotate?: number
  className?: string
}) {
  return (
    <div
      className={cn("w-[8.5rem] whitespace-pre-line bg-sticky p-2.5 text-xs font-semibold leading-snug text-ink-fixed shadow-obj", className)}
      style={{ rotate: `${rotate}deg` }}
    >
      {children}
    </div>
  )
}
