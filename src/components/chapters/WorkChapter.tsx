import { useEffect, useRef, useState, type RefObject } from "react"
import { ChapterScene, type Rect, type SceneEntry, type SceneInfo } from "@/components/book/ChapterScene"
import { MentoringObject } from "@/components/chapters/Mentoring"
import { BadgeObject, CouncilObject, TerminalObject, TutorObject } from "@/components/chapters/WorkObjects"
import { chapters, numberOf } from "@/content/chapters"
import type { L, Lang } from "@/content/types"
import { formatPeriod, work, workUi, type WorkItem } from "@/content/work"
import { useLang } from "@/lib/i18n"
import { scrollToChapter } from "@/lib/scroll"
import { useSceneDraw } from "@/lib/sceneDraw"
import { open } from "@/lib/useHashRoute"
import { cn } from "@/lib/utils"

const chapter = chapters.find((c) => c.id === "work")!
const index = numberOf(chapter)
const byId = Object.fromEntries(work.map((w) => [w.id, w])) as Record<WorkItem["id"], WorkItem>

type View = "scrapbook" | "list"
const KEY = "work-view"
const readView = (): View => {
  try {
    return localStorage.getItem(KEY) === "list" ? "list" : "scrapbook"
  } catch {
    return "scrapbook"
  }
}

// 보기를 바꾸면 장면이 통째로 바뀌어 토글도 새로 그려진다. 방금 누른 버튼에 포커스를 돌려준다 (focusOn)
function ViewToggle({ view, onChange, focusOn }: { view: View; onChange: (v: View) => void; focusOn: RefObject<View | null> }) {
  const { t } = useLang()
  return (
    <div role="group" aria-label={t(workUi.viewLabel)} className="inline-flex overflow-hidden rounded-full border border-ink/40 bg-paper-2">
      {(["scrapbook", "list"] as const).map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={view === v}
          ref={(el) => {
            if (el && focusOn.current === v && document.activeElement !== el) el.focus({ preventScroll: true })
          }}
          onClick={() => onChange(v)}
          className={cn(
            "h-11 px-4 text-sm font-medium transition-colors duration-(--dur-fast) focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring",
            view === v ? "bg-ink text-paper" : "text-ink",
          )}
        >
          {t(workUi[v])}
        </button>
      ))}
    </div>
  )
}

// 밤에만 보이는 별자리 "포도자리". 별은 각 오브제의 하단 중앙 앵커(오브제 박스 아래 18px)에 붙는다.
// 좌표는 ChapterScene이 잰 오브제 상자에서 계산하므로 캔버스·언어가 바뀌어도 오브제와 어긋나지 않는다.
const ANCHOR_GAP = 18
// 배경에 흩뿌린 아주 작은 별
const DUST = [[60, 352], [290, 382], [520, 368], [612, 352], [560, 480], [560, 640], [815, 440], [960, 420], [1000, 400], [1150, 420], [1170, 520], [1000, 640]] as const

const months = (ym: string) => Number(ym.slice(0, 4)) * 12 + Number(ym.slice(5, 7))
const now = new Date()
const thisMonth = now.getFullYear() * 12 + now.getMonth() + 1
// 별 등급: 기간(진행 중이면 오늘까지)에 비례해 반지름 2.5~6px
const span = (w: WorkItem) => (w.period.end ? months(w.period.end) : thisMonth) - months(w.period.start) + 1
const spans = work.map(span)
const [minSpan, maxSpan] = [Math.min(...spans), Math.max(...spans)]
const radius = (w: WorkItem) => 2.5 + (3.5 * (span(w) - minSpan)) / Math.max(1, maxSpan - minSpan)

type Pt = readonly [number, number]
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])

