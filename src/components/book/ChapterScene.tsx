import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { ChapterHeader } from "@/components/book/ChapterHeader"
import { HandNote } from "@/components/book/HandNote"
import type { Chapter } from "@/content/chapters"
import { ui } from "@/content/ui"
import { useLang } from "@/lib/i18n"
import { open, useHashRoute } from "@/lib/useHashRoute"
import { useMedia } from "@/lib/useMedia"
import { createDrawStore, SceneDraw, setDraw } from "@/lib/sceneDraw"
import { cn, rem } from "@/lib/utils"
import { makeStop } from "@/lib/wheelGesture"

// 챕터 = 장면. 데스크톱은 화면 한 장에 고정(sticky)된 캔버스에 스크롤 진행도에 따라 오브제가 등장하고,
// 모바일·태블릿은 오브제를 가로 스와이프 덱으로 보여준다. 휠·터치는 가로채지 않는다 (네이티브 스크롤 + sticky).
// 캔버스는 rem 세계다: 기준 1200×720px = 75×45rem (루트 16px 기준). 좌표(Box)는 이 기준 px로 적고 화면에 그릴 때 rem으로 바꾼다.
// 루트 글자 크기가 커지면(D47) 캔버스 안 글자·간격도 같은 비율로 커지고, fit은 그 크기를 기준으로 가용 영역에 맞춘다.

const W = 1200
const H = 720
const START = 0.05 // 오브제 등장 구간: 진행도 0.05 ~ 0.75
const END = 0.75
const REST = END + 0.05 // 휴식 지점: 모든 오브제가 나와 있고 퇴장 전환(FADE)은 아직
const FADE = 0.92 // 이후 캔버스가 살짝 물러난다
const VH_PER_OBJECT = 12

/** 캔버스(1200×720) 안의 위치. 단위 기준 px (그릴 때 rem으로 바꾼다) */
export type Box = { x: number; y: number; w: number }
/** 실제로 그려진 오브제의 상자 (높이는 내용이 정한다). decor가 오브제에 붙은 장식을 계산할 때 쓴다 */
export type Rect = Box & { h: number }

/** 덱 카드 아래 정보 영역 (D72). 없으면 카드 전체가 오브제 영역이다 */
export type SceneInfo = { title: string; meta?: string; summary?: string; chapter: string; id: string }

export type SceneEntry = {
  id: string
  /** 오브제. 폭은 장면이 정하므로 w-full max-w-none을 받는다 */
  node: ReactNode
  box: Box
  /** 덱 카드에서 다르게 보여야 할 때 (기본: node) */
  deckNode?: ReactNode
  /** 덱 카드 안에서의 최대 폭 (기본: box.w) */
  deckW?: number
  /** 덱 카드의 정보 영역과 "자세히" 버튼이 여는 시트 */
  info?: SceneInfo
  /** 오브제에 딸린 손글씨 메모. 데스크톱은 box 위치에, 덱은 카드 아래쪽에 놓는다 */
  memo?: { text: ReactNode; box: Box; rotate?: number; arrow?: boolean; left?: boolean }
}

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n))
const textures = {
  cork: "border-[0.875rem] border-wood bg-cork shadow-[inset_0_2px_12px_rgb(30_42_68/.28)] ring-1 ring-ink/25",
  grid: "border border-line bg-grid",
} as const
const deckTextures = {
  cork: "border-[0.375rem] border-wood bg-cork shadow-[inset_0_2px_12px_rgb(30_42_68/.28)] ring-1 ring-ink/25",
  grid: "border border-line bg-grid",
} as const

