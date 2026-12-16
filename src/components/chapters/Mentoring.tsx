import { Coffee, Music, Plane } from "lucide-react"
import { Polaroid } from "@/components/book/Polaroid"
import { sessions, sessionStats, tagsOf, workUi, type Session, type Tag, type WorkItem } from "@/content/work"
import { useLang } from "@/lib/i18n"
import { open } from "@/lib/useHashRoute"
import { cn } from "@/lib/utils"

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"

// 태그 색: 커피 = wood 진한 톤, 문화 = blue-deep, 유학 = green-deep, 시작 = ink
const tagColor: Record<Tag, string> = {
  coffee: "var(--coffee)",
  culture: "var(--blue-deep)",
  abroad: "var(--green-deep)",
  start: "var(--ink)",
}

// 태그가 둘이면 왼쪽·오른쪽 반반
const paintOf = (s: Session) => {
  const [a, b] = tagsOf(s)
  return b ? `linear-gradient(90deg, ${tagColor[a]} 50%, ${tagColor[b]} 50%)` : tagColor[a]
}

// 기울기는 ±5° 안에서만. 더 기울면 작은 도장에서 날짜가 안쪽 테에 걸려 보인다
const angles = [-4, 3, -2, 4, -5, 2, -3, 5, -1, 3, -4, 2, -3, 4]

// 고무도장 질감: 잉크가 군데군데 덜 묻은 얼룩(노이즈 마스크)과, 한쪽을 덜 눌러 옅어진 찍힘(방사 그라디언트 마스크).
// 테두리를 일그러뜨리는 변위 필터는 작은 도장에서 자글자글해 보여 쓰지 않는다. 도장마다 얼룩 위치와 옅은 쪽을 바꾼다.
const speckle = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.55' numOctaves='2' seed='4'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.4 0 0 0 2.1'/></filter><rect width='64' height='64' filter='url(#n)'/></svg>",
)}")`
const press = [[30, 25], [70, 30], [35, 75], [72, 70], [50, 20], [25, 55]] as const

