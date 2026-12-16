import { useEffect, useRef, useState } from "react"
import { useJumpedChapter } from "@/lib/scroll"

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches

// 화면에 처음 들어왔을 때 한 번만 true가 된다 (once). 목차로 이 챕터에 도착했다면(instant) 바로 true — 애니메이션 없이 완료 상태로 보여 준다.
export function useInView<T extends Element>(threshold = 0.35) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  const [instant, setInstant] = useState(false)
  const jumped = useJumpedChapter()
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    if (jumped && el.closest("section[id]")?.id === jumped) {
      setInstant(true)
      setSeen(true)
      return
    }
    // 챕터 장면에서 아직 등장하지 않은 오브제(data-in="false") 안에 있으면, 등장한 뒤에 본 것으로 친다
    const gate = el.closest<HTMLElement>("[data-in]")
    let visible = false
    const check = () => visible && gate?.dataset.in !== "false" && setSeen(true)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      check()
    }, { threshold })
    io.observe(el)
    const mo = new MutationObserver(check)
    if (gate) mo.observe(gate, { attributes: true, attributeFilter: ["data-in"] })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [seen, threshold, jumped])
  return [ref, seen, instant] as const
}
