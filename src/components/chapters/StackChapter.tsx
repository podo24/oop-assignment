import { useRef, useState } from "react"
import { ChapterHeader } from "@/components/book/ChapterHeader"
import { chapters, numberOf } from "@/content/chapters"
import { stackSections, stackUi, type Entry } from "@/content/stack"
import { useLang } from "@/lib/i18n"
import { open } from "@/lib/useHashRoute"
import { reducedMotion, useInView } from "@/lib/useInView"
import { cn } from "@/lib/utils"

const chapter = chapters.find((c) => c.id === "stack")!
const index = numberOf(chapter)

function Line({ entry, shown, delay }: { entry: Entry; shown: boolean; delay: number }) {
  const { t } = useLang()
  const name = typeof entry.name === "string" ? entry.name : t(entry.name)
  // 같은 쪽 번호는 한 번만 적고, 그 쪽이 가리키는 항목 이름은 툴팁으로 보여 준다. 누르면 첫 항목 시트를 연다.
  const byPage = new Map<number, Entry["refs"]>()
  for (const r of entry.refs) byPage.set(r.page, [...(byPage.get(r.page) ?? []), r])
  const pages = [...byPage].map(([page, rs]) => ({ page, rs, label: rs.map((r) => t(r.label)).join(" · ") }))
  // 쪽 번호가 많으면 이름 아래에 한 줄씩 나눠 적는다 (오른쪽 정렬로 접으면 읽기 어렵다)
  const stacked = pages.length > 3
  return (
    <li
      className={cn("flex flex-wrap items-baseline gap-x-2 py-0.5 transition-[opacity,translate] duration-(--dur-base) ease-(--ease-out)", !shown && "translate-y-1 opacity-0")}
      style={{ transitionDelay: shown ? `${delay}ms` : "0ms" }}
    >
      <span className="shrink-0 font-semibold">{name}</span>
      {(entry.learning || entry.taking) && (
        <span className="shrink-0 font-hand text-[1.25rem] leading-none text-blue-deep">{t(entry.learning ? stackUi.learning : stackUi.taking)}</span>
      )}
      {!stacked && <span aria-hidden className="min-w-4 flex-1 translate-y-[-0.2em] border-b-2 border-dotted border-sub/50" />}
      <span className={cn("font-num text-[0.8125rem] leading-relaxed", stacked ? "flex basis-full flex-wrap gap-x-4 pl-1" : "max-w-[65%] text-right")}>
        {pages.map(({ page, rs, label }, i) => {
          const r = rs[0]
          return (
            <span key={page}>
              {!stacked && i > 0 && ", "}
              <a
                href={`#/${r.chapter}/${r.id}`}
                aria-label={`${name}: ${label}, ${stackUi.page(page)}`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return
                  e.preventDefault()
                  open(r.chapter, r.id)
                }}
                className="group relative inline-block py-2 -my-2 text-blue-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="group-hover:bg-[linear-gradient(transparent_55%,color-mix(in_srgb,var(--blue)_60%,transparent)_55%)] group-focus-visible:bg-[linear-gradient(transparent_55%,color-mix(in_srgb,var(--blue)_60%,transparent)_55%)]">
                  {stackUi.page(page)}
                </span>
                <span
                  aria-hidden
                  className="pointer-events-none absolute bottom-full right-0 z-10 mb-1 w-max max-w-56 rounded bg-ink px-2 py-1 text-left text-[0.75rem] leading-snug text-paper opacity-0 transition-opacity duration-(--dur-fast) group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  {label}
                </span>
              </a>
            </span>
          )
        })}
      </span>
    </li>
  )
}

