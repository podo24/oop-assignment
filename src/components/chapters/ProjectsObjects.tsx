import { useState } from "react"
import { Paperclip, Scissors } from "lucide-react"
import chartSrc from "@/assets/photos/proj-cancer-counts.webp"
import { HandNote } from "@/components/book/HandNote"
import { Stamp } from "@/components/book/Stamp"
import { projectsUi, type Project } from "@/content/projects"
import type { L } from "@/content/types"
import { useLang } from "@/lib/i18n"
import { open } from "@/lib/useHashRoute"
import { cn, serifOr } from "@/lib/utils"

const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
const lift = "transition-transform duration-(--dur-base) ease-(--ease-out) hover:-translate-y-1 focus-visible:-translate-y-1"
const wobble = "rounded-[0.7rem_0.5rem_0.8rem_0.55rem]"

// 시그니처 오브제는 눌러서 시트를 연다. 닫히면 포커스는 data-detail로 돌아온다.
function OpenButton({ p, className, children }: { p: Project; className?: string; children: React.ReactNode }) {
  const { t } = useLang()
  return (
    <button type="button" data-detail={`projects/${p.id}`} aria-label={`${t(p.title)} · ${t(projectsUi.openAria)}`} onClick={() => open("projects", p.id)} className={cn("block text-left", lift, focus, className)}>
      {children}
    </button>
  )
}

/* ───────── 01 Podo-Server: 흐름도 + ATM 영수증 ───────── */

// 손으로 그은 듯한 아래 화살표
function Arrow() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="mx-auto block h-[1.375rem] w-6 fill-none stroke-sub" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12.5 1.5c-1.6 5 1.4 9-.5 18.5" />
      <path d="M7 15l5 6 5.5-6.5" />
    </svg>
  )
}

// 단계 칩 공통 동작. 선택은 탭(클릭)으로 켜고 끈다. 마우스는 올리기만 해도 선택, 키보드는 포커스가 올 때 선택한다.
// 터치는 탭 직전에 포커스·hover가 먼저 오므로 거기서 선택하면 바로 해제되어 버린다 → 마우스 포인터·focus-visible만 따른다.
function chipHandlers(i: number, active: number | null, setActive: (i: number | null) => void) {
  return {
    "aria-pressed": active === i,
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setActive(i),
    onFocus: (e: React.FocusEvent) => e.currentTarget.matches(":focus-visible") && setActive(i),
    onClick: () => setActive(active === i ? null : i),
  }
}

// 선택·hover 모두 같은 모양: 테두리 색(2px 그대로)과 옅은 배경만 바뀐다. 크기는 변하지 않는다 (레이아웃 이동 0).
const chipLook = (on: boolean) =>
  cn("border-2 text-ink transition-colors duration-(--dur-fast)", on ? "border-blue bg-blue/60 dark:bg-blue/40" : "border-ink/25 bg-paper hover:border-blue hover:bg-blue/60 dark:hover:bg-blue/40", focus)

// 칩 목록 아래의 설명 자리. 높이를 미리 잡아 두어 선택해도 목록은 움직이지 않는다.
function StepNote({ steps, active, hint = projectsUi.flow.hint, className }: { steps: { note: L }[]; active: number | null; hint?: L; className?: string }) {
  const { t } = useLang()
  return (
    <p aria-live="polite" className={cn("min-h-14 font-hand text-[1.5rem] leading-[1.15] text-blue-deep", className)}>
      {active === null ? <span className="opacity-80">{t(hint)}</span> : <><span>{active + 1}.</span> {t(steps[active].note)}</>}
    </p>
  )
}

// "(≈320)" 같은 괄호 숫자는 Pretendard 숫자로 (D51)
function withNums(text: string) {
  return text.split(/(\([^)]*\))/).map((part, i) => (part.startsWith("(") ? <span key={i} className="font-num">{part}</span> : part))
}