type SceneProps = {
  chapter: Chapter
  /** 목차로 도착했을 때 멈출 스크롤 진행도 (기본: 오브제 등장 구간이 끝난 직후) */
  restProgress?: number
  index: number
  overline?: string
  note?: string
  /** 우상단 (보기 전환 토글 등) */
  aside?: ReactNode
  texture: keyof typeof textures
  entries: SceneEntry[]
  /** 캔버스 안, 오브제 아래에 깔리는 장식 (별자리 등). 함수면 오브제 id → 실제 상자(기준 px)를 받는다 (측정 전엔 빈 객체) */
  decor?: ReactNode | ((rects: Record<string, Rect>) => ReactNode)
  /** 캔버스 안, 오브제 위에 얹히는 장식 (클릭을 막지 않는다). 데스크톱 장면에서만 보인다 */
  overlay?: ReactNode
  /** 주어지면 장면 대신 이 목록을 보여준다 (Work의 "목록으로 보기") */
  list?: ReactNode
  /** 덱(모바일·태블릿)에서만 entries 대신 쓰는 카드 목록 (필터에 따라 달라지는 장면용) */
  deckEntries?: SceneEntry[]
  /** 덱에서 헤더와 카드 사이에 놓는 영역 (필터 칩 등) */
  deckTop?: ReactNode
  /** 주어지면 덱 대신 모바일·태블릿에서 헤더 아래에 이것을 보여준다 (CS의 카드 그리드) */
  mobile?: ReactNode
}

export function ChapterScene(props: SceneProps) {
  const desktop = useMedia("(min-width: 1024px) and (min-height: 700px)")
  const reduce = useMedia("(prefers-reduced-motion: reduce)")
  const wide = useMedia("(min-width: 768px)")
  const sectionRef = useRef<HTMLElement>(null)
  const { chapter, index, overline, note, aside, list, entries } = props
  const mode = list ? "list" : !desktop ? "deck" : reduce ? "flow" : "pinned"
  const cls = {
    list: "mx-auto w-(--frame-w) pb-24 pt-(--head-h) md:pb-32",
    deck: "mx-auto max-w-[75rem]", // 챕터 사이 5rem은 헤더의 pt-20이 맡는다 (아래 여백 0)
    flow: "pt-16",
    pinned: "",
  }[mode]

  // 모드가 바뀌어도 section은 그대로 두어야 책 머리글(RunningHead)이 관찰 대상을 잃지 않는다
  return (
    <section
      id={chapter.id}
      ref={sectionRef}
      data-rest={mode === "pinned" ? (props.restProgress ?? REST) : undefined}
      className={cn("overflow-x-clip", cls)}
      style={mode === "pinned" ? { height: `max(140vh, calc(100vh + ${entries.length * VH_PER_OBJECT}vh))` } : undefined}
    >
      {mode === "list" ? (
        <>
          {/* 장면(Stage)과 같은 높이에 같은 간격으로 놓는다 */}
          <div className="flex min-h-(--chapter-head-h) flex-col justify-end py-[calc(0.75rem*var(--chapter-zoom))]">
            <ChapterHeader compact={wide} chapter={chapter} index={index} overline={overline} note={note} aside={aside} />
          </div>
          <div className="mt-8">{list}</div>
        </>
      ) : mode === "deck" && props.mobile ? (
        <>
          <div className="mx-auto w-(--frame-w)">
            <ChapterHeader chapter={chapter} index={index} overline={overline} note={note} aside={aside} />
          </div>
          {props.mobile}
        </>
      ) : mode === "deck" ? (
        <Deck {...props} entries={props.deckEntries ?? entries} />
      ) : (
        <Stage {...props} sectionRef={sectionRef} pinned={mode === "pinned"} />
      )}
    </section>
  )
}

/* ───────── 데스크톱: 고정 캔버스 ───────── */

