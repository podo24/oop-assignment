import { ExternalLink } from "lucide-react"
import { DetailSheet } from "@/components/book/DetailSheet"
import { Rich } from "@/components/book/Rich"
import { Section } from "@/components/chapters/WorkSheet"
import { chapters } from "@/content/chapters"
import { periodOf, projectById, projectsUi, type Project } from "@/content/projects"
import { useLang } from "@/lib/i18n"
import { close, useHashRoute } from "@/lib/useHashRoute"
import { useLast } from "@/lib/useLast"
import { cn, hasHangul, serifOr } from "@/lib/utils"

const page = chapters.find((c) => c.id === "projects")!.page

// 실제 출력 그대로. 타이핑 없이 한 번에 보이고, 긴 줄은 줄바꿈한다. 숫자는 Mono의 0이 8로 보이지 않게 Pretendard(D51).
function Terminal({ text }: { text: string }) {
  return (
    <div className="obj-light overflow-hidden rounded-lg bg-ink text-paper shadow-obj">
      <div aria-hidden className="flex items-center gap-1.5 border-b border-paper/25 px-3 py-2">
        {[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full bg-paper/40" />)}
      </div>
      <pre className="overflow-x-auto whitespace-pre-wrap break-words p-4 font-mono text-[0.75rem] leading-[1.7]">
        {text.split("\n").map((l, i) => (
          <span key={i} className={l.startsWith("$") ? "block font-bold" : "block"}>
            {l.split(/([0-9]+)/).map((part, j) => (j % 2 ? <span key={j} className="font-num">{part}</span> : part))}
          </span>
        ))}
      </pre>
    </div>
  )
}

function Body({ p }: { p: Project }) {
  const { t } = useLang()
  const quote = p.quote && t(p.quote.text)
  return (
    <>
      {p.evidence && (
        <section aria-label={t(projectsUi.evidenceLabel)} className="mb-8">
          {p.evidence.map((e, i) => (
            <figure key={i} className="mt-3 first:mt-0">
              {e.kind === "terminal" && <Terminal text={e.text ?? ""} />}
              {e.kind === "image" && <img src={e.src} alt={t(e.caption)} width={e.w} height={e.h} decoding="async" className="w-full rounded-lg" />}
              {e.kind === "video" && <video src={e.src} controls className="w-full rounded-lg" aria-label={t(e.caption)} />}
              <figcaption className="mt-2 text-[0.8125rem] text-sub">{t(e.caption)}</figcaption>
            </figure>
          ))}
        </section>
      )}
      <p className="font-mono text-[0.8125rem] text-sub">{[t(p.meta.kind), p.meta.role && t(p.meta.role)].filter(Boolean).join(" · ")}</p>
      <ul aria-label={t(projectsUi.stackLabel)} className="mt-3 flex flex-wrap gap-2">
        {p.meta.stack.map((s) => <li key={s} className="rounded-full border border-sub/50 px-3 py-1 font-mono text-xs">{s}</li>)}
      </ul>
      {p.sections.map((s, i) => (
        <Section key={i} title={t(s.heading)}>
          <p><Rich text={t(s.body)} /></p>
        </Section>
      ))}
      {quote && (
        <blockquote className="mt-8 border-l-2 border-blue-deep pl-4">
          <p className={hasHangul(quote) ? "font-semibold tracking-[-0.01em]" : "font-serif text-[1.25rem] italic"}>“{quote}”</p>
          <footer className="mt-1 text-[0.8125rem] text-sub">— {t(p.quote!.source)}</footer>
        </blockquote>
      )}
      {p.stats && (
        <dl className="mt-8 grid grid-cols-[repeat(3,minmax(min-content,1fr))] border-y border-sub/40">
          {p.stats.map((s, i) => (
            <div key={i} className={i ? "border-l border-sub/40 py-3 pl-3" : "py-3"}>
              <dd className={cn(serifOr(s.value), "whitespace-nowrap text-[2rem] leading-none")}>{s.value}</dd>
              <dt className="mt-1 text-[0.75rem] leading-tight text-sub">{t(s.label)}</dt>
            </div>
          ))}
        </dl>
      )}
      {p.links && (
        <ul aria-label={t(projectsUi.linksLabel)} className="mt-8 flex flex-wrap gap-2">
          {p.links.map((l) => (
            <li key={l.href}>
              <a href={l.href} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-1.5 rounded-full border border-ink/40 px-5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                {t(l.label)}
                <ExternalLink aria-hidden className="size-4" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

// #/projects/<id>
export function ProjectsSheet() {
  const { lang, t } = useLang()
  const route = useHashRoute()
  const current = route?.chapter === "projects" ? projectById(route.id) : undefined
  const shown = useLast(current)
  if (!shown) return null
  return (
    <DetailSheet
      open={!!current}
      onClose={close}
      returnTo={`projects/${shown.id}`}
      overline={`${shown.feature} · ${t(projectsUi.sheetOverline)}`}
      title={t(shown.title)}
      subtitle={t(shown.deck)}
      period={periodOf(shown, lang)}
      page={page}
    >
      <Body p={shown} />
    </DetailSheet>
  )
}
