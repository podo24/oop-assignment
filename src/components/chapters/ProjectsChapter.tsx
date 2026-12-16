import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { ChapterHeader } from "@/components/book/ChapterHeader"
import { ArticleActions, ArticlePage } from "@/components/chapters/ProjectsArticle"
import { ObjectPage } from "@/components/chapters/ProjectsObjects"
import { chapters, numberOf } from "@/content/chapters"
import { projects, projectsUi } from "@/content/projects"
import { useLang } from "@/lib/i18n"
import { useMedia } from "@/lib/useMedia"
import { cn, rem } from "@/lib/utils"
import { hold, innerScrolls, isMomentum, makeStop, passStops, wheelPx } from "@/lib/wheelGesture"

// 특집 펼침면 3장. 데스크톱은 고정 캔버스(1200×720 = 펼친 잡지) 안에서 스크롤 진행도에 따라 펼침면이 넘어간다.
// 휠·터치는 가로채지 않는다 (네이티브 스크롤 + sticky). 캔버스는 ChapterScene과 같은 rem 세계다.

const chapter = chapters.find((c) => c.id === "projects")!
const index = numberOf(chapter)
const W = 1200
const H = 720
const N = projects.length
const REST = 0.5 / N // 첫 펼침면(FEATURE 01)이 완전히 펼쳐져 가만히 놓인 지점
// 넘김 구간: 경계 ± WIN. 펼침면 한 장의 스크롤 거리(1/N) 중 60%에 걸쳐 넘긴다.
// 좁으면(예전 8%) 한참 내려도 가만히 있다가 짧은 구간에서 휙 넘어간다
const WIN = 0.3 / N

// 한 장 넘기는 시간 (휠·탭·키보드로 넘길 때)
const TURN_MS = 900

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n))
const smooth = (t: number) => t * t * (3 - 2 * t)
// 스크롤 진행도 p(0~1) → 연속 위치 pos(0~N-1). 정수일 때 그 펼침면이 가만히 놓여 있다.
const posOf = (p: number) => Array.from({ length: N - 1 }, (_, k) => smooth(clamp((p - ((k + 1) / N - WIN)) / (2 * WIN)))).reduce((a, b) => a + b, 0)

// 책 한 장. 제본선 쪽 가장자리에 살짝 그늘이 진다.
function Face({ side, inert, className, children }: { side: "l" | "r"; inert: boolean; className?: string; children: ReactNode }) {
  return (
    <div inert={inert} className={cn("relative size-full bg-paper-2", side === "l" ? "rounded-l-xl" : "rounded-r-xl", className)}>
      {children}
      <span aria-hidden className={cn("pointer-events-none absolute inset-y-0 w-[12%]", side === "l" ? "right-0 bg-[linear-gradient(270deg,rgb(30_42_68/.16),transparent)]" : "left-0 bg-[linear-gradient(90deg,rgb(30_42_68/.16),transparent)]")} />
    </div>
  )
}

const left = (i: number, cur: number) => (
  <Face side="l" inert={i !== cur}>
    <ArticlePage p={projects[i]} spread />
  </Face>
)
const right = (i: number, cur: number) => (
  <Face side="r" inert={i !== cur}>
    <ObjectPage p={projects[i]} spread n={N} page={chapter.page + 2 * i + 1} />
  </Face>
)

// 목차 탭: 현재 펼침면은 반전. current가 없으면(세로 기사) 강조 없이 이동만 한다.
// small: 데스크톱 장 머리글 안. 제목·손글씨 부제보다 튀지 않게 작게 (마우스라 터치 크기가 필요 없다)
function Tabs({ current, onGo, small = false, className }: { current?: number; onGo: (k: number) => void; small?: boolean; className?: string }) {
  const { t } = useLang()
  return (
    // small: 장 제목 줄은 큰 화면에서 덜 커진다(--chapter-zoom). 탭까지 줄면 너무 작아 탭만 화면 크기를 따른다
    <nav aria-label={t(projectsUi.tabsLabel)} className={cn("flex gap-2 overflow-x-auto [scrollbar-width:none] md:flex-wrap md:overflow-visible [&::-webkit-scrollbar]:hidden", small && "[zoom:calc(1/var(--chapter-zoom))]", className)}>
      {projects.map((p, k) => (
        <button
          key={p.id}
          type="button"
          aria-current={k === current ? "true" : undefined}
          onClick={() => onGo(k)}
          className={cn(
            "shrink-0 rounded-full border text-left leading-snug transition-colors duration-(--dur-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            small ? "px-3 py-1 text-[0.75rem]" : "px-3.5 py-1.5 text-[0.875rem]",
            k === current ? "border-ink bg-ink text-paper" : "border-ink/40 hover:bg-paper-2",
          )}
        >
          <span className="font-num">{String(k + 1).padStart(2, "0")}</span> {t(p.tab)}
        </button>
      ))}
    </nav>
  )
}

