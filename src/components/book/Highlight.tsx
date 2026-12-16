import type { ReactNode } from "react"

export function Highlight({ children }: { children: ReactNode }) {
  return (
    <span className="box-decoration-clone bg-[linear-gradient(transparent_55%,color-mix(in_srgb,var(--blue)_60%,transparent)_55%)]">
      {children}
    </span>
  )
}
