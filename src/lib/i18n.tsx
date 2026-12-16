import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import type { L, Lang } from "@/content/types"

type LangCtx = { lang: Lang; setLang: (l: Lang) => void; t: (v: L) => string }
const LangContext = createContext<LangCtx | null>(null)

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem("lang")
    if (saved === "ko" || saved === "en") return saved
  } catch {
    /* storage unavailable */
  }
  return navigator.language.startsWith("ko") ? "ko" : "en"
}

// fixed: 저장값·브라우저 언어를 무시하고 이 언어로 고정한다 (?og=1 캡처 카드용)
export function LangProvider({ children, fixed }: { children: ReactNode; fixed?: Lang }) {
  const [lang, setLang] = useState<Lang>(() => fixed ?? initialLang())

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  // 사용자가 직접 바꿨을 때만 저장한다 (고르지 않았다면 브라우저 언어를 계속 따른다)
  const choose = (l: Lang) => {
    setLang(l)
    try {
      localStorage.setItem("lang", l)
    } catch {
      /* storage unavailable */
    }
  }

  return <LangContext value={{ lang, setLang: choose, t: (v) => noWidow(v[lang]) }}>{children}</LangContext>
}

// 긴 문장(40자 이상)은 마지막 두 단어를 줄 안 바뀌는 공백(\u00a0)으로 붙여, 마지막 줄에 한 단어('C.', '봤습니다.')만 남지 않게 한다.
// CSS text-wrap: pretty는 두 줄짜리 문단에선 이걸 해 주지 않는다. 짧은 이름표·칩·제목은 건드리지 않는다
const noWidow = (s: string) => (s.length < 40 ? s : s.replace(/ (\S{1,16})$/, "\u00a0$1"))

// oxlint-disable-next-line react/only-export-components
export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error("useLang must be used inside LangProvider")
  return ctx
}
