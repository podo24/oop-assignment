import { Fragment, useState } from "react"
import { ZoomIn, ZoomOut } from "lucide-react"
import { DetailSheet } from "@/components/book/DetailSheet"
import { Highlight } from "@/components/book/Highlight"
import { Polaroid } from "@/components/book/Polaroid"
import { Rich } from "@/components/book/Rich"
import { DoranBook } from "@/components/chapters/DoranBook"
import { PodoChat } from "@/components/chapters/PodoChat"
import { Visa } from "@/components/chapters/PrologueObjects"
import { Section } from "@/components/chapters/WorkSheet"
import { pageOf } from "@/content/chapters"
import { prologue, prologueUi, proPhotos, type ProImage, type ProItem } from "@/content/prologue"
import { useLang } from "@/lib/i18n"
import { close, useHashRoute } from "@/lib/useHashRoute"
import { useLast } from "@/lib/useLast"
import { cn, serifOr } from "@/lib/utils"

// 형광펜: blue-deep을 옅게 깔고 글자는 ink 그대로 (낮·밤 모두 대비 유지)
const hl = "rounded-[2px] bg-[color-mix(in_srgb,var(--blue-deep)_30%,transparent)] px-0.5 text-ink"

// 이름 풀이: 평화롭고 · 행복한 · 세계시민 → = 평행세계
function NameDecode() {
  const { lang, t } = useLang()
  const n = prologueUi.name
  return (
    <div className="mb-6 rounded-xl border border-sub/30 bg-paper p-5 text-center">
      <p className="text-[1.375rem] font-semibold leading-snug">
        {n.parts[lang].map(([a, b], i) => (
          <Fragment key={i}>
            {i > 0 && <span aria-hidden className="mx-1 text-sub">·</span>}
            <span className="inline-block"><mark className={hl}>{a}</mark>{b}</span>
          </Fragment>
        ))}
      </p>
      <p className={cn("mt-2 text-ink", lang === "ko" ? "text-[1.625rem] font-semibold" : "font-serif text-[2rem] italic")}>{t(n.result)}</p>
    </div>
  )
}

// 포스터·표창장: 누르면 같은 시트 안에서 원본 비율로 확대
function ZoomImage({ img }: { img: ProImage }) {
  const { t } = useLang()
  const [zoom, setZoom] = useState(false)
  const Icon = zoom ? ZoomOut : ZoomIn
  return (
    <button
      type="button"
      aria-expanded={zoom}
      onClick={() => setZoom((z) => !z)}
      className="block w-full rounded-sm text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <img
        src={img.src}
        alt={t(img.alt)}
        width={img.w}
        height={img.h}
        loading="lazy"
        className={cn("mx-auto block h-auto shadow-obj ring-1 ring-ink/10", zoom ? "w-full" : "max-h-[46dvh] w-auto max-w-full")}
      />
      <span className="mt-3 flex items-center justify-center gap-1.5 text-xs text-sub">
        <Icon aria-hidden className="size-4" />
        {t(zoom ? prologueUi.zoom.out : prologueUi.zoom.in)}
      </span>
    </button>
  )
}

function Objects({ item }: { item: ProItem }) {
  const { t } = useLang()
  if (item.id === "exchange") {
    const img = item.images![0]
    return (
      <div className="mb-8 flex flex-col items-center gap-8 sm:flex-row sm:items-start">
        <div className="w-[13.125rem] shrink-0">
          <Polaroid corners rotate={-2} src={img.src} alt={t(img.alt)} caption={t(img.caption!)} width={img.w} height={img.h} />
        </div>
        <Visa big className="w-full" />
      </div>
    )
  }
  if (item.id === "podobot") return <div className="mb-8"><PodoChat /></div>
  if (item.id === "doran") return <div className="mb-8"><DoranBook item={item} /></div>
  return null
}

// 시트 본문. 오버라인·제목·기간·페이지 번호는 DetailSheet가 담당한다.
export function PrologueSheet({ item }: { item: ProItem }) {
  const { t } = useLang()
  const s = prologueUi.sheet

  // 포스터 3종 + 표창장: 이미지 + summary
  if (!item.headline) {
    return (
      <>
        <ZoomImage img={item.images![0]} />
        <p className="mt-6">{t(item.summary)}</p>
      </>
    )
  }

  return (
    <>
      {item.id === "club" && <NameDecode />}
      <p className={cn(serifOr(t(item.headline)), "text-balance text-[1.25rem] leading-snug")}>{t(item.headline)}</p>
      <div className="mt-6 empty:hidden"><Objects item={item} /></div>

      <Section title={t(s.context)}>
        <p>{t(item.context!)}</p>
      </Section>

      <Section title={t(s.did)}>
        <ul className="list-disc space-y-2 pl-5 marker:text-blue-deep">
          {item.details!.map((d, i) => <li key={i}><Rich text={t(d)} /></li>)}
        </ul>
      </Section>

      <Section title={t(s.learned)}>
        <p><Highlight>{t(item.learned!)}</Highlight></p>
      </Section>

      <ul className="mt-8 flex flex-wrap gap-2">
        {item.keywords!.map((k, i) => (
          <li key={i} className="rounded-full border border-sub/50 px-3 py-1 text-xs font-medium">{t(k)}</li>
        ))}
      </ul>

      {item.credit && (
        <p className="mt-6 flex items-center gap-3 text-sm text-sub">
          {item.id === "club" && (
            <img src={proPhotos.logo.src} alt="" width={proPhotos.logo.w} height={proPhotos.logo.h} loading="lazy" className="size-12 shrink-0 rounded-full bg-white object-contain p-1 shadow-obj" />
          )}
          {t(item.credit)}
        </p>
      )}
    </>
  )
}

// Prologue 시트 (Sheets가 Prologue를 켠 빌드에서만 lazy로 불러온다)
export function PrologueSheets() {
  const { t } = useLang()
  const route = useHashRoute()
  const current = route?.chapter === "prologue" ? prologue.find((p) => p.id === route.id) : undefined
  const shown = useLast(current)
  if (!shown) return null
  return (
    <DetailSheet
      open={!!current}
      onClose={close}
      returnTo={`prologue/${shown.id}`}
      overline={t(prologueUi.sheetOverline)}
      title={t(shown.title)}
      period={shown.period && t(shown.period)}
      page={pageOf("prologue")!}
    >
      <PrologueSheet item={shown} />
    </DetailSheet>
  )
}
