import { useSyncExternalStore } from "react"

export type Route = { chapter: string; id: string }

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb)
  return () => window.removeEventListener("hashchange", cb)
}
const snapshot = () => location.hash

// "#/work/tutor" → { chapter: "work", id: "tutor" }. 깨진 %-인코딩(#/work/100%)은 throw 대신 시트 없음으로 친다.
function parse(hash: string): Route | null {
  const m = /^#\/([^/]+)\/([^/]+)$/.exec(hash)
  if (!m) return null
  try {
    return { chapter: decodeURIComponent(m[1]), id: decodeURIComponent(m[2]) }
  } catch {
    return null
  }
}

const bare = () => location.pathname + location.search
const changed = () => window.dispatchEvent(new HashChangeEvent("hashchange"))

// 우리가 쌓은 시트 항목엔 표시를 남긴다 = 바로 아래에 해시 없는 항목이 있다.
// history.state는 새로고침에도 남아서, 닫을 때 history.back()으로 돌아가도 되는지 이걸로 안다.
const MARK = { sheet: true }
const marked = () => (history.state as typeof MARK | null)?.sheet === true

// 해시로 직접 진입했는지 (새로고침이면 이미 표시가 있다). 기록 정리는 시트가 실제로 열릴 때 settle()에서 한 번만.
let entry = !!parse(location.hash) && !marked()
// 형식부터 틀린 시트 해시는 바로 지운다 (Sheets를 부를 일이 없어 settle()까지 가지 않는다)
const dropBroken = () => {
  if (location.hash.startsWith("#/") && !parse(location.hash)) history.replaceState(history.state, "", bare())
}
dropBroken()

// Sheets가 해시를 풀어 본 결과. 없는 시트면 해시를 지워 해시가 없던 것처럼 만들고,
// 직접 진입이면 해시 없는 항목을 아래에 깔아서 뒤로가기가 사이트를 떠나지 않고 시트만 닫게 한다.
export function settle(found: boolean) {
  const first = entry
  entry = false
  if (!found) {
    history.replaceState(null, "", bare())
    changed()
  } else if (first) {
    const hash = location.hash
    history.replaceState(null, "", bare())
    history.pushState(MARK, "", hash)
  }
}

// 같은 시트를 여는 오브제가 여럿일 수 있어, 닫힐 때 포커스는 실제로 눌린 컨트롤로 돌려준다.
let opener: Element | null = null
export const lastOpener = () => (opener?.isConnected ? (opener as HTMLElement) : null)
export const sheetOpen = () => !!parse(location.hash)
// 시트에서 시트로 넘어갈 때, 연 컨트롤이 없으면(직접 진입) 앞 시트의 오브제를 대신 돌아갈 곳으로 삼는다
export const inherit = (el: Element | null) => {
  if (!lastOpener()) opener = el
}

export function open(chapter: string, id: string) {
  const hash = `#/${chapter}/${id}`
  if (parse(location.hash)) {
    // 이미 열려 있으면 기록을 쌓지 않고 교체 (닫기 한 번에 시트가 사라지게).
    // 오프너는 그대로: 시트 안 링크는 곧 사라지니, 마지막 시트가 닫히면 처음 연 컨트롤로 돌아간다.
    history.replaceState(history.state, "", hash)
  } else {
    // 클릭으로 포커스가 가지 않는 브라우저(Safari)에선 body라 오프너로 치지 않는다
    opener = document.activeElement === document.body ? null : document.activeElement
    history.pushState(MARK, "", hash)
  }
  changed()
}

// back()은 비동기라, 해시가 바뀌기 전에 두 번 불리면 사이트를 떠난다
let leaving = false
window.addEventListener("hashchange", () => {
  leaving = false
  dropBroken()
})

export function close() {
  if (leaving) return
  if (marked()) {
    leaving = true
    history.back()
  } else {
    history.replaceState(null, "", bare())
    changed()
  }
}

export function useHashRoute() {
  const hash = useSyncExternalStore(subscribe, snapshot)
  return parse(hash)
}
