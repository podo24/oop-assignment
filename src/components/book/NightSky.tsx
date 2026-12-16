import { useEffect, useRef, useState, type CSSProperties } from "react"
import { Moon } from "lucide-react"
import { useMedia } from "@/lib/useMedia"
import { useTheme } from "@/lib/theme"

// 페이지 전체에 고정된 밤하늘. 밤에만 그려진다.
// 먼 별(한 번 그린 그림 한 장, 시차 .03) · 가까운 별(반짝임, 시차 .08) · 달(시차 .3) · 별똥별(화면 위쪽 1/3).
// 시차는 레이어에 translate3d만 걸고, 스크롤은 rAF로 묶는다.

// 고정 시드 → 새로고침해도 같은 하늘
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(7)
// 위치는 레이어 대비 0~1
const farStars = Array.from({ length: 110 }, () => ({ x: rand(), y: rand(), r: 0.5 + rand() * 0.6, a: 0.35 + rand() * 0.4 }))
// 반짝임은 밤이 켜질 때 한 번만 (어두워졌다 돌아온다). 늦게 시작하는 별도 5초 안에 끝난다: 지연 ≤1s + 2 × 길이 ≤2s
const nearStars = Array.from({ length: 26 }, () => ({
  x: rand() * 100,
  y: rand() * 100,
  size: 2 + Math.round(rand() * 1.5),
  delay: rand(),
  dur: 1 + rand(),
}))

// 시차 비율. 아래 sky-layer의 [--par:…]와 같은 값이어야 한다
const FAR = 0.03
const NEAR = 0.08
const MOON = 0.3

export function NightSky() {
  const { theme } = useTheme()
  return theme === "dark" ? <Sky /> : null
}

function Sky() {
  const reduce = useMedia("(prefers-reduced-motion: reduce)")
  const farRef = useRef<HTMLImageElement>(null)
  const nearRef = useRef<HTMLDivElement>(null)
  const moonRef = useRef<HTMLDivElement>(null)
  const [shot, setShot] = useState<{ id: number; x: number; y: number } | null>(null)

  // 레이어 크기·그리기 + 스크롤 시차
  useEffect(() => {
    const far = farRef.current!
    const near = nearRef.current!
    const moon = moonRef.current!
    // 성능: 먼 별은 화면 밖 캔버스에 한 번 그려 그림(img)으로 바꿔 둔다. 화면에 캔버스를 두고 스크롤마다 옮기면
    // 브라우저가 프레임마다 캔버스 내용을 다시 넘겨줘서(밤 모드 스크롤의 가장 큰 비용) 끊겼다. 그림은 옮겨도 다시 그리지 않는다
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")!
    let url = ""
    let raf = 0
    // 시차는 되도록 브라우저의 스크롤 연동 애니메이션(animation-timeline: scroll())에 맡긴다: 스크롤 스레드에서 돌아
    // 프레임마다 자바스크립트·스타일 계산이 없다. 지원하지 않는 브라우저(파이어폭스 등)만 rAF로 직접 옮긴다
    // animation-range까지 확인해야 일부만 지원하는 브라우저를 거른다
    const css = !reduce && CSS.supports("(animation-timeline: view()) and (animation-range: entry)")
    const sky = far.parentElement!
    sky.classList.toggle("sky-scroll", css)

    // 레이어는 화면 높이 + (스크롤 가능 거리 × 시차)만큼만 높으면 모든 스크롤 위치에서 하늘이 빈 곳 없이 덮인다.
    const layout = () => {
      const vw = innerWidth
      const vh = innerHeight
      const scrollable = Math.max(0, document.documentElement.scrollHeight - vh)
      const h = (f: number) => Math.ceil(vh + (reduce ? 0 : scrollable * f))
      const farH = h(FAR)
      const dpr = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.round(vw * dpr)
      canvas.height = Math.round(farH * dpr)
      far.style.width = `${vw}px`
      far.style.height = `${farH}px`
      near.style.height = `${h(NEAR)}px`
      sky.style.setProperty("--sky-travel", `${scrollable}px`)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, vw, farH)
      ctx.fillStyle = getComputedStyle(far).getPropertyValue("--star").trim() || "#ECE5D5"
      for (const s of farStars) {
        ctx.globalAlpha = s.a
        ctx.beginPath()
        ctx.arc(s.x * vw, s.y * farH, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
      canvas.toBlob((blob) => {
        if (!blob) return
        if (url) URL.revokeObjectURL(url)
        url = URL.createObjectURL(blob)
        far.src = url
      })
      move()
    }
    const move = () => {
      raf = 0
      if (css) return
      const y = reduce ? 0 : scrollY
      far.style.transform = `translate3d(0, ${-y * FAR}px, 0)`
      near.style.transform = `translate3d(0, ${-y * NEAR}px, 0)`
      moon.style.transform = `translate3d(0, ${-y * MOON}px, 0)`
    }
    const onScroll = () => {
      if (!css && !raf) raf = requestAnimationFrame(move)
    }

    layout()
    let resizeRaf = 0
    const relayout = () => {
      cancelAnimationFrame(resizeRaf)
      resizeRaf = requestAnimationFrame(layout)
    }
    const ro = new ResizeObserver(relayout)
    ro.observe(document.body)
    addEventListener("resize", relayout)
    addEventListener("scroll", onScroll, { passive: true })
    return () => {
      ro.disconnect()
      removeEventListener("resize", relayout)
      removeEventListener("scroll", onScroll)
      cancelAnimationFrame(raf)
      cancelAnimationFrame(resizeRaf)
      if (url) URL.revokeObjectURL(url)
    }
  }, [reduce])

  // 별똥별: 8~15초 간격으로 1개, 화면 위쪽 1/3에서만. reduced-motion이면 없다.
  useEffect(() => {
    if (reduce) return
    let timer = 0
    const schedule = () => {
      timer = window.setTimeout(() => {
        setShot({ id: Date.now(), x: 10 + Math.random() * 60, y: 3 + Math.random() * 27 })
        schedule()
      }, 8000 + Math.random() * 7000)
    }
    schedule()
    return () => clearTimeout(timer)
  }, [reduce])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <img ref={farRef} alt="" decoding="async" className="sky-layer absolute left-0 top-0 max-w-none will-change-transform [--par:0.03]" />
      <div ref={nearRef} className="sky-layer absolute inset-x-0 top-0 will-change-transform [--par:0.08]">
        {nearStars.map((s, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-star motion-safe:animate-[twinkle_var(--d)_ease-in-out_var(--delay)_2_alternate-reverse]"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, "--d": `${s.dur}s`, "--delay": `${s.delay}s` } as CSSProperties}
          />
        ))}
      </div>
      <div ref={moonRef} className="sky-layer absolute inset-x-0 top-0 will-change-transform [--par:0.3]">
        <Moon className="absolute right-[18%] top-[16vh] size-12 text-star" fill="currentColor" strokeWidth={0} />
      </div>
      {shot && (
        <span
          key={shot.id}
          className="absolute h-px w-16 animate-[shoot_1.2s_ease-out_forwards] bg-linear-to-r from-transparent to-star"
          style={{ left: `${shot.x}%`, top: `${shot.y}%`, rotate: "32deg" }}
        />
      )}
    </div>
  )
}
