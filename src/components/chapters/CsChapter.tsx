import { useState } from "react"
import { Carousel, ChapterScene, type SceneEntry } from "@/components/book/ChapterScene"
import { Binder, CardsPage, CourseCard, Empty, IndexTabs, Notebooks, TicketBundle } from "@/components/chapters/CsObjects"
import { BINDER, toneOf } from "@/components/chapters/csTone"
import { chapters, numberOf } from "@/content/chapters"
import { courseCatalog, csUi, type Term, type Track } from "@/content/cs"
import { CourseFilter } from "@/lib/course/filter"
import { useLang } from "@/lib/i18n"
import { cn } from "@/lib/utils"

const chapter = chapters.find((c) => c.id === "cs")!
const index = numberOf(chapter)
const fill = "w-full max-w-none"

// 모바일 필터 칩: 가로로 스크롤되는 한 줄
function ChipRow<T extends string>({ label, all, items, value, onPick, dot }: {
  label: string
  all: string
  items: { id: T; label: string }[]
  value: T | null
  onPick: (v: T | null) => void
  dot?: (id: T) => string
}) {
  const chip = (active: boolean) =>
    cn(
      "inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-ink/40 px-4 text-sm font-medium transition-colors duration-(--dur-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      active ? "bg-ink text-paper" : "bg-paper-2 text-ink",
    )
  return (
    // 칩이 넘치면 가로로 스크롤한다. 마우스로는 스크롤바를 끌어야 넘길 수 있어 숨기지 않고, 칩에 붙지 않게 아래를 띄운다.
    // 터치 기기는 손가락으로 밀면 되고 막대가 칩 테두리에 겹치므로 숨긴다 (오른쪽 끝에서 잘린 칩이 더 있다는 표시)
    <div role="group" aria-label={label} className="flex gap-2 overflow-x-auto px-4 pb-3 sm:px-6 pointer-coarse:pb-0 pointer-coarse:[scrollbar-width:none] pointer-coarse:[&::-webkit-scrollbar]:hidden">
      <button type="button" aria-pressed={value === null} onClick={() => onPick(null)} className={chip(value === null)}>{all}</button>
      {items.map((x) => (
        <button key={x.id} type="button" aria-pressed={value === x.id} onClick={() => onPick(x.id)} className={chip(value === x.id)}>
          {dot && <i aria-hidden className="obj-light size-2.5 rounded-full ring-1 ring-ink/40 dark:brightness-90" style={{ background: dot(x.id) }} />}
          {x.label}
        </button>
      ))}
    </div>
  )
}

export function CsChapter() {
  const { t } = useLang()
  // 데스크톱과 모바일이 필터 하나를 같이 쓴다. 새로고침하면 초기화
  const [filter, setFilter] = useState(() => new CourseFilter(courseCatalog))
  const results = filter.getResults()
  const pickTerm = (v: Term | null) => setFilter((f) => f.clickTerm(v))
  const pickTrack = (v: Track | null) => setFilter((f) => f.clickTrack(v))

  // 캔버스(1200×720, 테두리 안쪽 1198×718) 위 위치. 등장 순서 = 바인더 → 공책 → 색인 탭 → 카드 → 티켓
  const entries: SceneEntry[] = [
    { id: "binder", node: <Binder className={fill} />, box: { x: 14, y: 14, w: BINDER.w } },
    { id: "notebooks", node: <Notebooks term={filter.term} onPick={pickTerm} className={fill} />, box: { x: 46, y: 48, w: 304 } },
    { id: "tabs", node: <IndexTabs track={filter.track} onPick={pickTrack} className={fill} />, box: { x: 1066, y: 44, w: 116 } },
    { id: "cards", node: <CardsPage shown={results} sig={filter.getKey()} height={640} className={fill} />, box: { x: 394, y: 42, w: 660 } },
    { id: "tickets", node: <TicketBundle className={fill} />, box: { x: 56, y: 470, w: 296 } },
  ]

  // 모바일·태블릿: 데스크톱과 같은 인덱스 카드를 배경 없이 가로 덱으로 한 장씩
  const mobile = (
    <>
      <div className="mt-5 space-y-2">
        <ChipRow label={t(csUi.termsLabel)} all={t(csUi.allTerms)} items={courseCatalog.terms.map((x) => ({ id: x.id, label: t(x.label) }))} value={filter.term} onPick={pickTerm} />
        <ChipRow label={t(csUi.tracksLabel)} all={t(csUi.allTracks)} items={courseCatalog.tracks.map((x) => ({ id: x.id, label: t(x.label) }))} value={filter.track} onPick={pickTrack} dot={(id) => toneOf[id]} />
      </div>
      <p role="status" className="sr-only">{t(csUi.resultCount(results.length))}</p>
      <Carousel
        label={t(chapter.title)}
        className="mt-4 pt-3"
        items={
          results.length
            ? results.map((c) => ({ id: c.id, node: <CourseCard course={c} deck className="h-full w-full" /> }))
            : [{ id: "empty", node: <Empty className="w-full py-10 text-center" /> }]
        }
      />
      <TicketBundle className="mx-auto mt-6 w-(--frame-w) max-w-[20rem]" />
    </>
  )

  return (
    <ChapterScene
      chapter={chapter}
      index={index}
      overline={csUi.overline}
      note={t(csUi.note)}
      aside={<span className="font-num text-[0.9375rem] font-medium tracking-wide text-sub">{t(csUi.gpa)}</span>}
      texture="grid"
      entries={entries}
      mobile={mobile}
    />
  )
}
