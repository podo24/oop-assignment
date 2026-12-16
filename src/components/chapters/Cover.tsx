import coverPhoto from "@/assets/photos/cover.webp"
import { HandNote } from "@/components/book/HandNote"
import { LabelTape } from "@/components/book/LabelTape"
import { PageCorner } from "@/components/book/PageCorner"
import { Polaroid } from "@/components/book/Polaroid"
import { CoverChalkboard } from "@/components/book/CoverChalkboard"
import { Shelf, ShelfRow } from "@/components/book/Shelf"
import { Spine } from "@/components/book/Spine"
import { Stamp } from "@/components/book/Stamp"
import { Sticker } from "@/components/book/Sticker"
import { chapters } from "@/content/chapters"
import { cover } from "@/content/cover"
import { profile } from "@/content/profile"
import { useLang } from "@/lib/i18n"
import { cn, u } from "@/lib/utils"

const byId = Object.fromEntries(chapters.map((c) => [c.id, c]))

// 책등 모양 (높이·너비·띠 줄 수, --u 단위). 챕터 데이터가 아니라 표지 연출이다.
const look = {
  prologue: { height: 150, width: 34, bands: 2 },
  cs: { height: 126, width: 38, bands: 1 },
  work: { height: 140, width: 34, bands: 2 },
  projects: { height: 118, width: 38, bands: 1 },
  stack: { height: 100, width: 32, bands: 1 },
  contact: { height: 132, width: 34, bands: 2 },
} as const

function Plant() {
  return (
    <svg aria-hidden viewBox="0 0 48 64" className="ml-auto shrink-0 fill-none stroke-ink" style={{ height: u(64), width: u(48) }} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 42h20l-3 20H17z" />
      <path d="M12 42h24" />
      <path d="M24 42V22M24 34c-8 0-12-6-12-12 8 0 12 5 12 12zM24 28c0-8 4-14 12-16 0 8-4 14-12 16z" />
    </svg>
  )
}

function DecoBook({ width, height, className }: { width: number; height: number; className: string }) {
  return <div aria-hidden className={cn("shrink-0 rounded-t-[0.1875rem] shadow-obj", className)} style={{ width: u(width), height: u(height) }} />
}

