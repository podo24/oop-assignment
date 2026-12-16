import { useEffect, useRef, useState, type ReactNode } from "react"
import authorSrc from "@/assets/photos/author.webp"
import { ChapterHeader } from "@/components/book/ChapterHeader"
import { Sticker } from "@/components/book/Sticker"
import { chapters, numberOf } from "@/content/chapters"
import { colophonUi as ui } from "@/content/contact"
import { cover } from "@/content/cover"
import { profile } from "@/content/profile"
import { useLang } from "@/lib/i18n"
import { scrollToChapter } from "@/lib/scroll"
import { siteConfig } from "@/site.config"

const chapter = chapters.find((c) => c.id === "contact")!
const index = numberOf(chapter)
const { emails, github, links } = siteConfig.contact
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    // 이름표 칸은 가장 긴 이름표("How it was made")가 한 줄에 들어가는 폭
    <div className="grid grid-cols-[6.5rem_1fr] gap-x-4 border-t border-line py-2.5">
      <dt className="text-sub">{label}</dt>
      <dd className="min-w-0 text-pretty break-words">{children}</dd>
    </div>
  )
}

// 복사 알림: 주소 글자 끝 위쪽에 손글씨 "복사됨"을 쓰고, 이어서 빨간 연필로 체크(✓)를 긋는다. 바탕 없이 종이 위에 바로 쓴다.
// 주소 끝 바로 앞에서 시작해 오른쪽 위로 뻗는다 (모바일 390px에서도 화면 안: 주소가 짧고 표시가 작다).
// 글씨 → 체크 순서로 나타나고, 2초 끝에 옅어진다 (타이머와 같은 길이). 움직임 줄이기 설정이면 그냥 보였다가 사라진다
// 복사에 실패하면 체크 없이 "복사 못 함"만 쓴다
function CopiedTag({ label, ok }: { label: string; ok: boolean }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute bottom-[65%] left-full flex -translate-x-2.5 -rotate-6 items-end whitespace-nowrap text-[#C2453B] no-underline animate-[copied-fade_2s_linear_both] motion-reduce:animate-none dark:text-[#F0958A]"
    >
      <span className="font-hand text-[1.125rem] leading-[0.8] animate-[copied-word_220ms_ease-out_both] motion-reduce:animate-none">{label}</span>
      {/* 글씨 바로 오른쪽, 글씨보다 조금 위에 긋는다 */}
      {ok && <svg viewBox="0 0 28 24" className="ml-0.5 mb-1 h-4 w-[1.1875rem] shrink-0 overflow-visible" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* 연필 자국: 한 획 위에 살짝 어긋난 옅은 획을 겹쳐 흑연 결처럼 */}
        <path d="M3 13.5c1.6 1.4 3.4 3.6 5.2 6.6C11.4 13 16.4 6.6 25.5 2" pathLength={1} strokeDasharray={1} strokeWidth={2.4} className="animate-[check-draw_360ms_200ms_ease-out_both] motion-reduce:animate-none" />
        <path d="M3.6 13.1c1.6 1.5 3.3 3.5 4.9 6.3C11.8 12.6 16.6 6.4 25.2 2.6" pathLength={1} strokeDasharray={1} strokeWidth={1.1} opacity={0.45} className="animate-[check-draw_360ms_240ms_ease-out_both] motion-reduce:animate-none" />
      </svg>}
    </span>
  )
}

