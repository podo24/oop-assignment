import { objectColors } from "@/lib/objectColors"
import { cn } from "@/lib/utils"

export function Tape({ color = "blue", rotate = 0, className }: {
  color?: "blue" | "green"
  rotate?: number
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn("tape-edge block h-5 w-14 opacity-75", className)}
      style={{ rotate: `${rotate}deg`, background: objectColors[color] }}
    />
  )
}
