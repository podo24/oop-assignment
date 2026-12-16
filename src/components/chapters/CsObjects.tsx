import { Paperclip, Pencil, Ticket } from "lucide-react"
import { BINDER, toneOf } from "@/components/chapters/csTone"
import { courses, csUi, talks, termLabel, terms, trackLabel, tracks, type Course, type Term, type Track } from "@/content/cs"
import { useLang } from "@/lib/i18n"
import { open } from "@/lib/useHashRoute"
import { cn, rem } from "@/lib/utils"

// 바인더 페이지·인덱스 카드는 읽는 종이라 색인·Projects 지면처럼 밤 팔레트를 따른다.
// 그 위에 놓인 작은 실물(공책·색인 탭·카드 윗띠·책갈피·티켓·링)만 낮 팔레트(obj-light)로 고정하고 밤엔 brightness만 낮춘다.
const obj = "obj-light dark:brightness-90"
const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
const lift = "transition-transform duration-(--dur-base) ease-(--ease-out) hover:-translate-y-1 focus-visible:-translate-y-1"

const notebookTone = [
  "var(--blue)",
  "var(--green)",
  "var(--wood)",
  "color-mix(in srgb, var(--blue-deep) 30%, var(--paper))",
] as const
const notebookTilt = [-0.8, 0.6, -0.5, 0.8] as const

/* ───────── 바인더 (배경): 왼쪽 페이지 · 링 · 줄노트 오른쪽 페이지 ───────── */

// 오른쪽 페이지(바인더 안쪽 12px 여백 안) 높이에 들어가는 줄 수: 첫 줄 31px, 이후 32px 간격
const RULES = Math.floor((BINDER.h - 24 - 31) / 32) + 1

export function Binder({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("relative rounded-xl bg-ink-fixed shadow-obj dark:ring-1 dark:ring-blue/50", className)} style={{ height: rem(BINDER.h) }}>
      <div className="absolute inset-3 flex overflow-hidden rounded-md">
        <div className="shrink-0 bg-paper-2" style={{ width: rem(BINDER.left) }} />
        {/* 줄노트: 32px마다 1px 줄. 반복 그라데이션으로 그으면 장면 zoom이 소수배일 때(1366px, 배율 125·150% 화면) 줄이 군데군데 사라져서
            실제 테두리로 긋는다 (테두리는 0이 아니면 최소 1 기기 픽셀로 그려진다). 밤 종이 위에선 같은 비율이면 줄이 너무 진해서 비율을 낮춘다 */}
        <div className="relative flex-1 bg-paper [--rule:55%] dark:[--rule:30%]">
          {Array.from({ length: RULES }, (_, i) => (
            <span key={i} className="absolute inset-x-0 border-t border-[color-mix(in_srgb,var(--blue)_var(--rule),transparent)]" style={{ top: rem(31 + 32 * i) }} />
          ))}
        </div>
      </div>
      <div className="absolute inset-y-3 w-10 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgb(30_42_68/.16),transparent)]" style={{ left: rem(12 + BINDER.left) }} />
      {[84, 244, 404, 564].map((y) => (
        <span key={y} className="obj-light absolute h-4 w-9 -translate-x-1/2 rounded-full border-[0.1875rem] border-sub bg-line shadow-obj" style={{ left: rem(12 + BINDER.left), top: rem(y) }} />
      ))}
    </div>
  )
}

/* ───────── 학기 공책 4권 ───────── */

export function Notebooks({ term, onChange, className }: { term: Term | null; onChange: (t: Term | null) => void; className?: string }) {
  const { t } = useLang()
  return (
    <div role="group" aria-label={t(csUi.termsLabel)} className={cn("flex flex-col gap-2.5", className)}>
      {terms.map((x, i) => {
        const active = term === x.id
        const writing = x.id === "2026-2"
        const n = courses.filter((c) => c.term === x.id).length
        return (
          <button
            key={x.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(active ? null : x.id)}
            className={cn(
              obj,
              "relative flex h-[5.25rem] w-full items-center rounded-l-sm rounded-r-md text-left text-ink shadow-obj",
              "transition-transform duration-(--dur-base) ease-(--ease-out) hover:-translate-y-0.5 focus-visible:-translate-y-0.5",
              focus,
              active && "translate-x-2.5 ring-2 ring-ink",
            )}
            // 책등(왼쪽 1.25rem 어두운 띠)은 공책 배경에 함께 칠한다. 따로 둥근 띠를 얹으면 모서리에 공책 색이 삐져나온다
            style={{ background: `linear-gradient(90deg, color-mix(in srgb, var(--ink) 25%, transparent) 0 1.25rem, transparent 1.25rem), ${notebookTone[i]}`, rotate: `${notebookTilt[i]}deg` }}
          >
            <span aria-hidden className="w-5 shrink-0" />
            <span className="flex flex-1 flex-col px-4">
              <span className="text-[1.0625rem] font-semibold leading-tight">{t(x.label)}</span>
              <span className="mt-1 font-num text-[0.6875rem] text-ink/75">{t(csUi.courseCount(n))}</span>
            </span>
            {writing && (
              <>
                <span className="mr-4 -rotate-3 font-hand text-[1.625rem] leading-none text-blue-deep">{t(csUi.writing)}</span>
                <Pencil aria-hidden className="absolute -top-4 right-3 size-9 rotate-[35deg] fill-sticky stroke-ink" strokeWidth={1.5} />
              </>
            )}
          </button>
        )
      })}
    </div>
  )
}

