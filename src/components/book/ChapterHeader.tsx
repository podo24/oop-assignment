import type { ReactNode } from "react"
import type { Chapter } from "@/content/chapters"
import { useLang } from "@/lib/i18n"
import { cn } from "@/lib/utils"

export function ChapterHeader({ chapter, index, overline, note, aside, compact = false }: {
  chapter: Chapter
  /** 전체 챕터 순서 (00부터, 꺼진 Prologue 포함). 외곽선 번호가 된다 */
  index: number
  /** 기본값은 chapter.label */
  overline?: string
  /** 손글씨 부제 */
  note?: ReactNode
  /** 우상단 영역 (보기 전환 토글 등) */
  aside?: ReactNode
  /** 고정 장면용: 한 줄로 작게 (번호도 작게) */
  compact?: boolean
}) {
  const { t, lang } = useLang()
  const title = t(chapter.title) // 챕터 제목은 언어와 무관하게 영문 (D46)
  // 오버라인·제목은 영문이므로 한국어 페이지에서는 lang="en"으로 읽게 한다 (손글씨 부제는 페이지 언어)
  const en = lang === "ko" ? "en" : undefined
  // 외곽선 번호는 헤더 행의 오른쪽 끝(= 캔버스 오른쪽 끝)에 놓는다. leading을 줄여 글자 상자가 숫자 높이에 맞게 한다.
  const number = (
    <span
      aria-hidden
      className={cn(
        "text-outline pointer-events-none shrink-0 select-none pr-[0.12em] font-serif italic", // 이탤릭 글자가 상자 밖으로 삐져나와 섹션 가장자리에서 잘리지 않게
        // 고정 장면: 글자 상자 높이(5.5rem × .8 = 4.4rem)가 헤더 행(오버라인 + 제목 ≈ 4.3rem)의 1.1배 이하라 행을 키우지 않는다. 행 위쪽 여백은 Stage의 pt-3이 책 머리글 아래로 띄운다.
        compact ? "text-[5.5rem] leading-[0.8]" : "text-[4.5rem] leading-[0.8] md:text-[5.5rem]", // leading은 text-[size]보다 뒤에 둬야 tailwind-merge가 지우지 않는다
      )}
    >
      {String(index).padStart(2, "0")}
    </span>
  )
  if (compact) {
    return (
      // 데스크톱(lg)에선 헤더 행 높이가 --chapter-head-h로 고정이고, 넘치는 만큼 위(책 머리글 밑)로 자란다. 그래서 lg부터는 줄을 바꾸지 않는다:
      // 폭이 모자라면 부제만 제목 옆에서 좁아지며 두 줄까지 접힌다 (두 줄 = 3.75rem < 헤더 행 4.4rem). 그보다 좁은 화면은 부제가 제목 아래로 내려간다.
      // 장 제목 줄은 큰 화면에서 덜 커진다 (--chapter-zoom, index.css): 커질수록 고정 장면의 캔버스가 그만큼 작아진다
      <header className="flex items-end gap-x-6 [zoom:var(--chapter-zoom)]">
        <div className="flex min-w-0 flex-1 flex-wrap items-end gap-x-6 gap-y-1 lg:flex-nowrap">
          <div lang={en} className="shrink-0">
            <p className="text-[0.6875rem] uppercase tracking-[0.14em] text-sub">{overline ?? chapter.label}</p>
            <h2 className="font-serif text-[3.25rem] italic leading-none">{title}</h2>
          </div>
          {note && <p className="min-w-0 text-pretty pb-0.5 font-hand lg:line-clamp-2 text-[1.5rem] leading-tight text-blue-deep">{note}</p>}
        </div>
        <div className="ml-auto flex shrink-0 items-end gap-6">
          {aside && <div className="pb-0.5">{aside}</div>}
          {number}
        </div>
      </header>
    )
  }
  return (
    <header className="pt-20">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p lang={en} className="text-[0.6875rem] uppercase tracking-[0.14em] text-sub">{overline ?? chapter.label}</p>
          <h2 lang={en} className="font-serif text-[2.25rem] italic leading-none md:text-[3.25rem]">{title}</h2>
          {note && <p className="mt-3 text-pretty font-hand text-[1.625rem] leading-tight text-blue-deep lg:text-[1.75rem]">{note}</p>}
        </div>
        {number}
      </div>
      {aside && <div className="mt-6 flex md:justify-end">{aside}</div>}
    </header>
  )
}
