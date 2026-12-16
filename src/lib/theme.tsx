import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from "react"
import { useMedia } from "@/lib/useMedia"

type Theme = "light" | "dark"
const ThemeContext = createContext<{ theme: Theme; toggle: () => void } | null>(null)
const KEY = "theme"

const readStored = (): Theme | null => {
  try {
    const v = localStorage.getItem(KEY)
    return v === "light" || v === "dark" ? v : null
  } catch {
    return null
  }
}

// 저장값이 없으면 OS 설정을 따르고(바뀌면 바로 따라간다), 있으면 그 값으로 고정한다.
// 처음 값은 index.html의 깜빡임 방지 스크립트와 같은 규칙으로 정해진다.
// fixed: 저장값·OS 설정을 무시하고 이 테마로 고정한다 (?og=1 캡처 카드용)
export function ThemeProvider({ children, fixed }: { children: ReactNode; fixed?: Theme }) {
  const systemDark = useMedia("(prefers-color-scheme: dark)")
  const system: Theme = systemDark ? "dark" : "light"
  const [stored, setStored] = useState<Theme | null>(readStored)
  const theme = fixed ?? stored ?? system

  // 다른 탭에서 바꾼 값도 따라간다
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY || e.key === null) setStored(readStored())
    }
    addEventListener("storage", onStorage)
    return () => removeEventListener("storage", onStorage)
  }, [])

  // <html>의 .dark, <meta name="color-scheme">(CSS color-scheme이 이것을 따른다), 브라우저 툴바 색(theme-color)을 함께 맞춘다
  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.toggle("dark", theme === "dark")
    // 낮으로 고정했으면 only light: 브라우저가 다크일 때 자동 다크 모드가 낮 화면을 덧칠하지 못하게 (index.html과 같은 규칙)
    const pinned = fixed ?? stored
    document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')?.setAttribute("content", pinned === "light" ? "only light" : pinned ?? "light dark")
    const bar = getComputedStyle(root).getPropertyValue("--paper").trim()
    if (bar) document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", bar))
  }, [theme, stored, fixed])

  // 화면에 보이는 것의 반대로 바꾼다. 그 값이 OS 설정과 같으면 사용자가 되돌린 것이므로 저장값을 지워 다시 OS를 따른다
  // (같은데도 저장하면 OS가 시간대에 따라 바뀌어도 이 값에 묶인다)
  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark"
    const keep = next === system ? null : next
    setStored(keep)
    try {
      if (keep) localStorage.setItem(KEY, keep)
      else localStorage.removeItem(KEY)
    } catch {
      /* storage unavailable: 이번 방문에만 적용된다 */
    }
  }
  return <ThemeContext value={{ theme, toggle }}>{children}</ThemeContext>
}

// oxlint-disable-next-line react/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider")
  return ctx
}
