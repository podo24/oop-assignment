import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

const svg = "shrink-0 fill-none stroke-current"
const stroke = { strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" } as const

// 화살표: 모바일은 아래(책장), 데스크톱은 오른쪽(책장)을 가리킨다.
export function HandNote({ children, rotate = 0, arrow = false, className }: {
  children: ReactNode
  rotate?: number
  arrow?: boolean
  className?: string
}) {
  return (
    <p
      className={cn("flex w-fit items-end gap-2 font-hand text-[1.625rem] leading-tight text-blue-deep lg:text-[1.75rem]", className)}
      style={{ rotate: `${rotate}deg` }}
    >
      <span>{children}</span>
      {arrow && (
        <>
          <svg aria-hidden viewBox="0 0 48 64" className={cn(svg, "h-10 w-8 lg:hidden")} {...stroke}>
            {/* 화살촉 두 날개는 줄기 끝 방향을 기준으로 양쪽 35°씩. 한쪽이 줄기와 겹치면 반쪽짜리로 보인다 */}
            <path d="M12 4c-4 16 0 34 12 48" />
            <path d="M23 39l1 13-12.5-3" />
          </svg>
          <svg aria-hidden viewBox="0 0 64 40" className={cn(svg, "mb-[-0.625rem] hidden h-10 w-16 lg:block")} {...stroke}>
            <path d="M4 28c14 6 34 4 50-13" />
            <path d="M42 12l12 3-5 11" />
          </svg>
        </>
      )}
    </p>
  )
}