export function Cover() {
  const { t } = useLang()

  return (
    // --u(책장 그림 단위): 화면 높이에 맞춘다. 단 좁은 데스크톱에선 책장 왼쪽에 기댄 칠판(폭 210u, 책장 왼쪽 끝에서 196u 튀어나옴)이
    // 왼쪽 글을 가리지 않도록, 글 칸 왼쪽 끝 ~ 칠판 왼쪽 끝 = 0.75 × 표지 폭 − 0.75rem − 346u ≥ 21rem 이 되게 줄인다.
    // 그래서 왼쪽 손글씨(부제·안내)는 20rem 안에서 줄을 바꾼다.
    <section id="cover" className="bg-grid relative flex min-h-screen flex-col overflow-x-clip [--u:0.85px] lg:[--u:min(calc(min(72vh,40rem)/380),calc((0.75*var(--cover-w)_-_21.75rem)/346))]">
      <div className="relative flex flex-1 flex-col">
      {/* 데스크톱 표지는 고정 장면이 아니라 화면 높이에 맞춘 --frame-w(5:3 캔버스 기준)를 따르지 않는다.
          낮은 노트북 화면에서 폭이 줄면 책장 옆에 기댄 칠판이 왼쪽 글을 가린다 (머리글도 표지에 있는 동안 같은 폭을 쓴다) */}
      <div className="mx-auto grid w-(--frame-w) lg:w-(--cover-w) flex-1 grid-cols-[minmax(0,1fr)] gap-5 pb-24 pt-14 lg:grid-cols-2 lg:gap-12 lg:items-center lg:pb-16 lg:pt-20">
        <div className="flex flex-col items-start gap-4 lg:justify-self-start lg:gap-6 lg:pl-6">
          <p className="ml-1 text-[0.6875rem] uppercase tracking-[0.14em] text-sub lg:ml-[5.5rem]">{t(cover.overline)}</p>

          <div className="relative">
            <h1 className="relative isolate font-serif text-[4rem] italic leading-[0.9] lg:text-[8rem]">
              {profile.nickname}
              <svg aria-hidden viewBox="0 0 300 24" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-3 -z-10 h-5 w-full fill-none stroke-blue" strokeLinecap="round">
                <path d="M4 12C50 5 100 17 150 10S240 14 296 8" strokeWidth={10} />
                <path d="M20 18c60-4 120 2 250-4" strokeWidth={3} opacity={0.7} />
              </svg>
            </h1>
            <Stamp rotate={-12} className="absolute -top-14 left-full ml-12 lg:ml-0 lg:-left-6 lg:-top-[5.5rem]">{t(profile.edition)}</Stamp>
            <Sticker alt={t(cover.stickerAlt)} className="absolute -bottom-14 left-full ml-3 w-16 lg:left-auto lg:ml-0 lg:-bottom-14 lg:-right-[6.5rem] lg:w-[7.5rem]" />
          </div>

          <LabelTape rotate={-1} className="mt-8 lg:mt-4">
            <span lang="ko" className="font-sans tracking-normal">{profile.name.ko}</span> · <span lang="en">{profile.name.en}</span>
          </LabelTape>

          <HandNote rotate={-3} className="text-balance lg:max-w-[20rem]">{t(profile.tagline)}</HandNote>
          <HandNote arrow className="text-[1.375rem] lg:text-[1.5rem]">{t(cover.hint)}</HandNote>
        </div>

        <div className="flex flex-col items-center lg:relative lg:mx-auto lg:w-[calc(var(--u)*300)]">
          {/* 모바일: 이름 블록과 책장 사이. 데스크톱: 책장 왼쪽 아래에 기대 세운다 */}
          <CoverChalkboard className="mb-8 w-full max-w-[26.25rem] -rotate-2 lg:absolute lg:bottom-[calc(var(--u)*-26)] lg:right-[calc(100%-var(--u)*14)] lg:z-10 lg:mb-0 lg:w-[calc(var(--u)*210)] lg:-rotate-4" />
          <Shelf>
            <ShelfRow>
              {byId.prologue && <Spine chapter={byId.prologue} {...look.prologue} />}
              <Spine chapter={byId.cs} {...look.cs} />
              <Spine chapter={byId.work} {...look.work} />
              <Spine chapter={byId.projects} {...look.projects} />
              <Spine chapter={byId.stack} {...look.stack} rotate={-10} className="ml-4 lg:ml-[calc(var(--u)*16)]" />
            </ShelfRow>
            <ShelfRow>
              <Spine chapter={byId.contact} {...look.contact} />
              <DecoBook width={28} height={110} className="bg-blue" />
              <DecoBook width={24} height={96} className="bg-green" />
              {/* 모바일: 내 사진을 세워 둔다 */}
              <div className="mx-auto mb-1 w-[4.5rem] shrink-0 [&_figcaption]:text-[0.875rem] lg:hidden">
                <Polaroid eager src={coverPhoto} alt={t(cover.photoAlt)} caption={t(cover.photoCaption)} rotate={-4} />
              </div>
              <Plant />
            </ShelfRow>
          </Shelf>

          {/* 데스크톱: 책장 가장자리에 얹는다. 모바일은 아래쪽 선반 위에 세워 둔다 (아래 ShelfRow) */}
          <div className="absolute -right-[calc(var(--u)*40)] top-[calc(var(--u)*52)] hidden w-[calc(var(--u)*104)] -rotate-4 lg:block">
            <Polaroid eager src={coverPhoto} alt={t(cover.photoAlt)} caption={t(cover.photoCaption)} rotate={-3} />
          </div>
        </div>
      </div>
      <PageCorner />
      </div>
    </section>
  )
}
