import type { ReactNode } from "react"
import { Polaroid } from "@/components/book/Polaroid"
import { Stamp } from "@/components/book/Stamp"
import { Tape } from "@/components/book/Tape"
import { prologue, prologueUi, proPhotos, type ProItem } from "@/content/prologue"
import { useLang } from "@/lib/i18n"
import { objectColors as c } from "@/lib/objectColors"
import { open } from "@/lib/useHashRoute"
import { cn, hasHangul } from "@/lib/utils"

const byId = Object.fromEntries(prologue.map((p) => [p.id, p])) as Record<ProItem["id"], ProItem>
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"

// 오브제 공통: 전체가 하나의 버튼. 시트가 닫히면 포커스가 눌렀던 오브제로 돌아온다.
function ProButton({ id, className, children }: { id: ProItem["id"]; className?: string; children: ReactNode }) {
  const { t } = useLang()
  return (
    <button
      type="button"
      data-detail={`prologue/${id}`}
      aria-label={t(byId[id].title)}
      onClick={() => open("prologue", id)}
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

const pinColors = [c.blue, c.green, c.navy]

// 압정: 지름 14px, 작은 하이라이트
export function Pin({ i = 0, className }: { i?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("absolute z-10 size-3.5 rounded-full shadow-[0_2px_3px_rgb(30_42_68/.35)] ring-1 ring-[rgb(30_42_68/.3)]", className)}
      style={{ background: pinColors[i % pinColors.length] }}
    >
      <span className="absolute left-[0.1875rem] top-[0.125rem] size-[0.25rem] rounded-full bg-white/70" />
    </span>
  )
}

/* ───────── award: 표창장 액자 ───────── */

export function AwardObject({ className }: { className?: string }) {
  const { t } = useLang()
  const img = byId.award.images![0]
  return (
    <ProButton id="award" className={cn("relative mx-auto w-full max-w-[15.625rem]", className)}>
      {/* 액자 걸이 끈 */}
      <svg aria-hidden viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute left-0 top-0 h-9 w-full fill-none" stroke={c.navy} strokeOpacity={0.6} strokeWidth={1.4}>
        <path d="M8 40L50 5L92 40" vectorEffect="non-scaling-stroke" />
        <circle cx={50} cy={5} r={3.5} fill={c.navy} stroke="none" />
      </svg>
      <div className="relative mt-8 border-[0.4375rem] bg-white p-1.5 shadow-obj" style={{ borderColor: c.frame }}>
        <img src={img.src} alt={t(img.alt)} width={img.w} height={img.h} loading="lazy" className="block w-full" />
        {/* 유리 반사 */}
        <span aria-hidden className="pointer-events-none absolute inset-1.5 bg-[linear-gradient(115deg,transparent_28%,white_28%,white_42%,transparent_42%,transparent_50%,white_50%,white_56%,transparent_56%)] opacity-15 transition-opacity duration-(--dur-slow) dark:opacity-30" />
      </div>
    </ProButton>
  )
}

/* ───────── 포스터 3장 ───────── */

const posterTilt = { recruit: "-rotate-3 lg:-rotate-4", bookday: "rotate-2 lg:rotate-3", market: "-rotate-1 lg:rotate-2" } as const

export function PosterObject({ id, className }: { id: "recruit" | "bookday" | "market"; className?: string }) {
  const { t } = useLang()
  const img = byId[id].images![0]
  const pins = { recruit: [0, 1], bookday: [2], market: [1, 0] }[id]
  return (
    <ProButton id={id} className={cn("w-full", className)}>
      <div className={cn("relative", posterTilt[id])}>
        <img src={img.src} alt={t(img.alt)} width={img.w} height={img.h} loading="lazy" className="block w-full shadow-obj ring-1 ring-ink/10" />
        <Pin i={pins[0]} className="-top-1.5 left-[18%]" />
        {pins[1] !== undefined && <Pin i={pins[1]} className="-top-1.5 right-[18%]" />}
        {id === "recruit" && (
          <>
            {/* 가려둔 QR·신청 문구 위에 테이프 */}
            <Tape rotate={-4} className="absolute left-[74%] top-[85%] h-[9%] w-[22%]" />
            <Tape rotate={2} color="green" className="absolute left-[3%] top-[90.5%] h-[5%] w-[36%]" />
          </>
        )}
      </div>
    </ProButton>
  )
}

/* ───────── doran: 두 권 겹쳐 꽂기 ───────── */

// 종이 단면: 표지 뒤에 종이 석 장을 조금씩 밀어 겹친다. (가는 줄무늬 그라디언트는 회전·확대에서 모아레가 생겨 쓰지 않는다)
const sheets = [[3, 1, 4], [6, 2, 8], [9, 3, 12]] as const // [오른쪽 px, 아래 px, 크림을 어둡게 %]
function PageSheets() {
  return sheets.map(([x, y, dark]) => (
    <span
      key={x}
      aria-hidden
      className="absolute inset-0 border-r"
      style={{ transform: `translate(${x / 16}rem, ${y / 16}rem)`, background: `color-mix(in srgb, ${c.cream} ${100 - dark}%, black)`, borderColor: c.muted }}
    />
  ))
}

export function DoranObject({ className }: { className?: string }) {
  const { t } = useLang()
  const [i1, i2] = byId.doran.issues!
  return (
    <ProButton id="doran" className={cn("relative aspect-[20/21] w-full max-w-[17.5rem]", className)}>
      <div className="absolute right-2 top-0 w-[70%] rotate-2">
        <PageSheets />
        <img src={proPhotos.doran1.src} alt={t(i1.cover.alt)} width={proPhotos.doran1.w} height={proPhotos.doran1.h} loading="lazy" className="relative block w-full shadow-obj ring-1 ring-ink/15" />
      </div>
      <div className="absolute left-2 top-[7%] w-[70%] -rotate-2 origin-bottom-left transition-transform duration-(--dur-base) ease-(--ease-out) group-hover:-rotate-6 group-hover:-translate-y-1 group-focus-visible:-rotate-6 group-focus-visible:-translate-y-1 motion-reduce:group-hover:-rotate-2 motion-reduce:group-focus-visible:-rotate-2">
        <PageSheets />
        <img src={proPhotos.doran2.src} alt={t(i2.cover.alt)} width={proPhotos.doran2.w} height={proPhotos.doran2.h} loading="lazy" className="relative block w-full shadow-obj ring-1 ring-ink/15" />
      </div>
      <span aria-hidden className="absolute -top-3 left-1/2 z-10 w-fit -translate-x-1/2 -rotate-3 whitespace-nowrap rounded-[2px] px-3 py-1.5 font-mono text-[0.8125rem] uppercase tracking-[0.08em]" style={{ background: c.navy, color: c.cream }}>{prologueUi.doranLabel}</span>
    </ProButton>
  )
}

/* ───────── club: 완장 · 로고 · 폴라로이드 ───────── */

export function ArmbandObject({ className }: { className?: string }) {
  const { t } = useLang()
  const a = prologueUi.armband
  return (
    <ProButton id="club" className={cn("w-full max-w-[18.75rem]", className)}>
      <div className="relative -rotate-2 border-y-2 border-dashed border-ink-fixed/40 px-6 py-3 text-center text-ink-fixed shadow-obj" style={{ background: c.green }}>
        <span className="relative block text-[1.625rem] font-bold leading-none">{t(a.president)}</span>
        <span className="relative mt-1 block font-hand text-[1.5rem] leading-none line-through decoration-2">{t(a.member)}</span>
      </div>
    </ProButton>
  )
}

export function LogoObject({ className }: { className?: string }) {
  const { t } = useLang()
  return (
    <ProButton id="club" className={cn("w-[9.375rem]", className)}>
      <span className="block aspect-square rotate-3 rounded-full bg-white p-2 shadow-obj">
        <img src={proPhotos.logo.src} alt={t(prologueUi.logoAlt)} width={proPhotos.logo.w} height={proPhotos.logo.h} loading="lazy" className="block size-full rounded-full object-contain" />
      </span>
      {/* 줄바꿈은 의도한 자리에서만: "로고: 후배 작품" / "(공모전 선정)" */}
      <span className="mt-2 flex flex-col items-center whitespace-nowrap text-center font-hand text-[1.25rem] leading-tight text-blue-deep">
        {t(byId.club.credit!).split(/\s(?=\()/).map((l, i) => <span key={i}>{l}</span>)}
      </span>
    </ProButton>
  )
}

export function MePolaroid({ className }: { className?: string }) {
  const { t } = useLang()
  return (
    <ProButton id="club" className={cn("w-full max-w-[13.125rem]", className)}>
      <Polaroid rotate={-3} src={proPhotos.me.src} alt={t(prologueUi.polaroidAlt)} caption={t(prologueUi.polaroidCaption)} width={proPhotos.me.w} height={proPhotos.me.h} imgClassName="aspect-[6/7] object-center" />
    </ProButton>
  )
}

/* ───────── exchange: 여권 ───────── */

// 온라인 교류 사각 도장
function SquareStamp({ children, rotate = 0, className }: { children: ReactNode; rotate?: number; className?: string }) {
  return (
    <div className={cn("absolute border-2 p-0.5 opacity-90", className)} style={{ rotate: `${rotate}deg`, color: c.stampBlue, borderColor: c.stampBlue }}>
      <span className="block border border-current px-2 py-1.5 text-center font-mono text-[0.6875rem] font-bold uppercase leading-tight tracking-wide">{children}</span>
    </div>
  )
}

const lines = (text: string) => text.split(" · ").map((s, i) => <span key={i} className="block">{s}</span>)

// 도장 위치 (비자 면 대비 %). 서로 살짝 겹친다.
const stampSpot = [
  "left-[5%] top-[14%]",
  "right-[4%] top-[24%]",
  "left-[12%] top-[50%]",
  "bottom-[5%] right-[5%]",
]

// 비자 면: 도장 네 개. 여권 오브제와 exchange 시트가 같이 쓴다.
export function Visa({ big = false, className }: { big?: boolean; className?: string }) {
  const { t } = useLang()
  const p = prologueUi.passport
  return (
    <div role="img" aria-label={t(p.visaAlt)} className={cn("relative overflow-hidden shadow-obj ring-1 ring-[rgb(30_42_68/.15)]", big ? "h-[18.75rem] p-4" : "p-3", className)} style={{ background: c.page }}>
      <span aria-hidden className="font-mono text-[0.625rem] tracking-[0.2em]" style={{ color: c.muted }}>VISA</span>
      <span aria-hidden className="absolute inset-x-3 top-9 space-y-3 opacity-60">
        {[0, 1, 2, 3, 4, 5].map((n) => <i key={n} className="block h-px" style={{ background: c.muted, opacity: 0.4 }} />)}
      </span>
      <div aria-hidden>
        {p.stamps.map((s, i) =>
          s.round ? (
            <Stamp key={i} ink={c.stampGreen} rotate={s.rotate} className={cn("absolute size-[6.25rem] bg-transparent lg:size-[6.25rem] [&>span]:text-[0.625rem] lg:[&>span]:text-[0.625rem]", stampSpot[i])}>
              <span>{lines(s.text)}</span>
            </Stamp>
          ) : (
            <SquareStamp key={i} rotate={s.rotate} className={stampSpot[i]}>{lines(s.text)}</SquareStamp>
          ),
        )}
      </div>
    </div>
  )
}

function GlobeMark() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-14 fill-none" stroke={c.gold} strokeWidth={1.6} strokeLinecap="round">
      <circle cx={24} cy={24} r={18} />
      <ellipse cx={24} cy={24} rx={8} ry={18} />
      <path d="M6 24h36M9 14h30M9 34h30" />
    </svg>
  )
}

