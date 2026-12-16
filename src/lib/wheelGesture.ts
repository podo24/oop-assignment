// 휠 입력 판별: 장면이 휠에 맞춰 한 걸음씩 움직이게(Projects 한 장, CS·Work 휴식 지점에서 잠깐 멈춤) 하려고 쓴다.
//
// - hold(ms): 잠깐 동안 페이지 휠을 삼킨다. 멈춤 지점에 데려간 뒤 짧게 세워 두는 데 쓴다. 시간이 지나면 손가락으로 미는 스크롤은 평소대로 풀리고,
//   손을 뗀 뒤의 관성만 계속 삼킨다 (관성이 멈춤 지점을 그냥 지나가 버리지 않게). 손가락으로 다시 밀면(관성이 아닌 휠) 바로 풀린다.
//   동작이 끝날 때까지 통째로 붙잡으면, 손가락을 계속 움직이는 트랙패드에선 1초 넘게 멈춰 버린다
// - isMomentum(): 방금 휠이 트랙패드 관성(손을 뗀 뒤 이어지는 스크롤)인가. 관성으로는 장을 넘기지 않는다
// - gestureId(): 새 손놀림이 시작될 때마다 바뀐다. 멈춤 지점에서 다시 출발할 때 또 멈추지 않게 가르는 데만 쓴다

import { WheelGestures } from "wheel-gestures"

let id = 0
let momentum = false
let lastT = 0
let holdUntil = 0
let holdMomentum = false

/** 휠 값을 px로 (Firefox 마우스 휠은 줄 단위로 온다) */
export const wheelPx = (e: WheelEvent) => e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1)

// 손놀림의 시작·관성 판별은 검증된 라이브러리(wheel-gestures, Embla Carousel이 쓰는 것)에 맡긴다.
// 직접 어림했을 땐 관성 꼬리를 새 손놀림으로 잘못 봐 스와이프 한 번에 여러 장이 넘어가거나, 반대로 1초 넘게 붙잡았다.
// 장면의 휠 처리보다 먼저 등록되도록 이 모듈을 불러오는 순간 window에 단다. 기본 스크롤 막기는 끄고(preventWheelAction) 아래에서 필요할 때만 막는다
const gestures = WheelGestures({ preventWheelAction: false, reverseSign: false })
if (typeof window !== "undefined") {
  gestures.observe(window)
  gestures.on("wheel", (s) => {
    if (s.isEnding) return
    const e = s.event
    if (!(e instanceof WheelEvent) || e.ctrlKey) return
    const now = performance.now()
    const gap = now - lastT
    lastT = now
    // 라이브러리는 쉬었다 오는 작은 값 하나도 새 손놀림으로 본다. 관성 끝자락이 띄엄띄엄 오는 기기에선 그게 장을 또 넘기므로, 작은 외톨이 값은 관성으로 친다
    const strayTail = gap >= 120 && Math.abs(wheelPx(e)) < 15
    if (s.isStart && !strayTail) id++
    momentum = s.isMomentum || strayTail
    if (now < holdUntil) e.preventDefault()
    else if (holdMomentum) {
      if (momentum) e.preventDefault()
      else holdMomentum = false
    }
  })
}

export const gestureId = () => id
// 이 손놀림으로는 더 멈추지 않는다 (장면이 스스로 이웃 장으로 데려가는 중: 지나가는 멈춤 지점에 다시 걸려 되돌아가지 않게)
let passGid = -1
export const passStops = () => {
  passGid = id
}
export const isMomentum = () => momentum
export const hold = (ms: number) => {
  holdUntil = performance.now() + ms
  holdMomentum = true
}

/** 휠이 페이지가 아니라 안쪽 스크롤 영역(시트, 카드 목록 등)을 굴리는가. 그러면 장면 처리는 건드리지 않는다 */
export function innerScrolls(e: WheelEvent) {
  if (location.hash.startsWith("#/")) return true
  const dy = wheelPx(e)
  for (let el = e.target instanceof Element ? e.target : null; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
    const oy = getComputedStyle(el).overflowY
    if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) {
      if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true
    }
  }
  return false
}

/** 멈춤 지점에 세워 두는 시간 */
export const STOP_MS = 450

/**
 * 멈춤 지점 y(문서 좌표)를 지나가는 스크롤을 거기서 잠깐(STOP_MS) 세운다. 세웠으면 true.
 * 한 손놀림 안에서 y를 넘으면(브라우저의 부드러운 스크롤이 먼저 넘겨 버린 경우 포함) y로 부드럽게 데려온다.
 * 손놀림이 y에서 시작했으면(멈춘 뒤 다시 민 것) 세우지 않는다.
 */
export function makeStop() {
  let gid = -1
  let side = 0
  return (e: WheelEvent, y: number, reduce: boolean) => {
    if (e.defaultPrevented || e.ctrlKey || innerScrolls(e) || passGid === gestureId()) return false
    const off = scrollY - y
    const s = Math.abs(off) <= 2 ? 0 : Math.sign(off)
    if (gestureId() !== gid) {
      gid = gestureId()
      side = s
    }
    if (!side) return false
    const dy = wheelPx(e)
    const crossing = side < 0 ? dy > 0 && scrollY + dy >= y : dy < 0 && scrollY + dy <= y
    const overshot = s !== 0 && s !== side
    if (!crossing && !overshot) return false
    e.preventDefault()
    hold(STOP_MS)
    side = 0
    scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" })
    return true
  }
}