function Constellation({ rects }: { rects: Record<string, Rect> }) {
  const { t } = useLang()
  // 연결선은 두 갈래다 (줄이 바뀌는 구간은 잇지 않는다). 전체 길이를 기준으로 스크롤에 맞춰 차례로 그려진다.
  const groups = workUi.constellation.routes.map((ids) =>
    ids.flatMap((id) => {
      const r = rects[id]
      return r ? [{ item: byId[id], at: [r.x + r.w / 2, r.y + r.h + ANCHOR_GAP] as Pt }] : []
    }),
  )
  const lens = groups.map((g) => g.slice(1).reduce((n, r, i) => n + dist(g[i].at, r.at), 0))
  const total = Math.max(1, lens.reduce((n, l) => n + l, 0))
  const begin = lens.map((_, i) => lens.slice(0, i).reduce((n, l) => n + l, 0) / total)

  // 스크롤 진행도(0~1)에 맞춰 선을 그 길이만큼만 잇고, 선이 닿은 별을 켠다.
  // 성능: 예전엔 CSS 변수 + SVG 마스크로 드러냈는데, 마스크는 값이 바뀔 때마다 통째로 다시 그려 스크롤이 끊겼다.
  // 지금은 진행도를 구독해 polyline의 points와 별 묶음의 opacity만 직접 바꾼다 (React 다시 그리기 없음)
  const lines = useRef<(SVGPolylineElement | null)[]>([])
  const stars = useRef(new Map<string, SVGGElement>())
  useSceneDraw((d) => {
    groups.forEach((g, gi) => {
      const line = lines.current[gi]
      if (!line || g.length < 2) return
      let left = Math.min(1, Math.max(0, (d - begin[gi]) / (lens[gi] / total))) * lens[gi]
      const pts: Pt[] = [g[0].at]
      for (let k = 1; k < g.length && left > 0; k++) {
        const a = g[k - 1].at
        const b = g[k].at
        const seg = dist(a, b)
        const f = Math.min(1, left / seg)
        pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f])
        left -= seg
      }
      line.setAttribute("points", pts.map((q) => q.join(",")).join(" "))
      g.forEach(({ item }, i) => {
        const reach = begin[gi] + g.slice(1, i + 1).reduce((n, p, k) => n + dist(g[k].at, p.at), 0) / total // 선이 닿으면 별이 켜진다
        const el = stars.current.get(item.id)
        if (el) el.style.opacity = String(Math.min(1, Math.max(0, (d - reach) * 24 + 1)))
      })
    })
  })

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden dark:block">
      <svg viewBox="0 0 1200 720" className="size-full" fill="none">
        {DUST.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={1} className="fill-star" opacity={0.35} />
        ))}
        {groups.map((g, gi) =>
          g.length < 2 ? null : (
            <polyline
              key={gi}
              ref={(el) => { lines.current[gi] = el }}
              points={g.map((r) => r.at.join(",")).join(" ")}
              stroke="var(--blue)"
              strokeOpacity={0.7}
              strokeWidth={1.6}
              strokeDasharray="1 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ),
        )}
        {groups.map((g) =>
          g.map(({ item, at: [x, y] }) => {
            const live = item.period.end === null
            const r = radius(item)
            return (
              <g key={item.id} ref={(el) => { if (el) stars.current.set(item.id, el); else stars.current.delete(item.id) }}>
                {live && <circle cx={x} cy={y} r={r * 3.2} fill="var(--blue)" opacity={0.15} />}
                <circle cx={x} cy={y} r={r} className={cn("fill-star", live && "motion-safe:animate-[twinkle_2.4s_ease-in-out_2_alternate-reverse]")} />
                <text x={x + r + 7} y={y + 4} className="fill-sub font-mono" fontSize={12.5} stroke="var(--paper)" strokeWidth={3.5} strokeLinejoin="round" paintOrder="stroke">
                  {t(workUi.constellation.labels[item.id])}
                </text>
              </g>
            )
          }),
        )}
      </svg>
    </div>
  )
}

const fill = "w-full max-w-none"

// 캔버스(1200×720) 위 위치. 시간 순으로 왼쪽→오른쪽, 위→아래: 윗줄(강사·학생회·조교), 아랫줄(멘토링·서버팀).
// 등장 순서 = 배열 순서 = 덱 순서. 메모는 오브제 옆에 붙는다 (덱에서는 카드 아래).
// 덱 카드 정보 영역: 조직 · 역할 · 기간 · 한 줄 요약
const infoOf = (id: WorkItem["id"], t: (v: L) => string, lang: Lang): SceneInfo => {
  const w = byId[id]
  return { title: t(w.org), meta: `${t(w.role)} · ${formatPeriod(w.period, lang)}`, summary: t(w.cardSummary ?? w.summary), chapter: "work", id }
}