export function PassportObject({ className }: { className?: string }) {
  const { t } = useLang()
  const [a, b] = t(prologueUi.passport.title).split(" · ")
  return (
    <ProButton id="exchange" className={cn("w-[11.875rem] shrink-0", className)}>
      <div className="relative aspect-[5/7] [perspective:50rem]">
        {/* 안쪽 비자 면: 표지가 열릴 때 오른쪽이 드러난다 */}
        <Visa className="absolute inset-0 rounded-l-[0.1875rem] rounded-r-md" />
        <div
          className={cn(
            "absolute inset-0 flex origin-left flex-col items-center justify-center gap-4 rounded-l-[0.1875rem] rounded-r-md shadow-obj",
            "transition-[transform,box-shadow] duration-(--dur-base) ease-(--ease-out)",
            "group-hover:[transform:rotateY(-18deg)_translateX(-22%)] group-focus-visible:[transform:rotateY(-18deg)_translateX(-22%)]",
            "motion-reduce:group-hover:[transform:none] motion-reduce:group-focus-visible:[transform:none] motion-reduce:group-hover:shadow-[0_10px_24px_rgb(30_42_68/.3)] motion-reduce:group-focus-visible:shadow-[0_10px_24px_rgb(30_42_68/.3)]",
          )}
          style={{ background: c.navy, color: c.cream }}
        >
          <span aria-hidden className="absolute inset-y-0 left-2 w-px" style={{ background: c.gold, opacity: 0.5 }} />
          <GlobeMark />
          <p className="text-center font-mono text-[0.75rem] uppercase leading-snug tracking-[0.18em]">
            {a}
            <span aria-hidden className="mx-auto my-1.5 block h-px w-8" style={{ background: c.gold }} />
            <span className={hasHangul(b) ? "font-sans tracking-normal" : ""}>{b}</span>
          </p>
        </div>
      </div>
    </ProButton>
  )
}

