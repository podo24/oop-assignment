import { createContext, useContext, useLayoutEffect } from "react"

// 장면(ChapterScene)의 스크롤 그리기 진행도(0~1)를 decor(예: Work의 별자리)에 넘기는 통로.
// CSS 변수로 넘기면 프레임마다 그 아래 요소 전부의 스타일을 다시 계산하고, SVG 마스크를 다시 그린다.
// 그래서 값만 구독시켜 decor가 필요한 요소의 속성을 직접 바꾸게 한다 (React 다시 그리기 없음).
export type DrawStore = { value: number; listeners: Set<(v: number) => void> }

export const createDrawStore = (): DrawStore => ({ value: 1, listeners: new Set() })

export function setDraw(store: DrawStore, v: number) {
  if (v === store.value) return
  store.value = v
  store.listeners.forEach((fn) => fn(v))
}

export const SceneDraw = createContext<DrawStore>(createDrawStore())

// apply를 지금 값으로 한 번 부르고, 이후 값이 바뀔 때마다 부른다. 그릴 대상이 다시 그려질 때마다(의존성 없음) 다시 맞춘다
export function useSceneDraw(apply: (v: number) => void) {
  const store = useContext(SceneDraw)
  useLayoutEffect(() => {
    apply(store.value)
    store.listeners.add(apply)
    return () => {
      store.listeners.delete(apply)
    }
  })
}
