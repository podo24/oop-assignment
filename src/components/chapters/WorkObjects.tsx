import { useEffect, useState, type ReactNode } from "react"
import { Polaroid } from "@/components/book/Polaroid"
import { Stamp } from "@/components/book/Stamp"
import { Tape } from "@/components/book/Tape"
import { workUi, type WorkItem } from "@/content/work"
import { useLang } from "@/lib/i18n"
import { reducedMotion, useInView } from "@/lib/useInView"
import { open } from "@/lib/useHashRoute"
import { cn, hasHangul } from "@/lib/utils"

type ObjProps = { item: WorkItem; className?: string }

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"

// 오브제 공통: 전체가 하나의 버튼. 시트가 닫히면 포커스가 data-detail로 돌아온다.
function ObjectButton({ item, className, children }: ObjProps & { children: ReactNode }) {
  const { t } = useLang()
  return (
    <button
      type="button"
      data-detail={`work/${item.id}`}
      aria-label={`${t(item.org)} · ${t(item.role)}`}
      onClick={() => open("work", item.id)}
      className={cn(
        "group block text-left dark:brightness-90 transition-transform duration-(--dur-base) ease-(--ease-out) hover:-translate-y-1 focus-visible:-translate-y-1",
        focusRing,
        className,
      )}
    >
      {children}
    </button>
  )
}

/* ───────── 담당 학년표: 화면에 들어오면 행 순서대로 칠해진다 ───────── */

// 손으로 칠한 듯 살짝 어긋난 원 3종
const blobs = [
  "M16 3.5c7-.5 12.5 4.8 12.3 12-.2 7.2-5.4 12.6-12.6 12.4C8.6 27.7 3.6 22.5 3.8 15.6 4 8.7 9.4 4 16 3.5z",
  "M15.5 3c7.4.3 13 5 12.7 12.5-.3 7-5 13-12.7 12.7C8 28 3 22.5 3.3 15.4 3.6 8.3 8.6 2.7 15.5 3z",
  "M16.5 4c6.8-.6 12 4.4 11.7 11.4-.3 7.4-5.8 13-13 12.5C8.4 27.5 3.8 22 4.2 15.7 4.5 9.5 9.8 4.5 16.5 4z",
]