export function ContactChapter() {
  const { t } = useLang()
  const [copied, setCopied] = useState<{ address: string; ok: boolean } | null>(null)
  // 스크린 리더 알림 (화면의 손글씨는 aria-hidden). 같은 문구가 이어지면 VoiceOver가 건너뛰므로 끝에 줄바꿈 없는 공백을 붙여 다르게 만든다
  const [status, setStatus] = useState("")
  const lastStatus = useRef("")
  // 같은 주소를 다시 눌러도 알림 애니메이션이 처음부터 다시 돌게 key로 쓴다
  const [copiedAt, setCopiedAt] = useState(0)
  // 도장은 2초 뒤에 사라진다 (다른 주소를 누르면 타이머가 새로 시작된다)
  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => {
      setCopied(null)
      setStatus("")
    }, 2000)
    return () => clearTimeout(id)
  }, [copied, copiedAt])

  const report = (address: string, ok: boolean) => {
    setCopied({ address, ok })
    setCopiedAt((n) => n + 1)
    let message = t(ok ? ui.copied : ui.copyFailed)
    if (message === lastStatus.current) message += "\u00a0"
    lastStatus.current = message
    // 비웠다가 다음 프레임에 채워야 다시 누를 때도 알린다
    setStatus("")
    requestAnimationFrame(() => setStatus(message))
  }

  const copy = async (address: string) => {
    try {
      await navigator.clipboard.writeText(address)
    } catch {
      // 클립보드를 쓸 수 없으면 실패를 보여 주고 메일 앱으로 연다
      report(address, false)
      location.assign(`mailto:${address}`)
      return
    }
    report(address, true)
  }

  return (
    <section id="contact" className="mx-auto w-(--frame-w) lg:pb-20 lg:pt-(--head-h)">
      <div className="flex flex-col justify-end pb-3 pt-20 lg:h-(--chapter-head-h) lg:py-[calc(0.75rem*var(--chapter-zoom))]">
        <ChapterHeader compact chapter={chapter} index={index} overline={ui.overline} note={t(ui.note)} />
      </div>

      <div className="mt-4 grid gap-10 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] md:gap-14">
        {/* 저자 소개: 덮인 양장본(book-cover). 표지는 색인 카드와 같은 종이라 밤 팔레트를 따르고, 사진·스티커만 실물이라 밤엔 밝기만 낮춘다 */}
        <aside className="book-cover relative mb-6 self-start rounded-[3px] bg-paper p-6 pb-8 pl-9 text-ink dark:bg-paper-2 md:mb-0">
          <span aria-hidden className="book-fore" />
          <span aria-hidden className="book-foot" />
          <span aria-hidden className="book-ribbon" />
          <img src={authorSrc} alt={t(ui.photoAlt)} width={400} height={514} loading="lazy" className="mx-auto aspect-[4/5] max-h-[40vh] h-[min(36vh,18rem)] w-auto max-w-full rounded-sm object-cover shadow-obj dark:brightness-90" />
          <Sticker alt={t(cover.stickerAlt)} className="absolute right-1.5 top-1.5 w-14 dark:brightness-90 md:-right-3 md:-top-5 md:w-16" />
          <p className="mt-5 font-semibold">{t(ui.author(profile.name.ko, profile.name.en))}</p>
          <p className="mt-1 text-balance text-[0.9375rem] text-sub">{t(profile.tagline)}</p>
          <ul className="mt-4 space-y-1.5 text-[0.9375rem] leading-snug">
            {profile.bio.map((b) => (
              <li key={b.en} className="text-balance">{t(b)}</li>
            ))}
          </ul>
        </aside>

        {/* 판권 정보 */}
        <div className="relative md:self-center">
          <dl className="text-[0.8125rem] leading-relaxed">
            <Row label={t(ui.rows.title)}>{ui.bookTitle}</Row>
            <Row label={t(ui.rows.edition)}>{t(profile.edition)}</Row>
            <Row label={t(ui.rows.author)}>{t(profile.name)}</Row>
            {github && (
              <Row label={t(ui.rows.publisher)}>
                <a href={`https://github.com/${github}`} target="_blank" rel="noopener noreferrer" className={`text-blue-deep underline underline-offset-2 ${focus}`}>
                  GitHub · {github}
                </a>
              </Row>
            )}
            {emails.length > 0 && (
              <Row label={t(ui.rows.contact)}>
                {/* 이름표 칸은 가장 긴 이름표("Personal")에 맞추고, 주소는 줄마다 같은 자리에서 시작한다 */}
                <ul className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
                  {emails.map((m) => (
                    <li key={m.address} className="relative col-span-2 grid grid-cols-subgrid">
                      <button
                        type="button"
                        onClick={() => copy(m.address)}
                        aria-label={`${t(m.label)} ${m.address}, ${t(ui.copyHint)}`}
                        className={`col-span-2 grid grid-cols-subgrid items-center text-left pointer-coarse:min-h-11 ${focus}`}
                      >
                        <span className="whitespace-nowrap text-sub">{t(m.label)}</span>
                        <span className="min-w-0">
                          {/* 복사 알림은 주소 글자 끝의 오른쪽 위에 붙는다 (inline-block이라 주소 폭만큼만 차지) */}
                          <span className="relative inline-block max-w-full break-all underline decoration-blue decoration-2 underline-offset-4">
                            {m.address}
                            {copied?.address === m.address && <CopiedTag key={copiedAt} ok={copied.ok} label={t(copied.ok ? ui.copied : ui.copyFailed)} />}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <span role="status" className="sr-only">{status}</span>
              </Row>
            )}
            {links.length > 0 && (
              <Row label={t(ui.rows.links)}>
                {links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={`mr-3 text-blue-deep underline underline-offset-2 ${focus}`}>{l.label}</a>
                ))}
              </Row>
            )}
            <Row label={t(ui.rows.fonts)}>{ui.fonts.map((f) => <span key={f} className="block">{f}</span>)}</Row>
            <Row label={t(ui.rows.print)}>{ui.print}</Row>
            {siteConfig.colophon.showAiCredit && <Row label={t(ui.rows.made)}><span className="whitespace-pre-line">{t(ui.aiCredit)}</span></Row>}
          </dl>
        </div>
      </div>

      <p className="mt-8 border-t border-ink pt-4 text-right font-num text-[0.75rem] text-sub">© 2026 Lee Jeongbin</p>
      <p className="mt-10 text-center font-serif text-[3.5rem] italic leading-none">{ui.end}</p>
      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={() => scrollToChapter("cover")}
          className={`min-h-11 px-4 font-hand text-[1.5rem] text-blue-deep ${focus}`}
        >
          {t(ui.back)}
        </button>
      </div>
    </section>
  )
}
