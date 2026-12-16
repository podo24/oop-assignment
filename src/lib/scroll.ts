import { useSyncExternalStore } from "react"
import { chapterReady } from "@/lib/lazyChapters"

// 목차로 도착한 챕터. 그 챕터의 1회성 애니메이션(학년표·터미널 등)은 재생하지 않고 완료 상태로 보여 준다.
let jumped: string | null = null
const subs = new Set<() => void>()
const subscribe = (cb: () => void) => (subs.add(cb), () => void subs.delete(cb))
export const useJumpedChapter = () => useSyncExternalStore(subscribe, () => jumped)

const cssPx = (name: string) => {
  const probe = Object.assign(document.createElement("div"), { style: `position:absolute;height:var(${name})` })
  document.body.append(probe)
  const px = probe.offsetHeight
  probe.remove()
  return px
}

// 챕터로 이동한다. 데스크톱 장면은 휴식 지점(모든 오브제가 나와 있고 퇴장 전환 전)으로,
// 그 밖(Index·Colophon·목록·모바일·움직임 줄이기)은 섹션 내용의 시작이 책 머리글 바로 아래에 오게.
// 대상 챕터가 아직 로드 전이면 로드를 기다린 뒤 위치를 계산한다.
export async function scrollToChapter(id: string, instant = false) {
  const sec = await chapterReady(id)
  if (!sec) return
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
  const rest = sec.dataset.rest // 장면이 고정(pinned) 상태일 때만 ChapterScene·Projects가 적는다
  const top = sec.getBoundingClientRect().top + scrollY
  const y = !reduce && rest !== undefined
    ? top + (sec.offsetHeight - innerHeight) * Number(rest)
    : top + parseFloat(getComputedStyle(sec).paddingTop) - cssPx("--head-h")
  jumped = id
  subs.forEach((cb) => cb())
  scrollTo({ top: y, behavior: reduce || instant ? "auto" : "smooth" })
}
