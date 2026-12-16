import { useState, type KeyboardEvent } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Stamp } from "@/components/book/Stamp"
import { Section } from "@/components/chapters/WorkSheet"
import { prologueUi, type ProItem } from "@/content/prologue"
import { useLang } from "@/lib/i18n"
import { cn } from "@/lib/utils"

const arrow = "grid size-11 place-items-center rounded-full border border-sub/40 text-ink transition-colors duration-(--dur-fast) hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-30"

// 책 속의 책: 호 선택 탭 + 표지 → 목차 넘김. 이 오브제에서만 넘김 인터랙션을 쓴다.
export function DoranBook({ item }: { item: ProItem }) {
  const { t } = useLang()
  const d = prologueUi.doranSheet
  const issues = item.issues!
  const [issue, setIssue] = useState(0)
  const [page, setPage] = useState(0)
  const cur = issues[issue]

  const go = (delta: number) => setPage((p) => Math.min(1, Math.max(0, p + delta)))
  const pick = (i: number) => {
    setIssue(i)
    setPage(0)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
    e.preventDefault()
    go(e.key === "ArrowLeft" ? -1 : 1)
  }

  return (
    <>
      <div role="group" aria-label={t(d.issues)} className="flex gap-6 pt-5">
        {issues.map((it, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={issue === i}
            onClick={() => pick(i)}
            className={cn(
              "relative h-11 rounded-full border border-ink/40 px-5 text-sm font-medium transition-colors duration-(--dur-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              issue === i ? "bg-ink text-paper" : "bg-paper text-ink",
            )}
          >
            {t(it.label)}
            {it.stamp && (
              <Stamp rotate={-12} className="pointer-events-none absolute -right-7 -top-6 size-12 bg-paper-2/80 lg:size-12 [&>span]:text-[0.625rem] lg:[&>span]:text-[0.625rem]">
                {t(it.stamp)}
              </Stamp>
            )}
          </button>
        ))}
      </div>

      <div
        role="group"
        aria-roledescription="carousel"
        aria-label={`${t(d.book)} · ${t(cur.label)}`}
        tabIndex={0}
        onKeyDown={onKey}
        className="mt-6 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <div className="relative mx-auto w-full max-w-[18.75rem] [perspective:87.5rem]" style={{ aspectRatio: `${cur.cover.w} / ${cur.cover.h}` }}>
          {/* 아래 장: 목차 */}
          <img src={cur.toc.src} alt={page ? t(cur.toc.alt) : ""} width={cur.toc.w} height={cur.toc.h} loading="lazy" className="absolute inset-0 size-full bg-paper object-contain shadow-obj ring-1 ring-ink/15" />
          {/* 위 장: 표지. 왼쪽 가장자리를 축으로 넘어간다 (reduced-motion이면 크로스페이드) */}
          <img
            src={cur.cover.src}
            alt={page ? "" : t(cur.cover.alt)}
            width={cur.cover.w}
            height={cur.cover.h}
            loading="lazy"
            className={cn(
              "absolute inset-0 size-full origin-left object-cover shadow-obj ring-1 ring-ink/15 [backface-visibility:hidden]",
              "transition-[transform,opacity] duration-(--dur-slow) ease-(--ease-out)",
              page ? "pointer-events-none [transform:rotateY(-110deg)] motion-reduce:[transform:none] motion-reduce:opacity-0" : "",
            )}
          />
        </div>
        <div className="mt-4 flex items-center justify-center gap-4">
          <button type="button" aria-label={t(d.prev)} disabled={page === 0} onClick={() => go(-1)} className={arrow}>
            <ChevronLeft aria-hidden className="size-5" />
          </button>
          <p aria-live="polite" className="min-w-24 text-center font-num text-xs tracking-wide text-sub">
            {t(page ? d.toc : d.cover)} · {page + 1} / 2
          </p>
          <button type="button" aria-label={t(d.next)} disabled={page === 1} onClick={() => go(1)} className={arrow}>
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </div>
      </div>

      <Section title={t(d.chapters)}>
        <ol className="space-y-1">
          {cur.chapters.map((c, i) => (
            <li key={i} className="flex gap-3">
              <span aria-hidden className="w-5 shrink-0 font-num text-sm text-blue-deep">{i + 1}</span>
              <span>{t(c)}</span>
            </li>
          ))}
        </ol>
      </Section>
    </>
  )
}
