import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

// ink: 실물 오브제 위 도장처럼 색을 고정해야 할 때 (tone 대신 쓴다)
export function Stamp({ children, rotate = 0, tone = "blue", ink, className }: {
  children: ReactNode
  rotate?: number
  tone?: "blue" | "green" | "ink"
  ink?: string
  className?: string
}) {
  const color = ink ? "" : { blue: "border-blue-deep text-blue-deep", green: "border-green-deep text-green-deep", ink: "border-ink text-ink" }[tone]
  return (
    <div
      // 챕터 장면에서 오브제가 등장할 때 1.3배에서 튀며 자리 잡는다
      className={cn(
        "flex size-[4.5rem] shrink-0 items-center justify-center rounded-full border-2 p-1 opacity-90 transition-[scale,opacity] duration-(--dur-slow) ease-(--ease-spring) lg:size-24",
        "group-data-[in=false]/item:scale-[1.3] group-data-[in=false]/item:opacity-0",
        color,
        className,
      )}
      style={{ rotate: `${rotate}deg`, ...(ink && { color: ink, borderColor: ink }) }}
    >
      <span className={cn("flex size-full items-center justify-center rounded-full border px-1 text-center text-[0.6875rem] font-bold uppercase leading-tight tracking-wide lg:text-[0.8125rem]", color || "border-current")}>
        {children}
      </span>
    </div>
  )
}