/* ───────── 색인 탭 (전체 + 트랙 6) ───────── */

// "·" 뒤에서만 줄을 바꾸게 한다 (한글 keep-all은 중점에서 끊지 않는다)
const soft = (s: string) => s.replace(/·/g, "·​")

export function IndexTabs({ track, onChange, className }: { track: Track | null; onChange: (t: Track | null) => void; className?: string }) {
  const { t } = useLang()
  const items: { id: Track | null; label: string; tone: string }[] = [
    { id: null, label: t(csUi.all), tone: "var(--paper-2)" },
    ...tracks.map((x) => ({ id: x.id, label: t(x.label), tone: toneOf[x.id] })),
  ]
  return (
    <div role="group" aria-label={t(csUi.tracksLabel)} className={cn("flex flex-col gap-1.5", className)}>
      {items.map((x) => {
        const active = track === x.id
        return (
          <button
            key={x.id ?? "all"}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(active ? null : x.id)}
            className={cn(
              obj,
              "flex h-[5.125rem] w-full items-center rounded-r-lg px-3 text-left text-[0.8125rem] leading-tight text-ink shadow-obj ring-1 ring-ink/20",
              "transition-transform duration-(--dur-base) ease-(--ease-out) hover:translate-x-1 focus-visible:translate-x-1",
              focus,
              active ? "translate-x-2.5 font-bold ring-2 ring-ink" : "font-medium",
            )}
            style={{ background: x.tone }}
          >
            {soft(x.label)}
          </button>
        )
      })}
    </div>
  )
}

/* ───────── 과목 인덱스 카드 ───────── */

// max: 넘치는 언어는 "+n" 하나로 접는다 (모바일 카드)
export function LangChips({ langs, max, className }: { langs?: string[]; max?: number; className?: string }) {
  if (!langs?.length) return null
  const rest = max && langs.length > max ? langs.length - max : 0
  const chip = "rounded-full border border-line dark:border-sub/40 px-2 py-0.5 text-[0.75rem] leading-none text-ink"
  return (
    <ul className={cn("flex flex-wrap gap-1", className)}>
      {langs.slice(0, rest ? max : undefined).map((l) => (
        <li key={l} className={chip}>{l}</li>
      ))}
      {rest > 0 && <li className={chip}>+{rest}</li>}
    </ul>
  )
}

// bare: 덱 카드의 오브제 영역용. 제목·한 줄 요약은 카드 아래 정보 영역이 보여 주므로 분야 이름만 크게 둔다 (D72).
// deck: 모바일 덱용. 배운 것은 4줄까지, 언어 칩은 3개까지 (넘치면 "+n").
export function CourseCard({ course: c, tilt = 0, bare = false, deck = false, className }: { course: Course; tilt?: number; bare?: boolean; deck?: boolean; className?: string }) {
  const { t } = useLang()
  return (
    <div className={cn("relative", className)} style={{ rotate: `${tilt}deg` }}>
      <button
        type="button"
        data-detail={`cs/${c.id}`}
        onClick={() => open("cs", c.id)}
        // <button>은 내용을 세로 가운데로 정렬하는 것이 기본이라, 같은 행 카드의 높이가 다르면 띠 위치가 어긋난다. 위쪽부터 쌓도록 명시한다.
        className={cn("flex h-full w-full flex-col items-stretch justify-start overflow-hidden rounded-sm bg-paper text-left text-ink shadow-obj dark:bg-paper-2 dark:ring-1 dark:ring-ink/20", lift, focus)}
      >
        {/* 윗띠는 색인 탭과 같은 색이어야 해서 낮 팔레트로 고정한다 (밤 wood는 배경과 거의 같다) */}
        <span aria-hidden className={cn(obj, "mt-0 block h-2 shrink-0")} style={{ background: toneOf[c.track] }} />
        <span className="flex flex-col px-3 pb-3 pt-2">
          <span className={cn("block text-balance text-[0.9375rem] font-semibold leading-snug", c.link && "break-keep pr-11")}>{t(bare ? trackLabel(c.track) : c.name)}</span>
          <span className="mt-1 block font-num text-[0.6875rem] text-sub">
            {t(termLabel(c.term))}
            {c.inProgress && ` · ${t(csUi.taking)}`}
          </span>
          {!bare && c.learned && <span className={cn("mt-2 block text-[0.8125rem] leading-[1.55]", deck && "line-clamp-4")}>{t(c.learned)}</span>}
          {c.work && (
            <span className="mt-2 flex items-start gap-1.5 text-[0.75rem] leading-snug text-sub">
              <Paperclip aria-hidden className="mt-0.5 size-3.5 shrink-0" />
              {t(c.work)}
            </span>
          )}
          <LangChips langs={c.langs} max={deck ? 3 : undefined} className="mt-2" />
        </span>
      </button>
      {c.link && (
        // 카드 오른쪽 위로 튀어나온 책갈피. 포커스 링은 버튼에, 모양(clip-path)은 안쪽 span에 둔다.
        <button
          type="button"
          aria-label={t(c.link.label)}
          onClick={() => open(c.link!.chapter, c.link!.id)}
          className={cn("absolute -top-2 right-2 h-11 w-11", focus)}
        >
          <span className="obj-light flex size-full items-center justify-center bg-blue-deep dark:brightness-90 pb-2 font-mono text-[0.625rem] font-bold text-paper shadow-obj [clip-path:polygon(0_0,100%_0,100%_100%,50%_80%,0_100%)]">
            {csUi.bookmark}
          </span>
        </button>
      )}
    </div>
  )
}

