import coverPhoto from "@/assets/photos/cover.webp"
import { Polaroid } from "@/components/book/Polaroid"
import { Stamp } from "@/components/book/Stamp"
import { StickyNote } from "@/components/book/StickyNote"
import { Sticker } from "@/components/book/Sticker"
import { chapters } from "@/content/chapters"
import { cover } from "@/content/cover"
import { profile } from "@/content/profile"
import { useLang } from "@/lib/i18n"
import { objectColors as c } from "@/lib/objectColors"
import { siteConfig } from "@/site.config"

const title = (id: string) => chapters.find((ch) => ch.id === id)!.title.ko

// 링크 미리보기용 1200×630 캔버스 (`?og=1`, D63). 가운데 하드커버 한 권 + 양옆 소품. 낮 모드·애니메이션 없음. public/og.png 캡처에 쓴다.
// 표지 전체가 가운데 630×630(x 285–915) 안에 들어와야 한다.
export function OgCard() {
  const { t } = useLang()
  return (
    <div className="bg-grid relative h-[630px] w-[1200px] overflow-hidden" style={{ backgroundSize: "40px 40px" }}>
      <Polaroid src={coverPhoto} alt="" caption={t(cover.photoCaption)} rotate={-6} imgClassName="aspect-[188/190]" className="absolute left-[150px] top-[170px] w-[200px]" />

      <StickyNote rotate={5} className="absolute left-[880px] top-[210px] flex h-[150px] w-[170px] flex-col justify-center p-4 font-hand text-[30px] font-normal leading-tight">
        <span>{title("cs")} · {title("work")}</span>
        <span>{title("projects")}…</span>
      </StickyNote>

      <div
        className="absolute left-[430px] top-[50px] flex h-[520px] w-[340px] flex-col items-center justify-center gap-3.5 pl-[26px] text-center"
        style={{ background: c.navy, boxShadow: "14px 18px 30px rgb(30 42 68 / .28), 2px 3px 6px rgb(30 42 68 / .2)" }}
      >
        <div className="absolute inset-y-0 left-0 w-[26px] border-r border-black/30" style={{ background: "#16203A" }} />
        <div className="pointer-events-none absolute inset-[20px] left-[46px] border-[1.5px]" style={{ borderColor: c.gold }} />

        <p className="font-sans text-[15px] font-medium tracking-[0.25em]" style={{ color: c.gold }}>{t(cover.ogOverline)}</p>
        <h1 className="relative isolate font-serif text-[128px] italic leading-[0.9]" style={{ color: c.cream }}>
          {profile.nickname}
          <svg aria-hidden viewBox="0 0 300 24" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-3 -z-10 h-5 w-full fill-none stroke-blue" strokeLinecap="round">
            <path d="M4 12C50 5 100 17 150 10S240 14 296 8" strokeWidth={10} />
            <path d="M20 18c60-4 120 2 250-4" strokeWidth={3} opacity={0.7} />
          </svg>
        </h1>
        <Sticker alt="" className="mt-2 w-[124px]" />
        <p className="font-sans text-[22px] font-semibold" style={{ color: c.cream }}>{profile.name.ko} · {profile.name.en}</p>
        <p className="max-w-[250px] text-balance font-hand text-[28px] leading-[1.1]" style={{ color: c.blue }}>{t(profile.tagline)}</p>

        <Stamp rotate={14} ink={c.stampBlue} className="absolute -right-8 -top-8 !size-[96px] !opacity-100 bg-paper">{t(profile.edition)}</Stamp>
      </div>

      <p className="absolute bottom-3 left-0 right-0 text-center font-mono text-[13px] tracking-[0.1em] text-sub">{new URL(siteConfig.siteUrl).host}</p>
    </div>
  )
}
