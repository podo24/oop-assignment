import { cover } from "@/content/cover"
import { profile } from "@/content/profile"
import { useLang } from "@/lib/i18n"
import { objectColors as c } from "@/lib/objectColors"
import { open } from "@/lib/useHashRoute"
import { scrollToChapter } from "@/lib/scroll"
import { cn } from "@/lib/utils"

const goto = (to: { chapter: string; id?: string }) => (to.id ? open(to.chapter, to.id) : scrollToChapter(to.chapter))

// 분필 글씨: 가장자리를 아주 약하게 거칠린다
function ChalkFilter() {
  return (
    <svg aria-hidden width={0} height={0} className="absolute">
      <filter id="podo-chalk" x="-2%" y="-2%" width="104%" height="104%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={1.6} />
      </filter>
    </svg>
  )
}

// 표지 칠판 "오늘의 수업" (D71). 역할 한 줄과 하이라이트 3개를 분필로 쓴다. 실물 오브제라 낮/밤 같은 색.
// 위치·기울기는 부모가 className으로 정한다.
export function CoverChalkboard({ className }: { className?: string }) {
  const { t } = useLang()
  const link = "flex w-full items-center gap-2 rounded-sm py-0.5 text-left hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F2E9]"
  return (
    // 흔들림은 안쪽 요소만 받는다: hover를 받는 바깥 요소가 움직이면 포인터가 벗어나 애니메이션이 반복 재시작된다.
    <div className={cn("group/board relative", className)}>
      <ChalkFilter />
      <div className="origin-bottom motion-safe:group-hover/board:animate-[chalk-shake_600ms_ease-in-out] motion-safe:group-focus-within/board:animate-[chalk-shake_600ms_ease-in-out]">
      <section aria-label={t(cover.lesson)} className="relative border-[0.75rem] shadow-obj" style={{ borderColor: c.boardWood, background: c.boardFace }}>
        {/* 프레임 안쪽 그늘 */}
        <span aria-hidden className="pointer-events-none absolute inset-0 shadow-[inset_0_2px_5px_rgb(0_0_0/.35)]" />
        {/* 지운 자국: 분필 가루가 번진 얼룩 */}
        <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgb(255_255_255/.07),transparent_55%)]" />
        <div className="relative px-4 pb-3 pt-3 font-hand [filter:url(#podo-chalk)]">
          <p className="text-[1.125rem] leading-none" style={{ color: c.chalkSub }}>{t(cover.lesson)}</p>
          <p className="mt-1.5 text-balance text-[1.5rem] leading-[1.1]" style={{ color: c.cream }}>{t(profile.role)}</p>
          <hr className="my-2 border-t-2 border-dashed opacity-60" style={{ borderColor: c.cream }} />
          <ol className="space-y-0.5 text-pretty text-[1.25rem] leading-tight" style={{ color: c.cream }}>
            {profile.highlights.map((h, i) => (
              <li key={i}>
                <button type="button" onClick={() => goto(h.to)} className={link}>
                  <span aria-hidden className="grid size-[1.375rem] shrink-0 place-items-center rounded-full border-[1.5px] text-[0.9375rem] leading-none" style={{ borderColor: c.cream }}>{i + 1}</span>
                  <span>{t(h.label)}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>
      {/* 받침대: 분필 둘과 지우개 */}
      <div aria-hidden className="relative -mx-2 flex h-3 items-start gap-2 border-t border-black/25 px-5 shadow-obj" style={{ background: c.boardWood }}>
        <i className="mt-[-0.125rem] ml-auto block h-1.5 w-7 rotate-[-4deg] rounded-full" style={{ background: "#FFFFFF" }} />
        <i className="mt-[-0.125rem] block h-1.5 w-6 rotate-[3deg] rounded-full" style={{ background: c.chalkYellow }} />
        <i className="mt-[-0.375rem] block h-2.5 w-9 rounded-[0.125rem] border-b-[0.25rem]" style={{ background: c.gold, borderColor: c.muted }} />
      </div>
      </div>
    </div>
  )
}
