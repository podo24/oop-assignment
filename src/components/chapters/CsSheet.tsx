import { DetailSheet } from "@/components/book/DetailSheet"
import { Highlight } from "@/components/book/Highlight"
import { Section } from "@/components/chapters/WorkSheet"
import { LangChips } from "@/components/chapters/CsObjects"
import { toneOf } from "@/components/chapters/csTone"
import { chapters } from "@/content/chapters"
import { courseCatalog, csUi, talks, termLabel, trackLabel } from "@/content/cs"
import type { Course } from "@/lib/course/course"
import { useLang } from "@/lib/i18n"
import { close, open, useHashRoute } from "@/lib/useHashRoute"
import { useLast } from "@/lib/useLast"

const page = chapters.find((c) => c.id === "cs")!.page

function CourseBody({ c }: { c: Course }) {
  const { t } = useLang()
  const s = csUi.sheet
  return (
    <>
      <p className="flex items-center gap-2 text-[0.875rem] text-sub">
        <i aria-hidden className="size-3 rounded-full ring-1 ring-ink/40" style={{ background: toneOf[c.track] }} />
        <span className="sr-only">{t(s.track)}: </span>
        {t(trackLabel(c.track))}
      </p>
      <LangChips langs={c.langs} className="mt-3" />
      {c.inProgress && <p className="mt-6 -rotate-2 font-hand text-[1.875rem] leading-tight text-blue-deep">{t(csUi.writing)}</p>}
      {c.learned && (
        <Section title={t(s.learned)}>
          <p><Highlight>{t(c.learned)}</Highlight></p>
        </Section>
      )}
      {c.work && (
        <Section title={t(s.work)}>
          <p>{t(c.work)}</p>
        </Section>
      )}
      {!c.hasNotes() && <p className="mt-6 text-sub">{t(s.none)}</p>}
      {c.link && (
        <button
          type="button"
          onClick={() => open(c.link!.chapter, c.link!.id)}
          className="mt-8 h-11 rounded-full bg-ink px-5 text-sm font-medium text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {t(s.continue)}
        </button>
      )}
    </>
  )
}

// 티켓 한 장: 왼쪽 날짜 칸 | 절취선 | 제목·주관
function TalkList() {
  const { t } = useLang()
  return (
    <ol className="space-y-3">
      {talks.map((tk, i) => (
        <li key={i} className="relative flex overflow-hidden rounded-md border border-sub/30 bg-paper">
          <span aria-hidden className="absolute -top-[0.4375rem] left-[5rem] size-3.5 rounded-full border border-sub/30 bg-paper-2" />
          <span aria-hidden className="absolute -bottom-[0.4375rem] left-[5rem] size-3.5 rounded-full border border-sub/30 bg-paper-2" />
          <span className="w-[5.5rem] shrink-0 border-r-2 border-dashed border-sub/40 p-3 font-num text-[0.75rem] text-blue-deep">{tk.date}</span>
          <span className="flex-1 p-3">
            <span className="block text-balance font-semibold leading-snug">{t(tk.title)}</span>
            {tk.host && <span className="mt-0.5 block text-[0.8125rem] text-sub">{t(csUi.sheet.host)} · {t(tk.host)}</span>}
          </span>
        </li>
      ))}
    </ol>
  )
}

// #/cs/<과목 id> 또는 #/cs/talks
export function CsSheet() {
  const { t } = useLang()
  const route = useHashRoute()
  const current = route?.chapter === "cs" ? (route.id === "talks" ? ("talks" as const) : courseCatalog.find(route.id) ?? undefined) : undefined
  const shown = useLast(current)
  if (!shown) return null

  const base = { open: !!current, onClose: close, page }
  if (shown === "talks") {
    return (
      <DetailSheet {...base} returnTo="cs/talks" overline={t(csUi.sheet.talksOverline)} title={t(csUi.tickets.title)} subtitle={t(csUi.tickets.sheetNote)}>
        <TalkList />
      </DetailSheet>
    )
  }
  return (
    <DetailSheet {...base} returnTo={`cs/${shown.id}`} overline={t(csUi.sheet.overline)} title={t(shown.name)} period={t(termLabel(shown.term))}>
      <CourseBody c={shown} />
    </DetailSheet>
  )
}
