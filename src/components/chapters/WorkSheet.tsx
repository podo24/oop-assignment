import { cn, serifOr } from "@/lib/utils"
import type { ReactNode } from "react"
import { Highlight } from "@/components/book/Highlight"
import { Polaroid } from "@/components/book/Polaroid"
import { SessionTimeline } from "@/components/chapters/Mentoring"
import { GradeTable, TerminalWindow } from "@/components/chapters/WorkObjects"
import { sessions, workUi, type WorkItem } from "@/content/work"
import { useLang } from "@/lib/i18n"

// 시트 상단 사진. 사진이 있는 항목만.
function Photos({ item }: { item: WorkItem }) {
  const { t } = useLang()
  const first = item.photos?.[0]
  const alt = (i: number) => t(item.photoAlts![i])

  if (item.id === "mentoring") {
    const [gate, museum] = sessions.filter((s) => s.photo).map((s) => s.photo!)
    return (
      <div className="mb-8 flex items-end gap-4">
        <div className="w-[42%]">
          <Polaroid rotate={-2} src={gate.src} alt={t(gate.alt)} caption={t(gate.caption)} width={gate.width} height={gate.height} imgClassName="aspect-[3/4] object-center" />
        </div>
        <div className="w-[58%]">
          <Polaroid rotate={2} src={museum.src} alt={t(museum.alt)} caption={t(museum.caption)} width={museum.width} height={museum.height} imgClassName="aspect-[7/3] object-center" />
        </div>
      </div>
    )
  }
  if (!first) return null
  if (item.id === "tutor") {
    return (
      <div className="mx-auto mb-8 w-full max-w-[23.75rem]">
        <Polaroid corners rotate={-2} src={first} alt={alt(0)} caption={t(workUi.tutorMemo)} width={1200} height={960} imgClassName="aspect-[5/4] object-center" />
      </div>
    )
  }
  return (
    <div className="mx-auto mb-8 w-full max-w-[17.5rem]">
      <Polaroid rotate={2} src={first} alt={alt(0)} caption={t(workUi.photoCaption.council)} width={1200} height={1297} imgClassName="aspect-[1200/1297] object-contain bg-paper-2" />
    </div>
  )
}

// 항목별 오브제: 사진 / 학년표 / 스탬프 카드(회차 타임라인) / 터미널
function Objects({ item }: { item: WorkItem }) {
  return (
    <>
      <Photos item={item} />
      {item.id === "tutor" && <div className="mb-8 flex"><GradeTable big /></div>}
      {item.id === "mentoring" && (
        <div className="mb-8">
          <SessionTimeline />
        </div>
      )}
      {item.id === "server-team" && (
        <div className="mb-8">
          <TerminalWindow />
        </div>
      )}
    </>
  )
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h3 className="mb-2 text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-sub">{title}</h3>
      {children}
    </section>
  )
}

// 시트 본문. 오버라인·제목·역할·기간·페이지 번호는 DetailSheet가 담당한다.
export function WorkSheet({ item }: { item: WorkItem }) {
  const { t } = useLang()
  const s = workUi.sheet
  return (
    <>
      {item.quote && (
        <blockquote className={cn("mb-5 text-[1.375rem] leading-snug", serifOr(item.quote.text))}>
          “{item.quote.text}”
          <footer className="mt-1 font-sans text-[0.8125rem] not-italic text-sub">— {item.quote.author}</footer>
        </blockquote>
      )}
      <p className={cn(serifOr(t(item.headline)), "text-balance text-[1.25rem] leading-snug")}>{t(item.headline)}</p>
      <div className="mt-6 empty:hidden"><Objects item={item} /></div>

      <Section title={t(s.context)}>
        <p>{t(item.context)}</p>
      </Section>

      <Section title={t(s.did)}>
        <ul className="list-disc space-y-2 pl-5 marker:text-blue-deep">
          {item.details.map((d, i) => <li key={i}>{t(d)}</li>)}
        </ul>
      </Section>

      <Section title={t(s.learned)}>
        <p><Highlight>{t(item.learned)}</Highlight></p>
      </Section>

      <ul className="mt-8 flex flex-wrap gap-2">
        {item.keywords.map((k, i) => (
          <li key={i} className="rounded-full border border-sub/50 px-3 py-1 text-xs font-medium">{t(k)}</li>
        ))}
      </ul>
    </>
  )
}
