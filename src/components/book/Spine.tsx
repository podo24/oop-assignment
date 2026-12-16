import type { Chapter } from "@/content/chapters"
import { useLang } from "@/lib/i18n"
import { scrollToChapter } from "@/lib/scroll"
import { cn, u } from "@/lib/utils"

const fill: Record<Chapter["spineColor"], string> = {
  blue: "bg-blue text-ink-fixed",
  green: "bg-green text-ink-fixed",
  // 파랑·초록과 같은 파스텔 면. 파랑보다 한 단계 회색빛으로 구분한다
  slate: "bg-[color-mix(in_srgb,var(--blue-deep)_38%,white)] text-ink-fixed",
  "blue-soft": "bg-[color-mix(in_srgb,var(--blue)_55%,white)] text-ink-fixed",
  "green-soft": "bg-[color-mix(in_srgb,var(--green)_55%,white)] text-ink-fixed",
}

// height·width는 --u 단위 (모바일 1px, 데스크톱은 책장 높이에 비례)
export function Spine({ chapter, height, width, bands = 1, rotate = 0, className }: {
  chapter: Chapter
  height: number
  width: number
  bands?: 0 | 1 | 2
  rotate?: number
  className?: string
}) {
  const { t } = useLang()
  return (
    <button
      type="button"
      onClick={() => scrollToChapter(chapter.id)}
      className={cn(
        "relative flex min-w-11 shrink-0 origin-bottom-left items-center justify-center rounded-t-[0.1875rem] shadow-obj lg:min-w-0",
        "transition-transform duration-(--dur-base) ease-(--ease-out)",
        "hover:-translate-y-6 focus-visible:-translate-y-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        fill[chapter.spineColor],
        className,
      )}
      style={{ height: u(height), width: u(width), rotate: `${rotate}deg` }}
    >
      {Array.from({ length: bands }, (_, i) => (
        <span key={i} aria-hidden className="absolute inset-x-0 h-[0.1875rem] bg-current/35" style={{ top: u(8 + i * 6) }} />
      ))}
      {/* 라틴·한글 모두 옆으로 눕힌다 */}
      <span
        className="font-semibold leading-none [text-orientation:sideways] [writing-mode:vertical-rl]"
        style={{ fontSize: u(13), paddingTop: u(16) }}
      >
        <span className="me-2 font-num" style={{ fontSize: u(11) }}>{chapter.label}</span>
        {t(chapter.title)}
      </span>
    </button>
  )
}