function Stage({ sectionRef, reduce }: { sectionRef: React.RefObject<HTMLElement | null>; reduce: boolean }) {
  const { t } = useLang()
  const availRef = useRef<HTMLDivElement>(null)
  const bookRef = useRef<HTMLDivElement>(null)
  // 마지막 --pos 값. 다시 그려져 새로 생긴 장(data-pos)에도 같은 값을 건다 (아래 레이아웃 효과)
  const posRef = useRef("0")
  // --pos를 거는 요소들. 스크롤 프레임마다 다시 찾지 않도록 그릴 때마다 한 번 모아 둔다
  const posEls = useRef<HTMLElement[]>([])
  useLayoutEffect(() => {
    posEls.current = Array.from(bookRef.current?.querySelectorAll<HTMLElement>("[data-pos]") ?? [])
    posEls.current.forEach((el) => el.style.setProperty("--pos", posRef.current))
  })
  const [fit, setFit] = useState(1)
  const [cur, setCur] = useState(0)
  // 넘기는 중이 아닐 땐 3D 없이 평평하게 그린다 (합성 레이어를 거치면 글자가 흐려진다)
  const [turning, setTurning] = useState(false)
  const curRef = useRef(0)
  const anim = useRef(0)
  // 스크롤을 대신 굴리는 중인지 (넘김 마무리·탭 이동). 그동안 일어나는 스크롤은 사용자가 한 것이 아니다
  const animating = useRef(false)
  // 여러 장을 한꺼번에 넘기는 중 (탭으로 건너뛰기). 그동안 장의 --pos는 스크롤이 아니라 riffle이 직접 건다
  const riffling = useRef(false)
  // 스크롤 위치로 장 상태(--pos·cur·turning)를 다시 맞춘다 (아래 효과가 채운다)
  const syncRef = useRef<() => void>(() => {})

  // 진행도 키포인트를 따라 스크롤을 굴린다. 각 키포인트까지 t(ms) 동안 균일하게
  const play = useCallback((keys: { p: number; t: number }[], yOf: (p: number) => number) => {
    cancelAnimationFrame(anim.current)
    const total = keys.reduce((n, kp) => n + kp.t, 0)
    const t0 = performance.now()
    animating.current = true
    let set = -1
    const step = (now: number) => {
      // 사용자가 스크롤바·키보드로 끼어들면(지난 프레임에 굴려 둔 자리에서 벗어났으면) 넘김을 멈추고 맡긴다
      if (set >= 0 && Math.abs(scrollY - set) > 3) {
        animating.current = false
        return
      }
      let left = Math.min(now - t0, total)
      let i = 1
      while (i < keys.length - 1 && left > keys[i].t) left -= keys[i++].t
      const a = keys[i - 1].p
      const k = clamp(left / Math.max(1, keys[i].t))
      scrollTo({ top: yOf(a + (keys[i].p - a) * k), behavior: "auto" })
      set = scrollY
      if (now - t0 < total) anim.current = requestAnimationFrame(step)
      else animating.current = false
    }
    anim.current = requestAnimationFrame(step)
  }, [])
  const nextRef = useRef<HTMLButtonElement>(null)

  // 마지막 펼침면에서 모서리 버튼이 숨으면, 그 버튼에 있던 포커스를 펼침면 영역으로 옮긴다
  useEffect(() => {
    if (cur === N - 1 && document.activeElement === nextRef.current) bookRef.current?.focus()
  }, [cur])

  useLayoutEffect(() => {
    const el = availRef.current!
    const measure = () => {
      const k = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16
      const r = el.getBoundingClientRect()
      setFit(Math.min(r.width / (W * k), r.height / (H * k)))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // 이전/다음 펼침면으로 스크롤한다 (키보드·모서리·점 공용). 움직였으면 true
  const go = useCallback((target: number) => {
    const sec = sectionRef.current!
    const to = clamp(target, 0, N - 1)
    if (to === curRef.current) return false
    const r = sec.getBoundingClientRect()
    const y0 = scrollY + r.top // 섹션 맨 위의 문서 좌표
    const len = r.height - innerHeight
    const yOf = (p: number) => y0 + p * len
    if (riffling.current) return false
    cancelAnimationFrame(anim.current)
    if (reduce) {
      scrollTo({ top: yOf((to + 0.5) / N), behavior: "auto" })
      return true
    }
    // 여러 장 건너뛰기(탭으로 4 → 1 등): 장마다 0.11초씩 늦게 출발해 두세 장이 겹쳐 함께 넘어간다. 스크롤은 끝나고 한 번에 옮긴다
    const from = curRef.current
    if (Math.abs(to - from) > 1) {
      const book = bookRef.current!
      const dir = to > from ? 1 : -1
      const ks: number[] = []
      for (let k = from; k !== to; k += dir) ks.push(dir > 0 ? k : k - 1)
      const STAGGER = 110
      const DUR = 750
      const total = (ks.length - 1) * STAGGER + DUR
      const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
      riffling.current = true
      animating.current = true
      setTurning(true)
      const t0 = performance.now()
      const frame = (now: number) => {
        const leaves = book.querySelectorAll<HTMLElement>("[data-leaf]")
        ks.forEach((k, i) => {
          const e = ease(clamp((now - t0 - i * STAGGER) / DUR))
          const prog = dir > 0 ? e : 1 - e
          const leaf = leaves[k]
          if (!leaf) return
          const v = String(k + prog)
          leaf.style.setProperty("--pos", v)
          leaf.querySelectorAll<HTMLElement>("[data-pos]").forEach((el) => el.style.setProperty("--pos", v))
          // 넘어가는 중에도 왼쪽에 닿은 장은 왼쪽 더미 순서(큰 번호가 위), 오른쪽은 오른쪽 더미 순서(작은 번호가 위)
          leaf.style.zIndex = String(prog >= 0.5 ? k + 1 : N - k)
        })
        if (now - t0 < total) {
          anim.current = requestAnimationFrame(frame)
          return
        }
        riffling.current = false
        animating.current = false
        scrollTo({ top: yOf((to + 0.5) / N), behavior: "auto" })
        syncRef.current()
      }
      anim.current = requestAnimationFrame(frame)
      return true
    }
    // 경로를 키포인트로 나눠, 접근은 빠르게 / 넘김 구간은 천천히(약 0.8초) 지나가게 한다.
    const dir = to > curRef.current ? 1 : -1
    const p0 = clamp(-r.top / Math.max(1, len))
    const keys = [{ p: p0, t: 0 }]
    for (let k = curRef.current; k !== to; k += dir) {
      const b = (Math.min(k, k + dir) + 1) / N
      keys.push({ p: b - dir * WIN, t: 150 }, { p: b + dir * WIN, t: TURN_MS })
    }
    keys.push({ p: (to + 0.5) / N, t: 150 })
    play(keys, yOf)
    return true
  }, [sectionRef, reduce, play])

  useEffect(() => {
    const sec = sectionRef.current!
    let raf = 0
    let lastPos = ""
    let lastCur = -1
    let lastTurn: boolean | null = null
    const update = () => {
      raf = 0
      if (riffling.current) return
      const r = sec.getBoundingClientRect()
      const pos = posOf(clamp(-r.top / Math.max(1, r.height - innerHeight)))
      // 성능: --pos는 상속되지 않는 등록 변수(index.css @property)라 그것을 쓰는 장(data-pos)에만 직접 건다.
      // 책 전체에 걸면 스크롤 프레임마다 페이지 안 글자 수백 개의 스타일을 다시 계산한다
      const v = pos.toFixed(4)
      posRef.current = v
      if (v !== lastPos) {
        lastPos = v
        posEls.current.forEach((el) => el.style.setProperty("--pos", v))
      }
      curRef.current = Math.round(pos)
      // 값이 바뀔 때만 React에 넘긴다 (스크롤 프레임마다 같은 값으로 setState하면 그래도 일을 한다)
      const turn = Math.abs(pos - curRef.current) > 0.002
      if (curRef.current !== lastCur) setCur((lastCur = curRef.current))
      if (turn !== lastTurn) setTurning((lastTurn = turn))
    }
    syncRef.current = () => {
      lastPos = ""
      lastCur = -1
      lastTurn = null
      update()
    }
    // 넘김 마무리: 스크롤이 멈췄을 때(scrollend) 펼침면이 넘어가던 중이면, 스크롤하던 방향으로 끝까지 부드럽게 넘긴다.
    // 조금만 넘겼다고 되돌리지 않는다: 휠 한 칸(약 100px)씩 내리면 넘김 구간에 막 들어설 때마다 멈추므로, 되돌리면 영영 못 넘어간다.
    // 장이 가만히 놓인 구간에서는 아무것도 하지 않고, 마무리 중에 터치가 오면 멈춘다(stop). 휠은 onWheel이 한 장씩 넘기고, 이것은 키보드·스크롤바로 멈춘 경우를 맡는다. 움직임 줄이기 설정이면 애니메이션 없이 바로
    let lastY = scrollY
    let dir = 1
    let idle = 0
    const settle = () => {
      if (animating.current) return
      const r = sec.getBoundingClientRect()
      const len = r.height - innerHeight
      const p0 = -r.top / Math.max(1, len)
      if (len <= 0 || p0 <= 0 || p0 >= 1) return
      const pos = posOf(p0)
      const k = Math.floor(pos)
      const frac = pos - k
      if (frac < 1e-4 || frac > 1 - 1e-4) return
      const forward = dir > 0
      const b = (k + 1) / N
      const y0 = scrollY + r.top
      // 움직임 줄이기: 넘기는 대신 바로 다음 장 가운데로 (펼침면은 겹쳐 바뀌기만 한다)
      if (reduce) {
        scrollTo({ top: y0 + ((forward ? k + 1.5 : k + 0.5) / N) * len, behavior: "auto" })
        return
      }
      const keys = forward
        ? [{ p: p0, t: 0 }, { p: b + WIN, t: TURN_MS * (1 - frac) }, { p: (k + 1.5) / N, t: 250 }]
        : [{ p: p0, t: 0 }, { p: b - WIN, t: TURN_MS * frac }, { p: (k + 0.5) / N, t: 250 }]
      play(keys, (p) => y0 + p * len)
    }
    const hasScrollEnd = "onscrollend" in window
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
      if (!animating.current) {
        if (scrollY !== lastY) dir = scrollY > lastY ? 1 : -1
        lastY = scrollY
        // scrollend가 없는 브라우저는 스크롤이 잠깐 멈추면 끝난 것으로 본다
        if (!hasScrollEnd) {
          clearTimeout(idle)
          idle = setTimeout(settle, 150)
        }
      } else lastY = scrollY
    }
    // ←/→로 펼침면 넘기기: 이 장면이 화면 가운데에 있고 시트가 닫혀 있을 때만
    // 휠로 한 장씩 (판별은 wheelGesture). 장면이 화면에 고정된 동안 휠을 조금만 굴려도 바로 다음(이전) 장으로 넘긴다.
    // 넘기는 동안의 휠과 트랙패드 관성으로는 더 넘기지 않는다. 계속 밀고 있으면 한 장이 다 넘어간 뒤 다음 장으로 이어진다.
    // 첫 장에서 위로·마지막 장에서 아래로는 한 번에 이웃 장(Work 휴식 지점·Index)으로 간다. 위·아래에서 굴러 들어오면 첫(마지막) 장에서 잠깐 선다.
    // 확대(ctrl)·가로 휠·시트·안쪽 스크롤은 건드리지 않는다
    const stopTop = makeStop()
    const stopBottom = makeStop()
    const neighbor = (dir: number) => {
      const w = sec.parentElement?.[dir > 0 ? "nextElementSibling" : "previousElementSibling"]
      const s = w?.querySelector<HTMLElement>("section[id]")
      if (!s) return null
      const r = s.getBoundingClientRect()
      const top = scrollY + r.top
      return s.dataset.rest !== undefined ? top + (r.height - innerHeight) * Number(s.dataset.rest) : top
    }
    const onWheel = (e: WheelEvent) => {
      if (e.defaultPrevented || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || innerScrolls(e)) return
      const r = sec.getBoundingClientRect()
      const top = scrollY + r.top
      if (stopTop(e, top, reduce) || stopBottom(e, top + r.height - innerHeight, reduce)) return
      if (r.top > 1 || r.bottom < innerHeight - 1) return
      e.preventDefault()
      const dy = wheelPx(e)
      if (animating.current || isMomentum() || Math.abs(dy) < 1) return
      const to = curRef.current + (dy > 0 ? 1 : -1)
      if (to >= 0 && to <= N - 1) {
        go(to)
        return
      }
      const y = neighbor(dy)
      if (y === null) return
      hold(500) // 이웃 장으로 미끄러지는 동안
      passStops()
      scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" })
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || location.hash.startsWith("#/")) return
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return
      const el = e.target as HTMLElement
      if (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return
      const r = sec.getBoundingClientRect()
      if (r.top > innerHeight / 2 || r.bottom < innerHeight / 2) return
      if (go(curRef.current + (e.key === "ArrowRight" ? 1 : -1))) e.preventDefault()
    }
    update()
    addEventListener("scroll", onScroll, { passive: true })
    addEventListener("resize", onScroll)
    addEventListener("keydown", onKey)
    const stop = () => {
      cancelAnimationFrame(anim.current)
      animating.current = false
    }
    if (hasScrollEnd) addEventListener("scrollend", settle)
    addEventListener("wheel", onWheel, { passive: false })
    addEventListener("touchstart", stop, { passive: true })
    return () => {
      removeEventListener("scroll", onScroll)
      removeEventListener("resize", onScroll)
      removeEventListener("keydown", onKey)
      removeEventListener("wheel", onWheel)
      removeEventListener("touchstart", stop)
      removeEventListener("scrollend", settle)
      clearTimeout(idle)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [sectionRef, go, play, reduce])

  // 장 k의 넘김 진행도 0(오른쪽에 놓임) ~ 1(왼쪽으로 넘어감)
  const prog = (k: number) => `clamp(0, var(--pos) - ${k}, 1)`
  // 한 장이 통째로 넘어간다 (두 조각으로 나눠 휘게 했더니 접힌 사각형 두 개로 보여 뺐다). 세워질수록 빛을 등지는 바깥쪽이 살짝 어두워진다(shade)
  const rotate = (k: number) => `rotateY(calc(${prog(k)} * -180deg))`
  const shade = (k: number, back: boolean) => (
    <span
      aria-hidden
      data-pos
      className="pointer-events-none absolute inset-0"
      style={{
        background: `linear-gradient(${back ? 270 : 90}deg, rgb(255 255 255 / .06), rgb(20 26 38 / .1) 40%, rgb(20 26 38 / .28))`,
        opacity: `sin(${prog(k)} * 180deg)`,
      }}
    />
  )
  const hidden = "absolute inset-0 [backface-visibility:hidden]"
  return (
    <div className="sticky top-(--head-h) flex h-[calc(100vh-var(--head-h))] flex-col pb-(--frame-pad)">
      <div className="mx-auto box-border flex h-(--chapter-head-h) w-(--frame-w) shrink-0 flex-col justify-end py-[calc(0.75rem*var(--chapter-zoom))]">
        <ChapterHeader compact chapter={chapter} index={index} overline={projectsUi.overline} note={t(projectsUi.note)} aside={<Tabs small current={cur} onGo={(k) => void go(k)} className="justify-end gap-1.5 md:flex-nowrap" />} />
      </div>
      <div ref={availRef} className="relative mx-auto min-h-0 w-(--frame-w) flex-1">
        <div className="absolute left-1/2 top-0 -translate-x-1/2" style={{ width: rem(W * fit), height: rem(H * fit) }}>
          <div
            ref={bookRef}
            role="region"
            tabIndex={-1}
            aria-roledescription="magazine"
            aria-label={t(projectsUi.spreadRegion)}
            className="relative rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            style={{ width: rem(W), height: rem(H), zoom: fit }}
          >
            <div aria-hidden className="absolute inset-0 rounded-xl shadow-obj ring-1 ring-ink/20" />
            {reduce ? (
              // 움직임 줄이기: 넘기지 않고 스크롤에 맞춰 서서히 바뀐다
              projects.map((_, i) => (
                <div key={i} data-pos className="absolute inset-0 flex" style={{ opacity: `clamp(0, 1 - max(var(--pos) - ${i}, ${i} - var(--pos)), 1)` }}>
                  <div className="w-1/2">{left(i, cur)}</div>
                  <div className="w-1/2">{right(i, cur)}</div>
                </div>
              ))
            ) : (
              <div className="absolute inset-0" style={{ perspective: turning ? rem(2000) : "none" }}>
                <div className="absolute inset-y-0 left-0 w-1/2">{left(0, cur)}</div>
                <div className="absolute inset-y-0 left-1/2 w-1/2">{right(N - 1, cur)}</div>
                {/* 넘어가는 장: 앞면 = 오른쪽 페이지 k, 뒷면 = 다음 펼침면의 왼쪽 페이지 */}
                {projects.slice(0, -1).map((_, k) => (
                  <div
                    key={k}
                    data-pos
                    data-leaf
                    className="absolute inset-y-0 left-1/2 w-1/2"
                    style={
                      turning
                        ? { transformOrigin: "0 50%", transformStyle: "preserve-3d", transform: rotate(k), zIndex: cur > k ? k + 1 : N - 1 - k }
                        : k === cur ? undefined : k === cur - 1 ? { transform: "translateX(-100%)" } : { visibility: "hidden" }
                    }
                  >
                    <div className={turning ? hidden : "absolute inset-0"} style={turning || k === cur ? undefined : { display: "none" }}>
                      {right(k, cur)}
                      {turning && shade(k, false)}
                    </div>
                    <div className={turning ? hidden : "absolute inset-0"} style={turning ? { transform: "rotateY(180deg)" } : k === cur - 1 ? undefined : { display: "none" }}>
                      {left(k + 1, cur)}
                      {turning && shade(k, true)}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {/* 표지와 같은 접힌 모서리: 오른쪽 아래 = 다음 장 (뒤로 가기는 점으로) */}
            <button
              ref={nextRef}
              type="button"
              tabIndex={cur === N - 1 ? -1 : 0}
              aria-hidden={cur === N - 1}
              aria-label={t(projectsUi.next)}
              onClick={() => go(curRef.current + 1)}
              className={cn(
                "group absolute bottom-0 right-0 z-50 transition-opacity duration-(--dur-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                // 장이 넘어가는 동안엔 숨긴다: 접힌 모서리는 그 장의 일부인데 혼자 제자리에 떠 있으면 넘어가는 장 위에 붙은 스티커처럼 보인다
                (cur === N - 1 || turning) && "pointer-events-none opacity-0",
              )}
            >
              <span
                aria-hidden
                className="block size-16 origin-bottom-right bg-[linear-gradient(to_bottom_right,transparent_30%,rgb(30_42_68/.18)_50%,transparent_50%),linear-gradient(to_bottom_right,var(--wood)_50%,var(--paper-2)_50%)] transition-transform duration-(--dur-base) ease-(--ease-out) group-hover:scale-125 group-focus-visible:scale-125"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// 모바일·태블릿·낮은 화면: 고정 없이 기사 세 개를 세로로
function Stack() {
  const { t } = useLang()
  return (
    <div className="mx-auto w-(--frame-w)">
      <ChapterHeader chapter={chapter} index={index} overline={projectsUi.overline} note={t(projectsUi.note)} />
      <Tabs onGo={(k) => document.getElementById(`project-${projects[k].id}`)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })} className="mt-4" />
      {/* 기사 사이: 이전 기사 끝 → 구분선 3rem, 구분선 → 다음 kicker 2.5rem. 기사 안 묶음 사이는 2rem */}
      <div className="mx-auto mt-4 max-w-[40rem] md:mt-8">
        {projects.map((p, i) => (
          <div key={p.id}>
            {i > 0 && <div aria-hidden className="mb-10 mt-12 h-px bg-sub/50 shadow-[0_1px_6px_rgb(30_42_68/.25)]" />}
            <article id={`project-${p.id}`} className="flex scroll-mt-2 flex-col gap-8" aria-label={`${t(projectsUi.articleLabel)} ${i + 1} / ${N}`}>
              <ArticlePage p={p} spread={false} />
              <ObjectPage p={p} spread={false} n={N} page={chapter.page + 2 * i + 1} />
              <ArticleActions p={p} spread={false} />
            </article>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ProjectsChapter() {
  const desktop = useMedia("(min-width: 1024px) and (min-height: 700px)")
  const reduce = useMedia("(prefers-reduced-motion: reduce)")
  const sectionRef = useRef<HTMLElement>(null)
  return (
    <section id={chapter.id} ref={sectionRef} data-rest={desktop ? REST : undefined} className="overflow-x-clip" style={desktop ? { height: `${(N + 1) * 100}vh` } : undefined}>
      {desktop ? <Stage sectionRef={sectionRef} reduce={reduce} /> : <Stack />}
    </section>
  )
}