/* ───────── 카드 페이지 (데스크톱): 바인더 안에서만 세로로 스크롤 ───────── */

export function CardsPage({ shown, sig, height, className }: { shown: Course[]; sig: string; height: number; className?: string }) {
  const { t } = useLang()
  return (
    <div className={className}>
      <p role="status" className="sr-only">{t(csUi.resultCount(shown.length))}</p>
      {/* 필터가 바뀌면 key로 새로 그려 위에서부터 짧게 페이드한다 */}
      <div
        key={sig}
        className={cn(
          "animate-in fade-in overflow-y-auto overscroll-auto px-2 duration-(--dur-base) motion-reduce:animate-none",
          "[scrollbar-color:color-mix(in_srgb,var(--blue-deep)_70%,transparent)_transparent]", // 손잡이는 종이와 3:1 이상, 굵기는 기본
        )}
        style={{ height: rem(height) }}
      >
        {shown.length ? (
          <ul className="grid grid-cols-3 items-stretch gap-x-3.5 gap-y-4 pb-6 pt-3">
            {shown.map((c, i) => (
              <li key={c.id} className="flex">
                <CourseCard course={c} tilt={[-0.6, 0.5, -0.3, 0.7][i % 4]} className="w-full" />
              </li>
            ))}
          </ul>
        ) : (
          <Empty className="pt-24 text-center" />
        )}
      </div>
    </div>
  )
}

export function Empty({ className }: { className?: string }) {
  const { t } = useLang()
  return <p className={cn("font-hand text-[1.875rem] leading-tight text-blue-deep", className)}>{t(csUi.empty)}</p>
}

/* ───────── 강연 티켓 묶음 ───────── */

const notch = {
  maskImage: "radial-gradient(circle 0.4375rem at 4rem 0, transparent 97%, #000), radial-gradient(circle 0.4375rem at 4rem 100%, transparent 97%, #000)",
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
} as const

export function TicketBundle({ className }: { className?: string }) {
  const { t } = useLang()
  const top = talks[0]
  return (
    <button
      type="button"
      data-detail="cs/talks"
      aria-label={t(csUi.tickets.open(talks.length))}
      onClick={() => open("cs", "talks")}
      className={cn(obj, "relative block w-full text-left text-ink", lift, focus, className)}
    >
      <span aria-hidden className="absolute inset-0 translate-y-2.5 rotate-[3deg] bg-blue shadow-obj" style={notch} />
      <span aria-hidden className="absolute inset-0 translate-y-1 -rotate-[2deg] bg-green shadow-obj" style={notch} />
      <span className="relative flex bg-paper shadow-obj" style={notch}>
        <span className="flex w-16 shrink-0 items-center justify-center border-r-2 border-dashed border-sub/50">
          <Ticket aria-hidden className="size-6 -rotate-12 stroke-blue-deep" strokeWidth={1.8} />
        </span>
        <span className="flex-1 py-3 pl-3 pr-8">
          {/* 날짜는 제목 뒤에 붙이면 'talk · / 2026.05'처럼 끊겨서 아래 줄로 */}
          <span className="block text-balance text-[0.9375rem] font-semibold leading-snug">{t(top.short ?? top.title)}</span>
          <span className="mt-1 block font-num text-[0.6875rem] text-sub">{top.date} · {t(csUi.tickets.count(talks.length))}</span>
        </span>
      </span>
      {/* 묶은 고무줄 */}
      <span aria-hidden className="absolute -inset-y-1.5 left-[91%] w-2 rounded-full bg-coffee/85" />
    </button>
  )
}
