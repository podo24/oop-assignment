import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

const bulbX = Array.from({ length: 6 }, (_, i) => 30 + i * 48)
// 전선은 y = 8 + 14·sin(π·x/300) 근사 곡선 위에 전구를 건다
const bulbY = (x: number) => 8 + 14 * Math.sin((Math.PI * x) / 300)

function Bulbs() {
  return (
    <svg aria-hidden viewBox="0 0 300 40" className="pointer-events-none absolute -top-5 left-0 h-10 w-full overflow-visible text-ink/50 lg:-top-[calc(var(--u)*20)] lg:h-[calc(var(--u)*40)]">
      <path d="M0 8Q150 36 300 8" fill="none" stroke="currentColor" strokeWidth={1.5} />
      {bulbX.map((x) => (
        <g key={x} transform={`translate(${x} ${bulbY(x)})`}>
          <rect x={-2.5} y={0} width={5} height={5} fill="currentColor" />
          <circle cy={11} r={6} className="fill-bulb stroke-ink/30 dark:stroke-none dark:drop-shadow-[0_0_6px_var(--bulb)]" />
        </g>
      ))}
    </svg>
  )
}

// 모바일·데스크톱 모두 위/아래 선반 두 줄. 모바일은 가로 스크롤 없이 폭에 맞춘다 (D70).
export function ShelfRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-end gap-[0.1875rem] border-b-8 border-wood lg:h-1/2 lg:gap-[calc(var(--u)*3)] lg:border-b-[length:calc(var(--u)*8)] lg:px-[calc(var(--u)*12)]">
      {children}
    </div>
  )
}

export function Shelf({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative w-full max-w-[26.25rem] rounded-md bg-wood p-3 lg:h-[calc(var(--u)*380)] lg:w-[calc(var(--u)*300)] lg:max-w-none lg:p-[calc(var(--u)*12)]", className)}>
      <Bulbs />
      <div className="flex flex-col rounded-sm bg-paper-2 px-3 pt-8 lg:h-full lg:items-stretch lg:gap-0 lg:p-0">
        {children}
      </div>
    </div>
  )
}