function Flow({ spread, active, setActive }: { spread: boolean; active: number | null; setActive: (i: number | null) => void }) {
  const { t } = useLang()
  const f = projectsUi.flow
  return (
    <ol aria-label={t(f.label)} className={cn(spread ? "flex flex-col" : "grid grid-cols-2 gap-2")}>
      {f.steps.map((s, i) => {
        const on = active === i
        return (
          <li key={i}>
            {spread && i > 0 && <Arrow />}
            <button
              type="button"
              {...chipHandlers(i, active, setActive)}
              className={cn(
                "flex w-full items-center gap-2",
                spread ? "min-h-11" : "min-h-10",
                "px-3 py-1.5 text-left text-[0.8125rem] font-medium leading-tight",
                wobble,
                i % 2 && "rotate-[0.5deg]",
                !(i % 2) && "-rotate-[0.4deg]",
                chipLook(on),
              )}
            >
              <span aria-hidden className="font-num text-[0.6875rem] opacity-70">{i + 1}</span>
              <span>
                {t(s.name)}
                {"sub" in s && s.sub && <span className={cn("font-num text-[0.6875rem] font-normal opacity-80", spread ? "ml-1.5" : "mt-0.5 block")}>{t(s.sub).split(" · ").map((part, k) => <span key={part} className="whitespace-nowrap">{k ? ` · ${part}` : part}</span>)}</span>}
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}

function Receipt({ p }: { p: Project }) {
  const { t } = useLang()
  const r = projectsUi.receipt
  const row = "flex items-baseline gap-1.5 before:order-1 before:min-w-3 before:flex-1 before:border-b before:border-dotted before:border-sub/60 before:content-['']"
  // 영수증과 도장이 함께 들리도록 들어올림은 바깥 래퍼가 맡는다. 레이어로 올려 두면 글자가 반 픽셀씩 끊기지 않고 부드럽게 움직인다.
  return (
    <div className="obj-light relative w-[10.5rem] -rotate-[2deg] sm:w-[12rem] transition-transform duration-(--dur-base) ease-(--ease-out) hover:-translate-y-1 has-[:focus-visible]:-translate-y-1">
      <OpenButton p={p} className="drop-obj w-full hover:translate-y-0 focus-visible:translate-y-0">
        <span className="receipt-edge block bg-[color-mix(in_srgb,var(--paper)_55%,white)] px-4 pb-6 pt-4 font-mono text-[0.75rem] leading-[1.7] text-ink">
          <span className="block text-center text-[0.8125rem] font-bold tracking-[0.2em]">{r.bank}</span>
          <span className="my-1.5 block border-t border-dashed border-sub/70" />
          <span className="block">{t(r.title)}</span>
          {r.lines.map((l, i) => (
            <span key={i} className={row}>
              <span>{t(l)}</span>
              <span className="order-2 font-bold">{r.ok}</span>
            </span>
          ))}
          <span className={row}>
            <span>{t(r.last)}</span>
            <span className="order-2 font-bold">{r.commit}</span>
          </span>
          <span className="my-1.5 block border-t border-dashed border-sub/70" />
          <span aria-hidden className="block h-6 bg-[repeating-linear-gradient(90deg,var(--ink)_0_2px,transparent_2px_4px,var(--ink)_4px_5px,transparent_5px_8px)] opacity-80" />
        </span>
      </OpenButton>
      <Stamp tone="green" rotate={-12} className="pointer-events-none absolute -bottom-11 -right-2 size-16 text-[0.625rem] lg:size-[5rem] bg-[color-mix(in_srgb,var(--paper)_70%,transparent)]">
        <span className="whitespace-pre-line">{t(r.stamp)}</span>
      </Stamp>
    </div>
  )
}

function PodoServer({ p, spread }: { p: Project; spread: boolean }) {
  const [active, setActive] = useState<number | null>(null)
  const f = projectsUi.flow
  return (
    <div className={cn(spread && "flex items-start gap-6")}>
      <div className={spread ? "w-[15.5rem] shrink-0" : "w-full"}>
        <Flow spread={spread} active={active} setActive={setActive} />
        {!spread && <StepNote steps={f.steps} active={active} className="-mb-5 mt-3" />}
      </div>
      {/* 영수증은 펼침면에서만. 모바일은 시트의 터미널 출력이 대신한다 (D75) */}
      {spread && (
        <div className="ml-auto flex w-[12rem] flex-col items-center gap-9 pt-1">
          <Receipt p={p} />
          <StepNote steps={f.steps} active={active} className="min-h-[6rem] w-full" />
        </div>
      )}
    </div>
  )
}

/* ───────── 02 토픽 모델링: 막대그래프 출력물 + 형광펜 ───────── */

// 담도·담낭암 막대(원본 1200×600에서 x 799–818, y 141–345)를 감싸는 박스. 이미지 기준 %
const GAP = { left: 66.3, top: 22.7, width: 2.1, height: 35.3 }

function TopicModeling({ p, spread }: { p: Project; spread: boolean }) {
  const { t } = useLang()
  const [active, setActive] = useState<number | null>(null)
  const c = projectsUi.chart
  return (
    <div>
      <div className={cn("relative", spread ? "mt-16" : "mt-12")}>
        <div className="obj-light">
        <OpenButton p={p} className="drop-obj relative w-full -rotate-[1deg]">
          <span className="block bg-paper p-2.5 pt-4">
            <span className="relative block">
              <img src={chartSrc} width={1200} height={600} loading="lazy" alt={t(c.alt)} className="block w-full" />
              <span
                aria-hidden
                className="absolute rounded-[2px] border-2 border-blue-deep bg-blue/55 mix-blend-multiply"
                style={{ left: `${GAP.left}%`, top: `${GAP.top}%`, width: `${GAP.width}%`, height: `${GAP.height}%` }}
              />
            </span>
          </span>
          <Paperclip aria-hidden className="absolute -top-3.5 left-8 size-9 rotate-[8deg] stroke-sub" strokeWidth={1.75} />
        </OpenButton>
        </div>
        {/* 손글씨 메모: 출력물 위쪽 여백에서 막대 윗면을 가리킨다 */}
        <svg aria-hidden viewBox="0 0 40 52" className="pointer-events-none absolute -top-9 h-[2.75rem] w-9 fill-none stroke-blue-deep" style={{ left: `calc(${GAP.left}% + 0.5rem)` }} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M36 4C22 6 12 18 12 44" />
          <path d="M5 35l7 11 8-10" />
        </svg>
        <span className="pointer-events-none absolute -top-[3.75rem] right-[2%] -rotate-2 whitespace-nowrap font-hand text-[1.625rem] leading-none text-blue-deep">{t(c.gap)}</span>
      </div>

      <div className="mt-5">
        <p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-sub">{t(c.pipelineLabel)}</p>
        <ol className={cn("mt-2", spread ? "flex flex-wrap items-center gap-x-1 gap-y-2" : "grid grid-cols-2 gap-1.5")}>
          {c.pipeline.map((s, i) => (
            <li key={i} className="flex min-w-0 items-center gap-1">
              {spread && i > 0 && <span aria-hidden className="font-mono text-[0.75rem] text-sub">→</span>}
              <button
                type="button"
                {...chipHandlers(i, active, setActive)}
                className={cn(spread ? "min-h-7" : "min-h-10 w-full min-w-0", "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-left font-mono text-[0.8125rem] leading-tight", chipLook(active === i))}
              >
                {!spread && <span aria-hidden className="font-num text-[0.6875rem] text-sub">{i + 1}</span>}
                <span>{withNums(t(s.name))}</span>
              </button>
            </li>
          ))}
        </ol>
        <StepNote steps={c.pipeline} active={active} className={cn("mt-3", !spread && "-mb-5")} />
      </div>
    </div>
  )
}

/* ───────── 03 CNN: 필름 스트립 + 꺾은선 ───────── */

function Chart() {
  const { t } = useLang()
  const f = projectsUi.film
  const [lo, hi, top, bottom] = [68, 83, 22, 128]
  const y = (v: number) => bottom - ((v - lo) / (hi - lo)) * (bottom - top)
  const xs = [66, 182, 298]
  const pts = f.points.map((q, i) => [xs[i], y(q.y)] as const)
  return (
    <svg role="img" aria-label={`${t(f.axis)}: ${f.points.map((q) => `${t(q.label)} ${q.y}`).join(" → ")}`} viewBox="0 0 340 158" className="block w-full">
      {[70, 75, 80].map((v) => (
        <g key={v}>
          <line x1={40} x2={330} y1={y(v)} y2={y(v)} className="stroke-sub/35" strokeDasharray="3 4" />
          <text x={34} y={y(v) + 3.5} textAnchor="end" className="fill-sub font-num text-[10px]">{v}</text>
        </g>
      ))}
      <polyline points={pts.map((q) => q.join(",")).join(" ")} fill="none" className="stroke-blue-deep" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      {pts.map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={4.5} className="fill-paper stroke-blue-deep" strokeWidth={2.5} />
          <text x={cx} y={cy - 10} textAnchor="middle" className="fill-ink font-num text-[11px] font-bold">{f.points[i].y.toFixed(2)}</text>
          <text x={cx} y={150} textAnchor="middle" className="fill-sub text-[10.5px]">{t(f.points[i].label)}</text>
        </g>
      ))}
    </svg>
  )
}

function Cnn({ p, spread }: { p: Project; spread: boolean }) {
  const { t } = useLang()
  const f = projectsUi.film
  // 펼침면: 가로 필름(위·아래 구멍 줄). 모바일: 세로 필름 — 칸 5개(3rem)를 위에서 아래로, 양옆에 구멍 14개(0.75rem). 칸 사이와 구멍 사이는 같은 0.5rem이라 줄 길이가 딱 맞는다.
  const holes = (
    <span aria-hidden className={cn("flex justify-between", spread ? "px-1.5" : "flex-col gap-2")}>
      {Array.from({ length: spread ? 24 : 14 }, (_, i) => <i key={i} className={cn("rounded-[2px] bg-paper", spread ? "h-2 w-3" : "h-3 w-2")} />)}
    </span>
  )
  const frames = f.frames.map((fr, i) =>
    spread ? (
      <span key={i} className="flex min-h-[7.5rem] flex-col justify-between gap-2 rounded-[2px] bg-paper p-1.5 text-ink">
        {/* 좁은 칸이라 'FC 512 · lr / 0.00625'처럼 끊기지 않게 '·' 마디마다 한 줄 */}
        <span className="block font-num text-[0.6875rem] leading-tight">{t(fr.label).split(" · ").map((part) => <span key={part} className="block">{part}</span>)}</span>
        {fr.value ? <span className={cn("block text-[1.625rem] leading-none", serifOr(fr.value))}>{fr.value}</span> : <span aria-hidden className="block h-1" />}
      </span>
    ) : (
      <span key={i} className="flex h-12 items-center justify-between gap-3 rounded-[2px] bg-paper px-3 text-ink">
        <span className="block text-[0.875rem] font-medium leading-tight">{t(fr.label)}</span>
        {fr.value && <span className={cn("block shrink-0 text-[1.375rem] leading-none", serifOr(fr.value))}>{fr.value}</span>}
      </span>
    ),
  )
  return (
    <div>
      <div className="obj-light">
        <OpenButton p={p} className="drop-obj w-full -rotate-[1.5deg]">
          {spread ? (
            <span className="block bg-ink-fixed px-1.5 py-2" aria-label={t(f.label)}>
              {holes}
              <span className="my-2 grid grid-cols-5 gap-1.5">{frames}</span>
              {holes}
            </span>
          ) : (
            <span className="mx-auto flex w-[82%] gap-1.5 bg-ink-fixed px-1.5 py-2" aria-label={t(f.label)}>
              {holes}
              <span className="flex flex-1 flex-col gap-2">{frames}</span>
              {holes}
            </span>
          )}
        </OpenButton>
      </div>
      <div className="mt-4">
        <Chart />
        <p className="mt-1 text-center font-num text-[0.6875rem] text-sub">{t(f.axis)}</p>
      </div>
      <HandNote rotate={-2} className="mt-2 ml-auto text-[1.5rem] lg:text-[1.5rem]">{t(f.memo)}</HandNote>
    </div>
  )
}

/* ───────── 04 PolyFold: 인쇄한 정육면체 전개도 + 기능 칩 ───────── */

// 십자 전개도 (면 한 변 = 1). 4 1 2 6 가로, 1 위에 3, 아래에 5 — 실제 PolyFold 정육면체 1번 전개도와 같은 배치.
// 맞닿는 변 짝 7개마다 한쪽에만 풀칠 날개를 붙인다 (실제 인쇄 기능과 같은 규칙):
// 3왼↔4위, 3오↔2위, 5왼↔4아래, 5오↔2아래, 4왼↔6오, 3위↔6위, 5아래↔6아래
const FACES = [
  { n: 4, x: 0, y: 1, fill: "fill-sticky/70" },
  { n: 1, x: 1, y: 1, fill: "fill-blue/55" },
  { n: 2, x: 2, y: 1, fill: "fill-green/60" },
  { n: 6, x: 3, y: 1, fill: "fill-blue-deep/20" },
  { n: 3, x: 1, y: 0, fill: "fill-wood/60" },
  { n: 5, x: 1, y: 2, fill: "fill-green-deep/20" },
]
type Seg = [number, number, number, number]
const FOLDS: Seg[] = [[1, 1, 2, 1], [1, 2, 2, 2], [1, 1, 1, 2], [2, 1, 2, 2], [3, 1, 3, 2]]
const CUTS: Seg[] = [[1, 0, 1, 1], [2, 0, 2, 1], [1, 2, 1, 3], [2, 2, 2, 3], [1, 3, 2, 3], [0, 1, 0, 2], [3, 1, 4, 1]]
// 날개를 붙일 변과 바깥쪽 방향
const TABS: { e: Seg; out: [number, number] }[] = [
  { e: [0, 1, 1, 1], out: [0, -1] },
  { e: [0, 2, 1, 2], out: [0, 1] },
  { e: [2, 1, 3, 1], out: [0, -1] },
  { e: [2, 2, 3, 2], out: [0, 1] },
  { e: [1, 0, 2, 0], out: [0, -1] },
  { e: [4, 1, 4, 2], out: [1, 0] },
  { e: [3, 2, 4, 2], out: [0, 1] },
]
const S = 40 // 면 한 변 (viewBox 단위)
const M = 14 // 날개가 들어갈 여백
const at = (v: number) => M + v * S

function NetDrawing() {
  const { t } = useLang()
  const cut = "stroke-ink"
  const fold = "stroke-ink/70"
  return (
    <svg role="img" aria-label={t(projectsUi.net.alt)} viewBox={`0 0 ${4 * S + 2 * M} ${3 * S + 2 * M}`} className="block w-full" strokeLinecap="round" strokeLinejoin="round">
      {TABS.map(({ e: [x1, y1, x2, y2], out: [ox, oy] }, i) => {
        const [dx, dy] = [Math.sign(x2 - x1), Math.sign(y2 - y1)]
        const d = 0.24 * S
        const k = 0.22 * S
        const pts = [
          [at(x1), at(y1)],
          [at(x1) + ox * d + dx * k, at(y1) + oy * d + dy * k],
          [at(x2) + ox * d - dx * k, at(y2) + oy * d - dy * k],
          [at(x2), at(y2)],
        ]
        return (
          <g key={i}>
            <polygon points={pts.map((q) => q.join(",")).join(" ")} className="fill-sub/15" />
            <polyline points={pts.map((q) => q.join(",")).join(" ")} fill="none" className={cut} strokeWidth={1.4} />
            <line x1={at(x1)} y1={at(y1)} x2={at(x2)} y2={at(y2)} className={fold} strokeWidth={1.1} strokeDasharray="3 3" />
          </g>
        )
      })}
      {FACES.map((f) => (
        <g key={f.n}>
          <rect x={at(f.x)} y={at(f.y)} width={S} height={S} className={f.fill} />
          <text x={at(f.x) + S / 2} y={at(f.y) + S / 2 + 5} textAnchor="middle" className="fill-ink/75 font-num text-[14px] font-semibold">{f.n}</text>
        </g>
      ))}
      {FOLDS.map(([x1, y1, x2, y2], i) => <line key={i} x1={at(x1)} y1={at(y1)} x2={at(x2)} y2={at(y2)} className={fold} strokeWidth={1.1} strokeDasharray="3 3" />)}
      {CUTS.map(([x1, y1, x2, y2], i) => <line key={i} x1={at(x1)} y1={at(y1)} x2={at(x2)} y2={at(y2)} className={cut} strokeWidth={1.4} />)}
    </svg>
  )
}

// 인쇄물 한 장: 전개도, 범례, 오른쪽 아래 PolyFold 표시 (실제 인쇄물처럼)
function NetSheet({ p }: { p: Project }) {
  const { t } = useLang()
  const n = projectsUi.net
  const sample = "inline-block h-0 w-4 border-t-[1.5px] border-ink"
  return (
    <div className="obj-light">
      <OpenButton p={p} className="drop-obj relative w-full -rotate-[1.5deg]">
        <span className="block bg-[color-mix(in_srgb,var(--paper)_55%,white)] px-4 pb-3 pt-4">
          <NetDrawing />
          <span className="mt-2 flex items-end justify-between gap-3 font-mono text-[0.625rem] text-sub">
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1.5"><i aria-hidden className={sample} />{t(n.legend[0])}</span>
              <span className="inline-flex items-center gap-1.5"><i aria-hidden className={cn(sample, "border-dashed border-ink/70")} />{t(n.legend[1])}</span>
              <span className="inline-flex items-center gap-1.5">
                <svg aria-hidden viewBox="0 0 16 8" className="h-2 w-4 overflow-visible" strokeLinejoin="round">
                  <polygon points="0,8 3.5,1 12.5,1 16,8" className="fill-sub/15 stroke-ink" strokeWidth={1.4} />
                  <line x1={0} y1={8} x2={16} y2={8} className="stroke-ink/70" strokeWidth={1.1} strokeDasharray="2.5 2" />
                </svg>
                {t(n.legend[2])}
              </span>
            </span>
            <span className="shrink-0 font-semibold tracking-[0.08em] text-ink/70">PolyFold</span>
          </span>
        </span>
        <Scissors aria-hidden className="absolute -left-3 top-[22%] size-7 -rotate-[100deg] stroke-sub" strokeWidth={1.75} />
      </OpenButton>
    </div>
  )
}

function PolyFold({ p, spread }: { p: Project; spread: boolean }) {
  const { t } = useLang()
  const [active, setActive] = useState<number | null>(null)
  const n = projectsUi.net
  const memo = (
    <HandNote rotate={-3} className={cn("text-balance text-[1.5rem] lg:text-[1.5rem]", spread ? "w-[8.5rem]" : "ml-auto mt-3")}>{t(n.memo)}</HandNote>
  )
  return (
    <div>
      <div className={cn(spread ? "flex items-start gap-4" : "")}>
        <div className={spread ? "w-[22.5rem] shrink-0" : "mx-auto w-[92%] max-w-[24rem]"}>
          <NetSheet p={p} />
        </div>
        {spread ? <div className="pt-32">{memo}</div> : memo}
      </div>

      <div className={spread ? "mt-10" : "mt-4"}>
        <p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-sub">{t(n.featuresLabel)}</p>
        <ol className={cn("mt-2", spread ? "flex flex-wrap gap-1.5" : "grid grid-cols-2 gap-1.5")}>
          {n.features.map((f, i) => (
            <li key={i} className="min-w-0">
              <button
                type="button"
                {...chipHandlers(i, active, setActive)}
                className={cn(spread ? "min-h-8" : "min-h-10 w-full", "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-left text-[0.8125rem] font-medium leading-tight", chipLook(active === i))}
              >
                <span aria-hidden className="font-num text-[0.6875rem] opacity-70">{i + 1}</span>
                <span>{t(f.name)}</span>
              </button>
            </li>
          ))}
        </ol>
        <StepNote steps={n.features} active={active} hint={n.hint} className={cn("mt-3", !spread && "-mb-5")} />
      </div>
    </div>
  )
}

/* ───────── 오른쪽 페이지 ───────── */

export function ObjectPage({ p, spread, n, page }: { p: Project; spread: boolean; n: number; page: number }) {
  const body =
    p.id === "podo-server" ? <PodoServer p={p} spread={spread} />
    : p.id === "topic-modeling" ? <TopicModeling p={p} spread={spread} />
    : p.id === "polyfold" ? <PolyFold p={p} spread={spread} />
    : <Cnn p={p} spread={spread} />
  if (!spread) return body
  return (
    <div className="relative h-full px-11 pb-12 pt-[4.5rem]">
      <div className="absolute left-11 right-8 top-8 flex items-center justify-between font-num text-[0.6875rem] uppercase tracking-[0.14em] text-sub">
        <span>{p.feature} / {String(n).padStart(2, "0")}</span>
      </div>
      {body}
      <p aria-hidden className="absolute bottom-6 right-24 font-num text-[0.6875rem] tracking-[0.14em] text-sub">p.{page}</p>
    </div>
  )
}