function InkStamp({ s, i }: { s: Session; i: number }) {
  const paint = paintOf(s)
  const ring = "block size-full rounded-full"
  const [px, py] = press[i % press.length]
  const mask = `${speckle} ${(i * 23) % 64}px ${(i * 37) % 64}px / 64px 64px, radial-gradient(circle at ${px}% ${py}%, #000 45%, rgb(0 0 0 / .7) 100%)`
  return (
    <span
      aria-hidden
      // 테가 얇고 테 사이가 좁으면 잉크 얼룩이 거의 안 보인다: 바깥 테 3px, 테 사이 3.5px, 안쪽 테 1.5px. 그만큼 안쪽이 좁아져 도장을 60px로
      className="block size-15 rounded-full p-[3px] opacity-90"
      style={{ background: paint, rotate: `${angles[i % angles.length]}deg`, mask, WebkitMask: mask, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}
    >
      <span className={cn(ring, "bg-paper-2 p-[3.5px]")}>
        <span className={cn(ring, "p-[1.5px]")} style={{ background: paint }}>
          <span className={cn(ring, "grid place-items-center bg-paper-2 font-num font-bold text-[0.875rem] tracking-[-0.02em]")}>
            {/* 숫자는 글자 상자 가운데보다 위에 그려져 원 중심보다 떠 보인다. 그만큼 내린다 */}
            <span className="relative top-[0.06em]" style={{ background: paint, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{s.date}</span>
          </span>
        </span>
      </span>
    </span>
  )
}

// small: 6열(데스크톱 캔버스). 도장은 4열과 같은 56px이고, 칸이 넓어 아래 이름만 조금 크게 쓴다
function Cell({ s, i, item, small }: { s: Session; i: number; item: WorkItem; small: boolean }) {
  const { t } = useLang()
  const upcoming = s.status === "upcoming"
  const photo = s.photo
  const place = s.short ?? s.place
  const label = upcoming ? (s.label ? t(s.label) : "") : place ? t(place) : ""
  const sr = [s.date, s.place && t(s.place), t(s.activity), upcoming && t(workUi.tour.upcoming)].filter(Boolean).join(", ")

  const mark = upcoming ? (
    <span aria-hidden className="block size-15 rounded-full border-2 border-dashed border-sub opacity-70" />
  ) : (
    <InkStamp s={s} i={i} />
  )

  return (
    <li className="flex flex-col items-center gap-1">
      <span className="sr-only">{sr}</span>
      {photo ? (
        // 도장을 hover/focus하면 사진이 튀어나온다. 같은 사진은 시트에도 있다.
        <button
          type="button"
          aria-label={`${sr} · ${t(photo.caption)}`}
          onClick={() => open("work", item.id)}
          className={cn("group/cell relative z-10 rounded-full", focusRing)}
        >
          {mark}
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-[8.125rem] -translate-x-1/2 scale-90 opacity-0 transition-[opacity,scale] duration-(--dur-base) ease-(--ease-spring) group-hover/cell:scale-100 group-hover/cell:opacity-100 group-focus-visible/cell:scale-100 group-focus-visible/cell:opacity-100"
          >
            <Polaroid rotate={i % 2 ? 3 : -3} src={photo.src} alt="" caption={t(photo.caption)} width={photo.width} height={photo.height} imgClassName="aspect-auto h-auto max-h-[10rem] object-cover" />
          </span>
        </button>
      ) : mark}
      <span
        aria-hidden
        className={cn(
          "text-center leading-tight",
          upcoming ? "font-hand text-[1.25rem] leading-[0.9] text-sub" : cn("line-clamp-2 text-sub", small ? "text-[0.8125rem]" : "text-[0.75rem]"),
        )}
      >
        {label}
      </span>
    </li>
  )
}

const legend = [
  { tag: "coffee", Icon: Coffee },
  { tag: "culture", Icon: Music },
  { tag: "abroad", Icon: Plane },
] as const

const count = (tag: Tag) => sessions.filter((s) => s.status === "done" && tagsOf(s).includes(tag)).length

/* ───────── mentoring: 스탬프 카드 ───────── */

// 6열(데스크톱 캔버스)은 캔버스 높이에 맞추려고 세로 간격을 조금 줄인다
const gridCols = { 4: "mt-3 grid-cols-4 gap-x-1.5 gap-y-2", 6: "mt-2 grid-cols-6 gap-x-2 gap-y-1.5" } as const

// cols: 도장 열 수. 데스크톱 캔버스는 6열(6개씩 2줄), 덱 카드는 4열.
export function MentoringObject({ item, cols = 4, className }: { item: WorkItem; cols?: keyof typeof gridCols; className?: string }) {
  const { t } = useLang()
  return (
    <div className={cn("relative w-full max-w-[26.25rem]", className)} style={{ rotate: "-2deg" }}>
      <div className={cn("obj-light rounded-md bg-paper dark:bg-[#E7DFCE] dark:[--sub:#525B70] text-ink shadow-obj", cols === 6 ? "p-3" : "p-4")}>
        <p className="font-mono text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-sub">{workUi.tour.title}</p>
        <p className="mt-0.5 text-[1.0625rem] font-semibold leading-tight">{t(item.org)}</p>

        <ul className={cn("grid", gridCols[cols])}>
          {sessions.map((s, i) => <Cell key={i} s={s} i={i} item={item} small={cols === 6} />)}
        </ul>

        <div className={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-sub/30 pt-3", cols === 6 ? "mt-2" : "mt-3")}>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
            {legend.map(({ tag, Icon }) => (
              <li key={tag} className="flex items-center gap-1" style={{ color: tagColor[tag] }}>
                <Icon aria-hidden className="size-3.5" />
                <span className="font-medium">{t(workUi.tour.legend[tag])}</span>
                <span className="font-num">{count(tag)}</span>
              </li>
            ))}
          </ul>
          <p className="font-num text-xs text-sub">{t(workUi.tour.progress(sessionStats))}</p>
        </div>
      </div>
      {/* 카드 전체를 덮는 열기 버튼. 사진이 있는 도장 버튼(z-10)이 그 위에 있다 */}
      <button
        type="button"
        data-detail={`work/${item.id}`}
        aria-label={`${t(item.org)} · ${t(item.role)}`}
        onClick={() => open("work", item.id)}
        className={cn("absolute inset-0 rounded-md", focusRing)}
      />
    </div>
  )
}

/* ───────── 시트: 회차 세로 타임라인 ───────── */

function Dot({ s }: { s: Session }) {
  const upcoming = s.status === "upcoming"
  return (
    <span
      aria-hidden
      className={cn("relative z-10 mt-[0.4375rem] block size-3 shrink-0 rounded-full", upcoming && "border border-dashed bg-paper-2")}
      style={upcoming ? { borderColor: tagColor[tagsOf(s)[0]] } : { background: paintOf(s) }}
    />
  )
}

export function SessionTimeline() {
  const { t } = useLang()
  return (
    <ol className="relative">
      <span aria-hidden className="absolute bottom-3 left-[0.3125rem] top-3 w-px bg-sub/40" />
      {sessions.map((s, i) => {
        const upcoming = s.status === "upcoming"
        return (
          <li key={i} className="relative flex gap-3 py-1.5">
            <Dot s={s} />
            <span className="w-14 shrink-0 pt-0.5 font-num text-xs text-sub">{s.date ?? "—"}</span>
            <span className="min-w-0 flex-1 text-[0.9375rem] leading-snug">
              <span className={cn("font-medium", upcoming && "text-sub")}>{t(s.activity)}</span>
              {s.place && <span className="block text-[0.8125rem] text-sub">{t(s.place)}</span>}
            </span>
            {upcoming && <span className="shrink-0 pt-0.5 font-mono text-[0.6875rem] uppercase tracking-wide text-sub">{t(workUi.tour.upcoming)}</span>}
          </li>
        )
      })}
    </ol>
  )
}