// 첫 글자별 묶음. 영문은 알파벳 순, 한글은 맨 뒤 "ㄱ–ㅎ".
function groups(names: Entry[], t: (v: { ko: string; en: string }) => string) {
  const nameOf = (e: Entry) => (typeof e.name === "string" ? e.name : t(e.name))
  const key = (e: Entry) => (/[가-힣]/.test(nameOf(e)[0]) ? stackUi.hangul : nameOf(e)[0].toUpperCase())
  const sorted = names.toSorted((a, b) => {
    const ka = key(a), kb = key(b)
    if (ka !== kb) return ka === stackUi.hangul ? 1 : kb === stackUi.hangul ? -1 : ka.localeCompare(kb)
    return nameOf(a).localeCompare(nameOf(b), "en", { sensitivity: "base" })
  })
  const out: { key: string; items: Entry[] }[] = []
  for (const e of sorted) {
    const k = key(e)
    if (out.at(-1)?.key === k) out.at(-1)!.items.push(e)
    else out.push({ key: k, items: [e] })
  }
  return out
}

export function StackChapter() {
  const { t, lang } = useLang()
  const [ref, seen, instant] = useInView<HTMLDivElement>(0.15)
  const step = reducedMotion() || instant ? 0 : 35
  let n = 0
  const [cur, setCur] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const sec = stackSections[cur]
  const onKey = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
    if (!d) return
    e.preventDefault()
    const i = (cur + d + stackSections.length) % stackSections.length
    setCur(i)
    tabs.current[i]?.focus()
  }
  return (
    <section id="stack" className="mx-auto w-(--frame-w) lg:pb-12 lg:pt-(--head-h)">
      <div className="flex flex-col justify-end pb-3 pt-20 lg:h-(--chapter-head-h) lg:py-[calc(0.75rem*var(--chapter-zoom))]">
        <ChapterHeader compact chapter={chapter} index={index} overline={stackUi.overline} note={t(stackUi.note)} />
      </div>
      <div ref={ref} className="relative mt-4 rounded-xl bg-paper p-5 text-ink shadow-obj dark:bg-paper-2 dark:ring-1 dark:ring-ink/20 md:p-10">
        {/* 주력 / 다뤄 본 것 / 배우는 중 탭 (D78). 처음에는 주력이 열린다. ←/→로 탭 사이를 옮긴다 */}
        <div role="tablist" aria-label={t(stackUi.tabs)} onKeyDown={onKey} className="-mx-1 mb-6 flex flex-wrap gap-x-6 gap-y-2 border-b border-line dark:border-sub/30 md:mb-8">
          {stackSections.map((s, i) => {
            const on = i === cur
            return (
              <button
                key={s.id}
                ref={(el) => { tabs.current[i] = el }}
                type="button"
                role="tab"
                id={`stack-tab-${s.id}`}
                aria-selected={on}
                aria-controls="stack-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setCur(i)}
                className={cn(
                  "-mb-px flex min-h-11 items-baseline gap-2 border-b-2 px-1 pb-2 leading-none transition-colors duration-(--dur-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  on ? "border-blue-deep text-blue-deep" : "border-transparent text-sub hover:text-ink",
                )}
              >
                <span lang="en" className="font-serif text-[1.75rem] italic md:text-[2.25rem]">{s.title.en}</span>
                {lang === "ko" && <span className="text-[0.875rem]">{s.title.ko}</span>}
                <span className="font-num text-[0.75rem]">{s.entries.length}</span>
              </button>
            )
          })}
        </div>
        <div id="stack-panel" role="tabpanel" aria-labelledby={`stack-tab-${sec.id}`} className="gap-x-14 md:columns-2">
          {groups(sec.entries, t).map((g) => (
            <section key={sec.id + g.key} className="mb-2.5 break-inside-avoid md:mb-6">
              <h3 className={cn("flex items-center gap-3 text-[1.5rem] leading-none text-ink", /[ㄱ-ㅎ가-힣]/.test(g.key) ? "font-semibold" : "font-serif italic")}>
                {g.key}
                <span aria-hidden className="h-px flex-1 bg-sub/30" />
              </h3>
              <ul>
                {g.items.map((e) => (
                  <Line key={typeof e.name === "string" ? e.name : e.name.en} entry={e} shown={seen} delay={n++ * step} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  )
}
