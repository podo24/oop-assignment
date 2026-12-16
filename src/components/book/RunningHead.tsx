import { Lamp } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { chapters } from "@/content/chapters"
import { cover } from "@/content/cover"
import type { L } from "@/content/types"
import { useLang } from "@/lib/i18n"
import { useTheme } from "@/lib/theme"
import { cn } from "@/lib/utils"

const places: Record<string, { place: L; page: number }> = { cover: { place: cover.place, page: 0 }, ...Object.fromEntries(chapters.map((c) => [c.id, c])) }
const ids = Object.keys(places)

// min-w-32(128px) = 가장 긴 라벨 "English Edition"(125px)이 들어가는 폭. 언어를 바꿔도 폭이 변하지 않는다.
const pill = "h-9 min-w-11 rounded-full border-ink/40 bg-paper-2 px-3 text-sm sm:h-11 sm:min-w-32 sm:px-4 font-medium text-ink hover:bg-paper-2 dark:border-ink/40 dark:bg-paper-2 dark:hover:bg-paper-2"

// 책 머리글: 현재 챕터와 (장식) 페이지 번호, 언어·독서등 토글
export function RunningHead() {
  const { lang, setLang, t } = useLang()
  const { theme, toggle } = useTheme()
  const other = lang === "ko" ? "en" : "ko"
  const [active, setActive] = useState("cover")
  const [scrolled, setScrolled] = useState(false)
  const top = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // 화면 높이 45% 지점의 얇은 띠를 지나는 섹션이 현재 위치
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive((e.target as HTMLElement).dataset.chapter ?? e.target.id)),
      { rootMargin: "-45% 0px -54% 0px" },
    )
    ids.forEach((id) => {
      const el = document.querySelector(`[data-chapter="${id}"]`) ?? document.getElementById(id)
      if (el) io.observe(el)
    })
    // 페이지 맨 위 9px 띠가 화면에서 벗어나면 스크롤된 상태. 스크롤 이벤트를 듣지 않고, 상태가 바뀔 때만 알림을 받는다
    const topIo = new IntersectionObserver(([e]) => setScrolled(!e.isIntersecting))
    topIo.observe(top.current!)
    return () => {
      io.disconnect()
      topIo.disconnect()
    }
  }, [])

  const here = places[active]
  return (
    <>
    <div ref={top} aria-hidden className="pointer-events-none absolute left-0 top-0 h-[9px] w-px" />
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b border-transparent transition-colors duration-(--dur-base)",
        // 반투명이면 스크롤할 때 뒤의 글·오브제가 "Podo" 밑으로 비친다. 모바일과 같이 불투명하게
        scrolled && "border-sub/30 bg-paper",
      )}
    >
      {/* 표지에서는 표지 폭(--cover-w)에 맞춰 좌우 끝을 맞춘다 */}
      <div className={cn("mx-auto flex h-(--head-h) w-(--frame-w) items-center gap-4 transition-[width] duration-(--dur-base) ease-(--ease-out)", active === "cover" && "lg:w-(--cover-w)")}>
        <p className="flex items-center gap-2 whitespace-nowrap">
          <span className="font-serif text-[1.5rem] italic">Podo</span>
          <span lang="en" className="hidden text-[0.6875rem] tracking-[0.14em] text-sub sm:inline">{t(cover.headTagline)}</span>
        </p>
        <span aria-hidden className="hidden h-px flex-1 bg-sub/40 sm:block" />
        <p lang="en" className="hidden whitespace-nowrap font-num text-[0.6875rem] tracking-[0.14em] text-sub sm:block">
          {t(here.place)} · p.{here.page}
        </p>
        <div className="ml-auto flex gap-2 sm:ml-0">
          <Button variant="outline" className={pill} lang={other} onClick={() => setLang(other)}>
            {/* 모바일은 "EN"만 보이므로 이름도 "EN"으로 시작해야 음성 조작으로 부를 수 있다 (이름: "EN English Edition") */}
            <span className="font-num text-[0.8125rem] sm:hidden">{other.toUpperCase()}</span>
            <span className="max-sm:sr-only">{cover.langLabel[other]}</span>
          </Button>
          <Button variant="outline" className={pill} onClick={toggle}>
            <span className="max-sm:sr-only">{t(theme === "dark" ? cover.themeToLight : cover.themeToDark)}</span>
            <Lamp aria-hidden className="size-5 sm:hidden" />
          </Button>
        </div>
      </div>
    </header>
    </>
  )
}
