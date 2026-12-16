import type { Track } from "@/content/cs"

// 트랙별 색 (색인 탭·카드 윗띠·필터 점). 셋 다 obj-light 안에서 쓰여 밤에도 낮 팔레트 값으로 서로 같은 색을 낸다.
export const toneOf: Record<Track, string> = {
  math: "var(--blue)",
  programming: "var(--green)",
  dsa: "var(--wood)",
  systems: "color-mix(in srgb, var(--blue-deep) 35%, var(--paper))",
  "data-ai": "color-mix(in srgb, var(--green-deep) 35%, var(--paper))",
  general: "var(--line)",
}

// 바인더 치수 (캔버스 안쪽 px)
export const BINDER = { w: 1072, h: 692, left: 344 } as const