const entries = (t: (v: L) => string, lang: Lang): SceneEntry[] => [
  { id: "tutor", node: <TutorObject item={byId.tutor} wide className={fill} />, box: { x: 24, y: 14, w: 640 }, deckNode: <TutorObject item={byId.tutor} className={fill} />, deckW: 400, info: infoOf("tutor", t, lang) },
  {
    id: "council",
    node: <CouncilObject item={byId.council} className={fill} />,
    box: { x: 706, y: 106, w: 210 },
    deckW: 280,
    info: infoOf("council", t, lang),
    memo: { text: t(workUi.councilMemo), box: { x: 690, y: 6, w: 262 }, rotate: 2 },
  },
  {
    id: "it-assistant",
    node: <BadgeObject item={byId["it-assistant"]} className={fill} />,
    box: { x: 960, y: 6, w: 220 },
    deckW: 220,
    info: infoOf("it-assistant", t, lang),
  },
  {
    id: "mentoring",
    node: <MentoringObject item={byId.mentoring} cols={6} className={fill} />,
    deckNode: <MentoringObject item={byId.mentoring} className={fill} />,
    // 도장이 잘 보이게 넓게 (서버팀 카드 x=776 앞까지), 그만큼 높아진 카드가 캔버스 아래로 넘치지 않게 위로 올린다
    box: { x: 24, y: 368, w: 680 },
    deckW: 420,
    info: infoOf("mentoring", t, lang),
  },
  {
    id: "server-team",
    node: <TerminalObject item={byId["server-team"]} className={fill} />,
    box: { x: 776, y: 462, w: 280 },
    deckW: 400,
    info: infoOf("server-team", t, lang),
    memo: { text: t(workUi.terminalMemo), box: { x: 786, y: 410, w: 270 }, rotate: -2 },
  },
]

function List() {
  const { lang, t } = useLang()
  return (
    <ol className="relative ml-2 max-w-[47.5rem] space-y-5 border-l border-sub/40 pl-6 sm:pl-8">
      {work.map((item) => (
        <li key={item.id} className="relative">
          <span aria-hidden className="absolute -left-[1.9375rem] top-7 size-3 rounded-full border-2 border-blue-deep bg-paper sm:-left-[2.4375rem]" />
          <button
            type="button"
            data-detail={`work/${item.id}`}
            onClick={() => open("work", item.id)}
            className="block w-full rounded-xl border border-sub/30 bg-paper-2 p-5 text-left transition-colors duration-(--dur-fast) hover:border-blue-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span className="block font-mono text-xs text-blue-deep">{formatPeriod(item.period, lang)}</span>
            <span className="mt-1 block text-[1.125rem] font-semibold leading-snug">{t(item.org)}</span>
            <span className="block text-sm text-sub">{t(item.role)}</span>
            <span className="mt-2 block">{t(item.summary)}</span>
          </button>
        </li>
      ))}
    </ol>
  )
}

export function WorkChapter() {
  const { t, lang } = useLang()
  const [view, setView] = useState<View>(readView)
  const refocus = useRef<View | null>(null)
  // 새 토글이 붙은 뒤(ref 콜백 다음) 지워서, 나중에 다른 이유로 다시 그려질 때 포커스를 빼앗지 않게 한다
  useEffect(() => {
    refocus.current = null
  }, [view])
  const change = (v: View) => {
    if (v !== view) refocus.current = v
    setView(v)
    // 보기가 바뀌면 높이가 달라져 스크롤 위치가 어긋난다: 목록은 챕터 머리로, 스크랩북은 휴식 지점(오브제가 다 나온 상태)으로
    requestAnimationFrame(() => scrollToChapter(chapter.id, true))
    try {
      localStorage.setItem(KEY, v)
    } catch {
      /* storage unavailable */
    }
  }

  return (
    <ChapterScene
      chapter={chapter}
      index={index}
      overline={workUi.overline}
      note={t(workUi.note)}
      aside={<ViewToggle view={view} onChange={change} focusOn={refocus} />}
      texture="grid"
      entries={entries(t, lang)}
      decor={(rects) => <Constellation rects={rects} />}
      list={view === "list" ? <List /> : undefined}
    />
  )
}
