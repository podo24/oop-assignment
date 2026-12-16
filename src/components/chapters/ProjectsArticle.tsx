import { ExternalLink } from "lucide-react"
import { Rich } from "@/components/book/Rich"
import { periodOf, projectsUi, type Project } from "@/content/projects"
import { useLang } from "@/lib/i18n"
import { open } from "@/lib/useHashRoute"
import { cn, hasHangul, serifOr } from "@/lib/utils"

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
const pill = cn("relative inline-flex h-10 items-center gap-1.5 rounded-full border border-ink/40 px-4 text-[0.8125rem] font-medium text-ink transition-colors duration-(--dur-fast) hover:bg-ink hover:text-paper", focus)

// 기사 맨 아래 버튼. 모바일은 오브제 뒤에 따로 놓고(맨 마지막), "실제로 돌아가는 모습"이 "기사 전체 읽기" 바로 왼쪽(좁으면 위)에 온다.
export function ArticleActions({ p, spread }: { p: Project; spread: boolean }) {
  const { t } = useLang()
  // 기사마다 같은 버튼이 반복되므로, 보이는 글자 뒤에 기사 제목을 숨겨 붙여 스크린 리더가 구별하게 한다
  const which = <span className="sr-only">: {t(p.title)}</span>
  const more = (
    <button
      type="button"
      data-detail={`projects/${p.id}`}
      onClick={() => open("projects", p.id)}
      className={cn("relative h-10 rounded-full bg-ink px-5 text-[0.8125rem] font-medium text-paper", focus)}
    >
      {t(projectsUi.readMore)}
      {which}
      <span aria-hidden>{" →"}</span>
    </button>
  )
  const evidence = p.evidence && (
    <button type="button" data-detail={`projects/${p.id}`} onClick={() => open("projects", p.id)} className={pill}>
      {t(projectsUi.evidenceBtn)}
      {which}
    </button>
  )
  return (
    <div className={cn("flex flex-wrap items-center gap-2", spread ? "mt-auto shrink-0 pt-3" : "justify-end")}>
      {spread ? more : evidence}
      {spread ? evidence : more}
      {spread && p.links?.map((l) => (
        <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={pill}>
          {t(l.label)}
          <ExternalLink aria-hidden className="size-3.5" />
        </a>
      ))}
    </div>
  )
}

// 펼침면 왼쪽 페이지(기사). spread면 600×720 캔버스 안의 한 장.
// 아니면 모바일 흐름: 묶음(제목 블록 / 본문 / stats)을 조각으로 돌려주고, 묶음 사이 간격은 부모의 gap이 정한다.
export function ArticlePage({ p, spread }: { p: Project; spread: boolean }) {
  const { lang, t } = useLang()
  const title = t(p.title)
  const quote = p.quote && t(p.quote.text)
  const meta = [periodOf(p, lang), t(p.meta.kind), p.meta.role && t(p.meta.role)].filter(Boolean)
  const heading = (
    <div>
      <p className="flex items-center gap-3 font-num text-[0.6875rem] uppercase tracking-[0.14em] text-sub">
        {p.feature}
        {p.status && (
          <span className="inline-flex items-center gap-1.5 text-green-deep">
            <i aria-hidden className="size-1.5 rounded-full bg-green-deep" />
            {projectsUi.inProgress}
          </span>
        )}
      </p>
      <h3 className={cn("mt-2 leading-[1.08]", hasHangul(title) ? "font-semibold tracking-[-0.02em]" : "font-serif italic", spread ? (hasHangul(title) ? "text-[2.125rem]" : "text-[3.25rem]") : hasHangul(title) ? "text-[1.5rem]" : "text-[2.25rem]")}>
        {title}
      </h3>
      <p className={cn("mt-3 leading-[1.5]", spread ? "text-[1.0625rem]" : "text-[0.9375rem]")}>{t(p.deck)}</p>

      <p className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-num text-[0.6875rem] text-blue-deep">
        {meta.map((m, i) => (
          <span key={i} className="inline-flex items-center gap-2">
            {i > 0 && <span aria-hidden className="text-sub">·</span>}
            {m}
          </span>
        ))}
      </p>
      <ul aria-label={t(projectsUi.stackLabel)} className="mt-2.5 flex flex-wrap gap-1.5">
        {p.meta.stack.map((s) => (
          <li key={s} className="rounded-full border border-sub/50 px-2.5 py-0.5 font-mono text-[0.6875rem]">{s}</li>
        ))}
      </ul>
    </div>
  )
  const stats = p.stats && (
    <dl className={cn("grid shrink-0 grid-cols-[repeat(3,minmax(min-content,1fr))] border-y border-sub/40", spread && "mt-3")}>
      {p.stats.map((s, i) => (
        <div key={i} className={cn("py-2 pl-3 first:pl-0", i > 0 && "border-l border-sub/40")}>
          <dd className={cn(serifOr(s.value), "whitespace-nowrap text-[1.875rem] leading-none")}>{s.value}</dd>
          <dt className="mt-1 text-[0.6875rem] leading-tight text-sub">{t(s.label)}</dt>
        </div>
      ))}
    </dl>
  )

  if (!spread) {
    // 모바일은 첫 절만. 나머지·인용은 "기사 전체 읽기" 시트에서 (D70)
    const s = p.sections[0]
    return (
      <>
        {heading}
        <section>
          <h4 className="text-[1rem] font-semibold">{t(s.heading)}</h4>
          <p className="mt-1 line-clamp-3 text-pretty text-[0.9375rem] leading-[1.6]"><Rich text={t(s.body)} /></p>
        </section>
        {stats}
      </>
    )
  }

  return (
    <div className="flex h-full flex-col px-11 pb-9 pt-10">
      {heading}
      <div className="mt-5 min-h-0 overflow-y-auto overscroll-contain pr-2 [scrollbar-color:color-mix(in_srgb,var(--blue-deep)_70%,transparent)_transparent]">
        <div className="flex flex-col gap-3.5">
          {p.sections.slice(0, 2).map((s, i) => (
            <section key={i}>
              <h4 className="text-[0.9375rem] font-semibold">{t(s.heading)}</h4>
              <p className="mt-1 text-pretty text-[0.8125rem] leading-[1.6]"><Rich text={t(s.body)} /></p>
            </section>
          ))}
        </div>
        {quote && (
          <blockquote className="relative mt-4 border-l-2 border-blue-deep pl-3.5">
            <p className={cn("leading-snug", hasHangul(quote) ? "text-[0.9375rem] font-semibold tracking-[-0.01em]" : "font-serif text-[1.125rem] italic")}>
              <span aria-hidden className="mr-0.5 font-serif text-[1.5rem] leading-none text-blue-deep">“</span>
              {quote}
              {/* 닫는 따옴표: 앞 글자와 사이에 공백이 없어 따로 다음 줄로 떨어지지 않는다 */}
              <span aria-hidden className="ml-0.5 font-serif text-[1.5rem] leading-none text-blue-deep">”</span>
            </p>
            <footer className="mt-1 text-[0.75rem] text-sub">— {t(p.quote!.source)}</footer>
          </blockquote>
        )}
      </div>
      {stats}
      <ArticleActions p={p} spread />
    </div>
  )
}
