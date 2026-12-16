import type { ReactNode } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { X } from "lucide-react"
import { ui } from "@/content/ui"
import { useLang } from "@/lib/i18n"
import { inherit, lastOpener, sheetOpen } from "@/lib/useHashRoute"
import { cn, hasHangul } from "@/lib/utils"

// 상세 시트: 데스크톱은 오른쪽 사이드, 모바일은 바텀 시트. 종이 한 장처럼 보이게 한다.
// 닫히면 포커스는 시트를 연 컨트롤로, 그게 사라졌으면 [data-detail="챕터/id"] 오브제로 돌아간다.
export function DetailSheet({ open, onClose, returnTo, overline, title, subtitle, period, page, children }: {
  open: boolean
  onClose: () => void
  returnTo: string
  overline: string
  title: string
  subtitle?: string
  period?: string
  page: number
  children: ReactNode
}) {
  const { t } = useLang()
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-ink/30 transition-opacity duration-(--dur-slow) ease-(--ease-out) data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          finalFocus={() => {
            const obj = document.querySelector<HTMLElement>(`[data-detail="${returnTo}"]`)
            // 시트 안 링크로 다른 시트로 넘어가는 중이면 포커스는 새 시트가 가져간다
            if (sheetOpen()) {
              inherit(obj)
              return false
            }
            // 칠판 칩·색인 링크처럼 오브제 밖에서 열었어도 화면 밖 오브제가 아니라 누른 자리로 돌아온다.
            // 연 컨트롤이 없으면(직접 진입) 오브제로 가고, 화면 밖이면 포커스가 보이게 데려온다.
            const el = lastOpener() ?? obj
            const r = el?.getBoundingClientRect()
            if (r && (r.bottom < 0 || r.top > innerHeight)) el!.scrollIntoView({ block: "center" })
            return el
          }}
          className={cn(
            "fixed z-[61] flex flex-col bg-paper-2 text-ink outline-none transition-transform duration-(--dur-slow) ease-(--ease-out)",
            // 모바일: 아래에서 올라오는 바텀 시트
            "inset-x-0 bottom-0 max-h-[88dvh] rounded-t-xl border-t border-sub/30 data-ending-style:translate-y-full data-starting-style:translate-y-full",
            // 데스크톱: 오른쪽에서 들어오는 사이드 시트
            "md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[min(35rem,92vw)] md:rounded-l-xl md:rounded-tr-none md:border-l md:border-t-0",
            "md:data-ending-style:translate-x-full md:data-ending-style:translate-y-0 md:data-starting-style:translate-x-full md:data-starting-style:translate-y-0",
          )}
        >
          <div aria-hidden className="mx-auto mt-2 h-1.5 w-10 shrink-0 rounded-full bg-sub/40 md:hidden" />
          <Dialog.Close
            aria-label={t(ui.close)}
            className="absolute right-3 top-3 grid size-11 place-items-center rounded-full text-sub hover:text-ink focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X aria-hidden className="size-5" />
          </Dialog.Close>

          {/* 페이지 번호는 본문 흐름의 맨 끝에 둔다 (본문을 가리지 않게). 바텀 시트는 홈 인디케이터 여백도 확보. */}
          <div className="min-h-0 overflow-y-auto overscroll-contain px-6 pt-6 md:px-10 md:pt-10">
            <p className="pr-12 text-[0.6875rem] uppercase tracking-[0.14em] text-sub">{overline}</p>
            <Dialog.Title className={cn("mt-3 pr-8 leading-tight", hasHangul(title) ? "text-[1.625rem] font-semibold tracking-[-0.02em]" : "font-serif text-[2.125rem]")}>{title}</Dialog.Title>
            {subtitle && <p className="mt-1 text-[1rem] text-sub">{subtitle}</p>}
            {period && <p className="mt-3 font-num text-[0.8125rem] text-blue-deep">{period}</p>}
            <div className="mt-6 text-[1rem] leading-[1.7]">{children}</div>
            <p aria-hidden className="pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-10 text-center font-num text-[0.6875rem] tracking-[0.14em] text-sub">— p.{page} —</p>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