/* ───────── podobot: 카세트테이프 ───────── */

function Reel() {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className="size-9 fill-none stroke-ink-fixed group-hover:motion-safe:animate-[reel_2s_linear_infinite] group-focus-visible:motion-safe:animate-[reel_2s_linear_infinite]" strokeWidth={2.4} strokeLinecap="round">
      <circle cx={16} cy={16} r={13} />
      <circle cx={16} cy={16} r={4.5} />
      <path d="M16 11.5V5M19.9 18.3l5.6 3.3M12.1 18.3l-5.6 3.3" />
    </svg>
  )
}

export function CassetteObject({ className }: { className?: string }) {
  const { t } = useLang()
  const cs = prologueUi.cassette
  return (
    <ProButton id="podobot" className={cn("relative w-full max-w-[17.5rem]", className)}>
      <div className="relative aspect-[8/5] -rotate-2 rounded-lg border-2 p-[5%] shadow-obj" style={{ background: c.page, borderColor: "rgb(30 42 68 / .7)" }}>
        <div className="flex h-[62%] flex-col justify-between rounded-sm bg-sticky px-3 py-1.5 text-ink-fixed">
          <p className="font-hand text-[1.5rem] leading-none">{cs.label}</p>
          <div className="flex items-center justify-between rounded-full bg-white/70 px-3 py-0.5">
            <Reel />
            <span aria-hidden className="h-px w-8 bg-ink-fixed/60" />
            <Reel />
          </div>
        </div>
        <span aria-hidden className="absolute inset-x-[22%] bottom-0 h-[22%] [clip-path:polygon(0_0,100%_0,92%_100%,8%_100%)]" style={{ background: "rgb(30 42 68 / .7)" }} />
        <span aria-hidden className="absolute bottom-[8%] left-[30%] size-2 rounded-full" style={{ background: c.page }} />
        <span aria-hidden className="absolute bottom-[8%] right-[30%] size-2 rounded-full" style={{ background: c.page }} />
      </div>
      <Stamp ink={c.navy} rotate={-12} className="absolute -bottom-7 -right-3 bg-[rgb(246_242_233/.6)] lg:size-[5.25rem] [&>span]:normal-case">{t(cs.stamp)}</Stamp>
    </ProButton>
  )
}