function Stage({ chapter, index, overline, note, aside, texture, entries, decor, overlay, pinned, sectionRef }: SceneProps & { pinned: boolean; sectionRef: RefObject<HTMLElement | null> }) {
  const route = useHashRoute()
  const availRef = useRef<HTMLDivElement>(null)
  const retreatRef = useRef<HTMLDivElement>(null)
  // decor 그리기 진행도 (구독형, lib/sceneDraw)
  const [drawStore] = useState(createDrawStore)
  const [fit, setFit] = useState(1)
  const [count, setCount] = useState(0)
  const [forced, setForced] = useState<number[]>([])
  const nodes = useRef(new Map<string, HTMLElement>())
  const [rects, setRects] = useState<Record<string, Rect>>({})
  const n = entries.length
  // 시트가 열려 있으면 (해시로 직접 들어온 경우 포함) 닫을 때 포커스가 돌아올 오브제가 보여야 한다
  const all = !pinned || route?.chapter === chapter.id

  // 캔버스를 가용 영역에 맞춘다. 캔버스의 실제 기준 크기는 1200×720에 루트 배율(루트 글자 크기 / 16)을 곱한 값이다.
  useLayoutEffect(() => {
    const el = availRef.current!
    const measure = () => {
      const k = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16
      setFit(el.getBoundingClientRect().width / (W * k)) // 캔버스 폭 = 프레임 폭 (높이는 --frame-w의 마지막 항이 이미 맞춰 준다)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // decor가 오브제 위치를 필요로 하면 각 오브제의 상자를 재서 건넨다 (오브제 크기가 바뀌면 다시). 렌더된 px를 루트 배율로 나눠 기준 px로 돌린다.
  const wantsRects = typeof decor === "function"
  useLayoutEffect(() => {
    if (!wantsRects) return
    const measure = () => {
      const k = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16
      const next: Record<string, Rect> = {}
      nodes.current.forEach((el, id) => (next[id] = { x: el.offsetLeft / k, y: el.offsetTop / k, w: el.offsetWidth / k, h: el.offsetHeight / k }))
      setRects(next)
    }
    measure()
    const ro = new ResizeObserver(measure)
    nodes.current.forEach((el) => ro.observe(el))
    return () => ro.disconnect()
  }, [wantsRects, n])

  // 스크롤 진행도 → 등장 개수, 마지막 물러남 (opacity·translateY만: scale은 글자를 비트맵 확대·축소한다, D73)
  useEffect(() => {
    if (!pinned) return
    const sec = sectionRef.current!
    let raf = 0
    // 성능: 스크롤 프레임마다 캔버스 전체(수백 개 요소)에 상속되는 CSS 변수를 바꾸면 그때마다 전부 스타일을 다시 계산한다.
    // 그래서 물러남은 캔버스 상자 하나의 translate·opacity에 바로 쓰고(합성 레이어라 다시 그리지 않는다),
    // 그리기 진행도는 decor가 구독해 필요한 요소만 직접 바꾼다. 값이 그대로면(화면 밖이면 늘 0 또는 1) 아무것도 건드리지 않는다.
    let lastOut = -1
    let lastCount = -1
    const update = () => {
      raf = 0
      const r = sec.getBoundingClientRect()
      const p = clamp(-r.top / Math.max(1, r.height - innerHeight))
      const c = p < START ? 0 : Math.min(n, Math.floor(((p - START) / (END - START)) * n) + 1)
      if (c !== lastCount) setCount((lastCount = c))
      const out = Math.round(clamp((p - FADE) / (1 - FADE)) * 1000) / 1000
      const retreat = retreatRef.current
      if (retreat && out !== lastOut) {
        lastOut = out
        retreat.style.translate = `0 ${0.75 * out}rem`
        retreat.style.opacity = String(1 - 0.15 * out)
      }
      // decor가 스크롤에 맞춰 그려지게 하는 0~1 진행도 (오브제 등장 구간과 같다)
      setDraw(drawStore, all ? 1 : Math.round(clamp((p - START) / (END - START)) * 1000) / 1000)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    // 빠르게 스크롤해 지나가도 오브제가 다 나온 휴식 지점(data-rest)에서 한 번 멈춘다. 다시 밀면 평소대로 지나간다 (wheelGesture)
    const stopAt = makeStop()
    const onWheel = (e: WheelEvent) => {
      const r = sec.getBoundingClientRect()
      const y = scrollY + r.top + (r.height - innerHeight) * Number(sec.dataset.rest ?? REST)
      stopAt(e, y, matchMedia("(prefers-reduced-motion: reduce)").matches)
    }
    update()
    addEventListener("scroll", onScroll, { passive: true })
    addEventListener("resize", onScroll)
    addEventListener("wheel", onWheel, { passive: false })
    return () => {
      removeEventListener("scroll", onScroll)
      removeEventListener("resize", onScroll)
      removeEventListener("wheel", onWheel)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [pinned, n, sectionRef, all, drawStore])

  return (
    <div className={cn("flex h-[calc(100vh-var(--head-h))] flex-col pb-(--frame-pad)", pinned && "sticky top-(--head-h)")}>
      {/* 헤더와 캔버스는 프레임 폭을 공유한다: 헤더 왼쪽 끝 = 캔버스 왼쪽 끝, 번호 오른쪽 끝 = 캔버스 오른쪽 끝 */}
      <div className="mx-auto box-border flex h-(--chapter-head-h) w-(--frame-w) shrink-0 flex-col justify-end py-[calc(0.75rem*var(--chapter-zoom))]">
        <ChapterHeader compact chapter={chapter} index={index} overline={overline} note={note} aside={aside} />
      </div>
      <div ref={availRef} className="relative mx-auto min-h-0 w-(--frame-w) flex-1">
        <div
          ref={retreatRef}
          // 물러남(translate·opacity)은 스크롤 효과에서 직접 쓴다. 합성 레이어로 올려 바뀔 때 캔버스를 다시 그리지 않게
          className="absolute left-0 top-0 will-change-[translate,opacity]"
          style={{ width: rem(W * fit), height: rem(H * fit) }}
        >
          <div className={cn("relative box-border rounded-xl", textures[texture])} style={{ width: rem(W), height: rem(H), zoom: fit }}>
            <SceneDraw.Provider value={drawStore}>{typeof decor === "function" ? decor(rects) : decor}</SceneDraw.Provider>
            {entries.map((e, i) => {
              const on = all || i < count || forced.includes(i)
              const reveal = (b: Box, delay: number) => ({
                left: rem(b.x),
                top: rem(b.y),
                width: rem(b.w),
                opacity: on ? 1 : 0,
                translate: on ? "0 0" : "0 1.5rem",
                rotate: on ? "0deg" : `${i % 2 ? 6 : -6}deg`,
                pointerEvents: on ? undefined : ("none" as const),
                transitionDelay: on ? `${delay}ms` : "0ms",
              })
              // 키보드 포커스가 들어오면 그 오브제를 즉시 보이게 한다 (Tab은 숨은 오브제에도 닿아야 한다)
              const show = () => !on && setForced((f) => [...f, i])
              const cls = "group/item absolute transition-[opacity,translate,rotate] duration-(--dur-slow) ease-(--ease-out) motion-reduce:transition-none"
              return (
                <div key={e.id}>
                  <div ref={(el) => { if (el) nodes.current.set(e.id, el); else nodes.current.delete(e.id) }} data-in={on} className={cls} style={reveal(e.box, 0)} onFocusCapture={show}>{e.node}</div>
                  {e.memo && (
                    <div data-in={on} className={cls} style={reveal(e.memo.box, 150)} onFocusCapture={show}>
                      <Memo memo={e.memo} desk />
                    </div>
                  )}
                </div>
              )
            })}
            {overlay}
          </div>
        </div>
      </div>
    </div>
  )
}

// 데스크톱 캔버스에서는 화살표(물건을 가리킴)를, 덱에서는 화살표 없이 카드 아래에 놓는다
function Memo({ memo, desk = false }: { memo: NonNullable<SceneEntry["memo"]>; desk?: boolean }) {
  return (
    <HandNote
      rotate={memo.rotate ?? 0}
      arrow={desk && memo.arrow}
      className={cn(desk ? "max-w-full" : "mx-auto text-[1.5rem]", desk && memo.left && "lg:flex-row-reverse lg:[&_svg]:-scale-x-100")}
    >
      {memo.text}
    </HandNote>
  )
}

/* ───────── 모바일·태블릿: 가로 스와이프 덱 ───────── */

// 덱 카드(D72): 고정 높이, 위 62% 오브제 영역(영역에 맞춰 contain) / 아래 정보 영역
function DeckCard({ entry: e, texture }: { entry: SceneEntry; texture: keyof typeof deckTextures }) {
  const { t } = useLang()
  const slot = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ aw: 0, ah: 0, h: 0 })
  const info = e.info

  useLayoutEffect(() => {
    const measure = () => setBox({ aw: slot.current!.clientWidth, ah: slot.current!.clientHeight, h: inner.current!.offsetHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(slot.current!)
    ro.observe(inner.current!)
    return () => ro.disconnect()
  }, [])

  // 오브제는 영역 폭의 90%까지만 키우고(작은 오브제는 거기까지 확대), 높이가 넘치면 줄인다. 자연 폭은 deckW.
  const k = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16
  const w = Math.min((e.deckW ?? e.box.w) * k, box.aw * 0.9)
  const s = box.aw && box.h ? Math.min((box.aw * 0.9) / w, (box.ah * 0.96) / box.h) : 1

  return (
    <div className="flex h-[min(68svh,34rem)] w-full flex-col">
      <div className={cn("flex min-h-0 flex-col px-2 pt-2", info ? "flex-1 rounded-t-xl border-b-0" : "flex-1 rounded-xl", deckTextures[texture])}>
        <div ref={slot} className="relative min-h-0 flex-1">
          <div ref={inner} className="absolute left-1/2 top-1/2" style={{ width: w, transform: `translate(-50%, -50%) scale(${s})`, opacity: box.aw ? 1 : 0 }}>
            {e.deckNode ?? e.node}
          </div>
        </div>
        {e.memo && <Memo memo={e.memo} />}
      </div>
      {info && (
        <div className="flex shrink-0 flex-col gap-1 rounded-b-xl border border-t-0 border-ink/25 bg-paper-2 p-5">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug">{info.title}</h3>
          {info.summary && <p className="line-clamp-2 text-sm leading-snug">{info.summary}</p>}
          {/* 메타 줄과 버튼은 같은 행에서 세로 가운데. 폭이 모자라면 메타 줄이 위, 버튼이 아래로 */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p className="font-num text-xs text-sub">{info.meta}</p>
            <button
              type="button"
              onClick={() => open(info.chapter, info.id)}
              className="relative h-11 shrink-0 rounded-full border border-ink/40 px-4 text-sm font-medium transition-colors duration-(--dur-fast) hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t(ui.deck.more)}
              {/* 카드마다 같은 "자세히"가 반복되므로 이름 뒤에 카드 제목을 붙여 구별한다 (보이는 글자는 그대로 이름 앞에 둔다) */}
              <span className="sr-only">: {info.title}</span>
              <span aria-hidden>{" →"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function Deck({ chapter, index, overline, note, aside, texture, entries, deckTop }: SceneProps) {
  const { t } = useLang()
  return (
    <>
      <div className="mx-auto w-(--frame-w)">
        <ChapterHeader chapter={chapter} index={index} overline={overline} note={note} aside={aside} />
      </div>
      {deckTop}
      <Carousel label={t(chapter.title)} items={entries.map((e) => ({ id: e.id, node: <DeckCard entry={e} texture={texture} /> }))} />
    </>
  )
}

/** 공용 가로 덱: scroll-snap, 다음 카드 살짝 보임, 화살표·점·"n / N". 카드 높이는 가장 긴 카드에 맞춘다 (각 카드는 h-full) */
export function Carousel({ label, items, className }: { label: string; items: { id: string; node: ReactNode }[]; className?: string }) {
  const { t } = useLang()
  const reduce = useMedia("(prefers-reduced-motion: reduce)")
  const track = useRef<HTMLDivElement>(null)
  const [cur, setCur] = useState(0)
  // 스크롤이 멈춘 뒤의 카드 번호. 바뀔 때만 스크린 리더에 알린다 (처음 불러올 때와 필터로 처음 카드로 돌아갈 때는 조용히)
  const [said, setSaid] = useState<{ sig: string; i: number } | null>(null)
  const settled = useRef(0)
  // 키를 연타해도 이동 중인 목표 카드를 기준으로 다음 카드를 정한다
  const goal = useRef({ i: 0, at: 0 })
  const n = items.length
  const sig = items.map((e) => e.id).join()

  // 카드가 0~1장이면 간격을 잴 수 없다: 카드 폭(없으면 1)으로 대신해 0으로 나누지 않게 한다
  const stride = () => {
    const [a, b] = Array.from(track.current!.children) as HTMLElement[]
    return b ? b.offsetLeft - a.offsetLeft : a?.offsetWidth || 1
  }
  const go = (i: number, focus = false) => {
    if (!n) return
    const k = clamp(i, 0, n - 1)
    goal.current = { i: k, at: Date.now() }
    track.current!.scrollTo({ left: k * stride(), behavior: reduce ? "auto" : "smooth" })
    if (focus) track.current!.children[k].querySelector<HTMLElement>("button")?.focus({ preventScroll: true })
  }

  // 카드 구성이 바뀌면(필터) 처음 카드로 돌아가 짧게 페이드한다
  useEffect(() => {
    const el = track.current!
    settled.current = 0
    el.scrollTo({ left: 0 })
    goal.current = { i: 0, at: 0 }
    if (!reduce) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: "ease-out" })
  }, [sig, reduce])

  useEffect(() => {
    const el = track.current!
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const i = clamp(Math.round(el.scrollLeft / stride()), 0, n - 1)
        setCur(i)
        if (Date.now() - goal.current.at > 800) goal.current.i = i
      })
    }
    // 멈춘 위치는 scrollend로 (없는 브라우저는 스크롤이 150ms 멎으면)
    const settle = () => {
      const i = clamp(Math.round(el.scrollLeft / stride()), 0, n - 1)
      if (i === settled.current) return
      settled.current = i
      setSaid({ sig, i })
    }
    const native = "onscrollend" in window
    let timer = 0
    const onScrollDebounced = () => {
      clearTimeout(timer)
      timer = window.setTimeout(settle, 150)
    }
    el.addEventListener("scroll", onScroll, { passive: true })
    if (native) el.addEventListener("scrollend", settle)
    else el.addEventListener("scroll", onScrollDebounced, { passive: true })
    return () => {
      el.removeEventListener("scroll", onScroll)
      el.removeEventListener("scrollend", settle)
      el.removeEventListener("scroll", onScrollDebounced)
      clearTimeout(timer)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [n, sig])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault()
      go(goal.current.i + (e.key === "ArrowRight" ? 1 : -1), true)
    }
  }

  const arrow = "grid size-11 place-items-center rounded-full border border-ink/40 bg-paper-2 text-ink transition-opacity duration-(--dur-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-disabled:opacity-40"
  return (
    <>
    <div
      ref={track}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${label} · ${t(ui.deck.region)}`}
      onKeyDown={onKeyDown}
      className={cn("mt-6 flex snap-x snap-mandatory items-stretch gap-1.5 overflow-x-auto px-[max(9vw,calc(50%-15rem))] pb-3 [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&::-webkit-scrollbar]:hidden", className)}
    >
      {items.map((e, i) => (
        // relative: 카드 안 sr-only(절대 위치) 글자가 트랙의 가로 스크롤 밖 문서 폭을 넓히지 않게 카드 안에 가둔다
        <div key={e.id} role="group" aria-label={`${i + 1} / ${n}`} className="relative flex w-[82vw] max-w-[30rem] shrink-0 snap-center">
          {e.node}
        </div>
      ))}
    </div>
    <div className="mt-3 flex items-center justify-center gap-4">
      {/* 끝에서도 disabled 대신 aria-disabled: 포커스가 버튼에 남는다 (누르면 아무 일도 없다) */}
      <button type="button" aria-label={t(ui.deck.prev)} aria-disabled={cur === 0} onClick={() => go(goal.current.i - 1)} className={arrow}>
        <ChevronLeft aria-hidden className="size-5" />
      </button>
      <div className="flex min-w-24 flex-col items-center gap-2">
        <p aria-hidden className="font-num text-xs tracking-[0.14em] text-sub">{cur + 1} / {n}</p>
        <p role="status" className="sr-only">{said?.sig === sig ? t(ui.deck.position(said.i + 1, n)) : ""}</p>
        {n <= 12 && (
          <span aria-hidden className="flex gap-1.5">
            {items.map((e, i) => <i key={e.id} className={cn("block size-1.5 rounded-full transition-colors duration-(--dur-fast)", i === cur ? "bg-ink" : "bg-sub/40")} />)}
          </span>
        )}
      </div>
      <button type="button" aria-label={t(ui.deck.next)} aria-disabled={cur === n - 1} onClick={() => go(goal.current.i + 1)} className={arrow}>
        <ChevronRight aria-hidden className="size-5" />
      </button>
    </div>
    </>
  )
}
