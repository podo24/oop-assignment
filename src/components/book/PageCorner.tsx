import { chapters } from "@/content/chapters"
import { cover } from "@/content/cover"
import { useLang } from "@/lib/i18n"
import { scrollToChapter } from "@/lib/scroll"

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

// 표지 우하단 접힌 모서리 = 다음 장으로. 아래 가운데 "PROLOGUE ↓"도 같은 동작.
export function PageCorner() {
  const { t } = useLang()
  const next = () => scrollToChapter(chapters[0].id)
  return (
    <>
      {/* 이름은 보이는 손글씨("넘기기")로 시작하고 뒤에 목적지를 붙인다 (음성 조작으로 보이는 글자를 불러도 눌린다) */}
      <button
        type="button"
        onClick={next}
        className={`group absolute bottom-0 right-0 z-10 flex items-end gap-1 ${focusRing}`}
      >
        <span className="mb-3 font-hand text-[1.5rem] leading-none text-blue-deep">
          {t(cover.nextNote)}
          <span aria-hidden>{" →"}</span>
          <span className="sr-only">: {t(cover.nextAria)}</span>
        </span>
        {/* 접힌 면(--wood)과 그 아래 드러난 다음 장. 접힘 정도는 scale로 표현 (64 → 80px) */}
        <span
          aria-hidden
          className="block size-16 origin-bottom-right transition-transform duration-(--dur-base) ease-(--ease-out) group-hover:scale-125 group-focus-visible:scale-125 bg-[linear-gradient(to_bottom_right,transparent_30%,rgb(30_42_68/.18)_50%,transparent_50%),linear-gradient(to_bottom_right,var(--wood)_50%,var(--paper-2)_50%)]"
        />
      </button>
      {/* 모바일은 모서리의 "넘기기 →"와 겹치지 않게 본문 왼쪽 끝에 맞춘다 */}
      <button
        type="button"
        onClick={next}
        className={`absolute bottom-3 left-[calc((100%-var(--frame-w))/2-0.75rem)] z-10 min-h-11 px-3 lg:left-1/2 lg:-translate-x-1/2 font-mono text-[0.6875rem] tracking-[0.14em] text-sub ${focusRing}`}
      >
        {`${t(chapters[0].place).toUpperCase()} ↓`}
      </button>
    </>
  )
}
