import { useEffect, useRef, useState } from "react"
import { prologueUi } from "@/content/prologue"
import { profile } from "@/content/profile"
import { useLang } from "@/lib/i18n"
import { cn } from "@/lib/utils"

type Msg = { id: number; who: "user" | "bot"; cmd: number }

function CassetteIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5 fill-none stroke-ink-fixed" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <circle cx="8.5" cy="11" r="2" />
      <circle cx="15.5" cy="11" r="2" />
      <path d="M7 16h10" />
    </svg>
  )
}

function CatArt() {
  const { t } = useLang()
  return (
    <svg role="img" aria-label={t(prologueUi.chat.cat.alt)} viewBox="0 0 96 80" className="h-20 w-24 fill-none stroke-white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M26 32c0-9 10-15 22-15s22 6 22 15c0 12-10 20-22 20s-22-8-22-20z" />
      <path d="M27 24L24 8l14 8M69 24l3-16-14 8" />
      <path d="M45 38h6l-3 3zM48 41v3M44 46c2 2 6 2 8 0M30 40l-14-3M30 44l-14 3M66 40l14-3M66 44l14 3" />
      <circle cx="39" cy="31" r="1.6" className="fill-white" />
      <circle cx="57" cy="31" r="1.6" className="fill-white" />
      <path d="M30 50c-8 6-10 18-6 26h48c4-8 2-20-6-26M72 74c14 2 16-14 8-18" />
    </svg>
  )
}

function BotReply({ cmd }: { cmd: number }) {
  const { t } = useLang()
  const c = prologueUi.chat
  if (cmd === 0) {
    return (
      <div className="mt-1 max-w-[20rem] rounded-[0.25rem] border-l-4 border-blue bg-white/10 p-3">
        <p className="font-semibold text-blue">{t(c.river.title)}</p>
        <p className="mt-0.5 text-sm text-white/90">{t(c.river.quote)}</p>
        <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {[[t(c.river.temp), "18.4°C"], ["pH", "7.2"], [t(c.river.place), t(c.river.placeValue)]].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs font-semibold text-white/60">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    )
  }
  if (cmd === 1) {
    return (
      <div className="mt-1 flex items-end gap-3">
        <CatArt />
        <p className="pb-2 text-lg">{t(c.cat.say)}</p>
      </div>
    )
  }
  return (
    <div className="mt-1 max-w-[20rem] rounded-[0.25rem] border-l-4 border-blue bg-white/10 p-3">
      <p>{t(c.quote.text)}</p>
      <p className="mt-1 text-sm text-white/60">{t(c.quote.source)}</p>
    </div>
  )
}

// 가짜 디스코드 채팅. 응답은 전부 고정 예시값이고 외부 API는 부르지 않는다.
export function PodoChat() {
  const { t } = useLang()
  const c = prologueUi.chat
  const [msgs, setMsgs] = useState<Msg[]>([])
  const seq = useRef(0)
  const timers = useRef<number[]>([])
  const log = useRef<HTMLDivElement>(null)

  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
  }, [msgs])

  const run = (cmd: number) => {
    setMsgs((m) => [...m, { id: seq.current++, who: "user", cmd }])
    timers.current.push(window.setTimeout(() => setMsgs((m) => [...m, { id: seq.current++, who: "bot", cmd }]), 600))
  }

  return (
    <div className="overflow-hidden rounded-xl bg-ink-fixed text-[0.9375rem] leading-snug text-white">
      <p className="border-b border-white/15 px-4 py-3 font-semibold">{t(c.channel)}</p>
      <div
        ref={log}
        role="log"
        tabIndex={0}
        aria-live="polite"
        aria-label={t(c.title)}
        className="h-[18.125rem] space-y-4 overflow-y-auto px-4 py-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue"
      >
        {msgs.length === 0 && <p className="text-sm text-white/60">{t(c.empty)}</p>}
        {msgs.map((m) => (
          <div key={m.id} className="flex gap-3">
            <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold text-ink-fixed", m.who === "bot" ? "bg-green" : "bg-blue")}>
              {m.who === "bot" ? <CassetteIcon /> : profile.nickname[0]}
            </span>
            <div className="min-w-0">
              <p className="font-semibold">
                <span className={m.who === "bot" ? "text-green" : ""}>{m.who === "bot" ? c.bot : profile.nickname}</span>
                {m.who === "bot" && <span className="ml-2 rounded-[0.1875rem] bg-blue px-1 py-0.5 align-middle text-[0.625rem] font-bold text-ink-fixed">BOT</span>}
              </p>
              {m.who === "user" ? <p>{c.commands[m.cmd]}</p> : <BotReply cmd={m.cmd} />}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 border-t border-white/15 px-4 py-3">
        {c.commands.map((cmd, i) => (
          <button
            key={cmd}
            type="button"
            onClick={() => run(i)}
            className="h-11 rounded-full bg-blue px-4 font-mono text-sm font-semibold text-ink-fixed transition-colors duration-(--dur-fast) hover:bg-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {cmd}
          </button>
        ))}
      </div>
      <p className="px-4 pb-3 text-[0.6875rem] text-white/60">{t(c.sample)}</p>
    </div>
  )
}
