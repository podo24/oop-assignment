import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from "react"

const load = {
  // 꺼진 빌드에선 키째 없어 Prologue 청크가 만들어지지 않는다 (__PROLOGUE__는 vite define 상수)
  ...(__PROLOGUE__ ? { prologue: () => import("@/components/chapters/PrologueChapter").then((m) => ({ default: m.PrologueChapter })) } : {}),
  cs: () => import("@/components/chapters/CsChapter").then((m) => ({ default: m.CsChapter })),
  work: () => import("@/components/chapters/WorkChapter").then((m) => ({ default: m.WorkChapter })),
  projects: () => import("@/components/chapters/ProjectsChapter").then((m) => ({ default: m.ProjectsChapter })),
  stack: () => import("@/components/chapters/StackChapter").then((m) => ({ default: m.StackChapter })),
  contact: () => import("@/components/chapters/ContactChapter").then((m) => ({ default: m.ContactChapter })),
} satisfies Record<string, () => Promise<{ default: ComponentType }>>

type Id = keyof typeof load
const Chapters = Object.fromEntries(Object.entries(load).map(([id, f]) => [id, lazy(f)])) as unknown as Record<Id, ComponentType>

// 불러오는 동안 자리 높이 (데스크톱 1440×900에서 잰 대략값. 내용 데이터를 번들에 끌어오지 않으려고 상수로 둔다)
const height: Record<Id, string> = {
  prologue: "220vh",
  cs: "160vh",
  work: "160vh",
  projects: "500vh", // (프로젝트 수 + 1) × 100vh: 프로젝트를 넣고 빼면 같이 고친다
  stack: "75vh",
  contact: "110vh",
}

// 챕터 코드는 첫 화면이 그려지자마자 받아 둔다 (그리기와 달리 내려받기는 첫 화면을 막지 않는다)
let prefetched = false
const prefetch = () => {
  if (prefetched) return
  prefetched = true
  Object.values(load).forEach((f) => void f())
}

// 책 머리글이 관찰하는 래퍼(data-chapter)는 로드 전후에 그대로이고, 안의 section만 fallback → 실제 챕터로 바뀐다.
// 챕터는 첫 화면(LCP)이 그려진 뒤 하나씩 간격을 두고 마운트한다: 한 번에 그리면 긴 작업이 되어 첫 화면을 막는다.
// 단 그 전에 사용자가 그 챕터까지 스크롤해 오면 바로 그린다 (기다리면 빈 자리만 보인다)
export function LazyChapter({ id, order }: { id: string; order: number }) {
  const Chapter = Chapters[id as Id]
  const [on, setOn] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    prefetch()
    const t = setTimeout(() => setOn(true), 400 + order * 250)
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setOn(true))
    io.observe(ref.current!)
    return () => {
      clearTimeout(t)
      io.disconnect()
    }
  }, [order])
  const fallback = <section id={id} data-fallback style={{ height: height[id as Id] }} />
  return (
    <div ref={ref} data-chapter={id}>
      {on ? <Suspense fallback={fallback}><Chapter /></Suspense> : fallback}
    </div>
  )
}

// 챕터가 실제로 그려질 때까지 기다린다 (스크롤 위치 계산용). 상한 5초.
// oxlint-disable-next-line react/only-export-components
export async function chapterReady(id: string) {
  await load[id as Id]?.()
  for (let i = 0; i < 300; i++) {
    const el = document.getElementById(id)
    if (el && !el.hasAttribute("data-fallback")) return el
    await new Promise((r) => setTimeout(r, 16))
  }
  return document.getElementById(id)
}