export function GradeTable({ big = false }: { big?: boolean }) {
  const { t } = useLang()
  const g = workUi.grade
  const [ref, seen, instant] = useInView<HTMLDivElement>()
  const show = seen || reducedMotion()
  const step = reducedMotion() || instant ? 0 : 300 // 행마다 0.3초: 도장까지 1초 안에
  const last = g.rows.length - 1
  return (
    <div ref={ref} className={cn("obj-light relative w-full min-w-0 bg-paper dark:bg-[#E7DFCE] dark:[--sub:#525B70] text-ink shadow-obj", big ? "p-5 pb-10" : "p-4 pb-10")} style={{ rotate: big ? undefined : "1.5deg" }}>
      <p className={cn("text-sub", hasHangul(t(g.title)) ? "text-[0.8125rem] font-semibold" : "font-mono text-[0.6875rem] uppercase tracking-[0.14em]")}>{t(g.title)}</p>
      <table className="mt-2 w-full table-fixed border-collapse">
        <thead>
          <tr>
            <td className="w-[40%]" />
            {g.cols.map((c, i) => (
              <th key={i} scope="col" className="pb-1 text-center text-xs font-medium text-sub">{t(c)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {g.rows.map((row, r) => (
            <tr key={r} className="border-t border-blue-deep/30">
              <th scope="row" className="py-2 pr-2 text-left align-middle text-xs font-medium leading-tight text-ink">
                {t(row.label)}
                {/* 작은 표(캔버스)는 칸이 좁아 손글씨를 줄인다. "~20 students"가 한 줄에 들어가는 크기 */}
                {row.memo && <span className={cn("mt-0.5 block whitespace-pre-line font-hand font-normal leading-none text-blue-deep", big ? "text-[1.25rem]" : "text-[1.0625rem]")}>{t(row.memo)}</span>}
              </th>
              {g.cols.map((_, ci) => (
                <td key={ci} className="p-0 text-center align-middle">
                  {row.taught.includes(ci) && (
                    <>
                      <span className="sr-only">{t(g.taught)}</span>
                      <svg
                        aria-hidden
                        viewBox="0 0 32 32"
                        className={cn("mx-auto my-1.5 block fill-blue stroke-blue-deep transition-[scale,opacity] duration-(--dur-base) ease-(--ease-out) motion-reduce:transition-none", big ? "size-10" : "size-9", show ? "scale-100 opacity-100" : "scale-50 opacity-0")}
                        strokeWidth={1.2}
                        style={{ transitionDelay: `${r * step + ci * 60}ms` }}
                      >
                        <path d={blobs[(r + ci) % blobs.length]} />
                      </svg>
                    </>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <span
        className={cn("absolute -bottom-4 right-1 transition-[scale,opacity] duration-(--dur-base) ease-(--ease-spring) motion-reduce:transition-none", show ? "scale-100 opacity-100" : "scale-[1.8] opacity-0")}
        style={{ transitionDelay: `${last * step + (step ? 350 : 0)}ms` }}
      >
        <Stamp rotate={-8} className="size-14 bg-paper-2/80 lg:size-14">{t(g.stamp)}</Stamp>
      </span>
    </div>
  )
}

/* ───────── tutor: 칠판 폴라로이드 + 담당 학년표 ───────── */

// wide: 사진과 학년표를 나란히 (데스크톱 캔버스). 아니면 위아래로 (덱 카드).
export function TutorObject({ item, wide = false, className }: ObjProps & { wide?: boolean }) {
  const { t } = useLang()
  return (
    <ObjectButton item={item} className={cn("flex w-full items-center gap-8 dark:brightness-100", wide ? "flex-row" : "flex-col", className)}>
      {/* 사진은 밤에 살짝 어둡게, 종이(학년표)는 고정 크림색 그대로 */}
      <div className={cn("w-full max-w-[25rem] shrink-0 dark:brightness-90", wide && "basis-[56%]")}>
        <Polaroid
          corners
          rotate={-2}
          src={item.photos![0]}
          alt={t(item.photoAlts![0])}
          caption={t(workUi.tutorMemo)}
          width={1200}
          height={960}
          imgClassName="aspect-[5/4] object-center"
        />
      </div>
      <div className={cn("flex w-full", wide ? "flex-1" : "max-w-[25rem]")}><GradeTable /></div>
    </ObjectButton>
  )
}

/* ───────── council: 테이프로 붙인 모집 포스터 + 직인 ───────── */

export function CouncilObject({ item, className }: ObjProps) {
  const { t } = useLang()
  return (
    <ObjectButton item={item} className={cn("relative w-full max-w-[18.75rem]", className)}>
      <div className="relative" style={{ rotate: "2deg" }}>
        <img
          src={item.photos![0]}
          alt={t(item.photoAlts![0])}
          width={1200}
          height={1297}
          loading="lazy"
          className="block w-full shadow-obj ring-1 ring-ink/10"
        />
        <Tape rotate={-32} className="absolute -left-4 -top-1" />
        <Tape rotate={32} color="green" className="absolute -right-4 -top-1" />
        <Stamp tone="green" rotate={-12} className="obj-light absolute -bottom-6 -left-6 bg-paper/70">{workUi.councilStamp}</Stamp>
      </div>
    </ObjectButton>
  )
}

/* ───────── it-assistant: 출입증 ───────── */

function Monitor() {
  return (
    <svg aria-hidden viewBox="0 0 64 56" className="h-14 w-16 fill-none stroke-ink-fixed" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="5" width="52" height="34" rx="3" />
      <path d="M32 39v8M20 49h24" />
      <path d="M17 17l7 6-7 6M29 30h13" />
    </svg>
  )
}

export function BadgeObject({ item, className }: ObjProps) {
  const { t } = useLang()
  return (
    <ObjectButton item={item} className={cn("relative mx-auto w-[13.75rem] pt-16", className)}>
      {/* 줄 고리 */}
      <svg aria-hidden viewBox="0 0 112 72" className="absolute left-1/2 top-0 h-[4.5rem] w-28 -translate-x-1/2 fill-none stroke-blue-deep" strokeWidth={2.5} strokeLinecap="round">
        <path d="M10 0l46 58M102 0L56 58" />
        <rect x="48" y="56" width="16" height="12" rx="3" className="fill-paper" />
      </svg>
      <div className="obj-light relative overflow-hidden rounded-xl bg-white text-ink-fixed shadow-obj" style={{ rotate: "-2deg" }}>
        <span aria-hidden className="absolute left-1/2 top-2 h-1.5 w-12 -translate-x-1/2 rounded-full bg-ink-fixed/25" />
        <p className="bg-blue px-4 pb-2 pt-6 font-mono text-[0.8125rem] font-bold tracking-wide">{t(workUi.badgeTitle)}</p>
        <div className="mx-auto mt-5 grid h-28 w-24 place-items-center border border-ink-fixed/30">
          <Monitor />
        </div>
        <p className="mt-3 text-center text-lg font-semibold">{t(workUi.badgeName)}</p>
        <p className="pb-5 pt-1 text-center font-num text-xs">{workUi.badgePeriod}</p>
      </div>
      <Stamp rotate={-10} className="obj-light absolute -right-8 top-[15.625rem] size-[4.5rem] bg-paper lg:size-[4.5rem] [&>span]:normal-case">{workUi.itStamp}</Stamp>
    </ObjectButton>
  )
}

/* ───────── server-team: 터미널 ───────── */

const TERMINAL = "$ sinfo\nPARTITION  NODES  STATE\ngpu        3      idle\n$ kubectl get pods\npodo-learning   1/1   Running\n$ "

// 보일 때 한 번만 타이핑. reduced-motion이면 처음부터 전부 보인다.
function useTypewriter(text: string, run: boolean, instant: boolean) {
  const [n, setN] = useState(() => (reducedMotion() ? text.length : 0))
  // 다 치면 타이머를 멈춘다
  const done = n >= text.length
  useEffect(() => {
    if (!run || done) return
    const id = setInterval(() => setN((c) => Math.min(c + 1, text.length)), 45)
    return () => clearInterval(id)
  }, [run, text, done])
  return instant ? text.length : n
}

export function TerminalWindow() {
  const [ref, seen, instant] = useInView<HTMLSpanElement>(0.5)
  const n = useTypewriter(TERMINAL, seen, instant)
  const lines = TERMINAL.slice(0, n).split("\n")
  const done = n >= TERMINAL.length
  return (
    <span ref={ref} className="obj-light block overflow-hidden rounded-lg bg-ink text-paper shadow-obj" style={{ rotate: "1deg" }}>
      <span className="flex items-center gap-1.5 border-b border-paper/25 px-3 py-2">
        {[0, 1, 2].map((i) => <span key={i} aria-hidden className="size-2.5 rounded-full bg-paper/40" />)}
        <span className="ml-2 font-mono text-[0.6875rem] text-paper/70">podo@cluster</span>
      </span>
      <span aria-hidden className="relative block p-4 font-mono text-[0.8125rem] leading-[1.6]">
        {/* 보이지 않는 전체 글을 깔아 높이를 고정한다 */}
        <span className="invisible block whitespace-pre">{TERMINAL}</span>
        <span className="absolute inset-4 block whitespace-pre">
          {lines.map((l, i) => (
            <span key={i} className={cn("block", l.startsWith("$") && "font-bold")}>
              {l || " "}
              {i === lines.length - 1 && (
                <span className={cn("ml-px inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-current", done && "motion-safe:animate-[blink_1.1s_steps(1)_4]")} />
              )}
            </span>
          ))}
        </span>
      </span>
    </span>
  )
}

export function TerminalObject({ item, className }: ObjProps) {
  return (
    <ObjectButton item={item} className={cn("w-full max-w-[25rem]", className)}>
      <TerminalWindow />
    </ObjectButton>
  )
}
