import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** 한글이 하나라도 있는가. 한글 제목은 serif 대신 Pretendard 600을 쓴다 */
export const hasHangul = (s: string) => /[가-힣]/.test(s)
// 서체: 영문은 serif italic, 한글이 섞이면 Pretendard (Instrument Serif에 한글이 없어 가짜 기울임이 생긴다, D69)
export const serifOr = (s: string) => (hasHangul(s) ? "font-semibold" : "font-serif italic")

// 표지 책장은 데스크톱에서 화면 높이에 맞춰 커진다. --u = 책장 높이 / 380 (모바일은 1px).
export const u = (n: number) => `calc(var(--u) * ${n})`

/** 캔버스 디자인 좌표(1200×720 기준 px)를 rem으로. 캔버스 안은 전부 rem이라 루트 글자 크기를 따라 함께 자란다. */
export const rem = (px: number) => `${px / 16}rem`
