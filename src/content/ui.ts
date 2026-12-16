import type { L } from './types'

// 챕터 공통 UI 문구
export const ui = {
  close: { ko: '닫기', en: 'Close' } satisfies L,
  deck: {
    prev: { ko: '이전 카드', en: 'Previous card' } satisfies L,
    next: { ko: '다음 카드', en: 'Next card' } satisfies L,
    // 화살표는 화면에만 붙인다 (aria-hidden). 스크린 리더 이름에는 카드 제목이 뒤에 붙는다
    more: { ko: '자세히', en: 'Details' } satisfies L,
    /** 스와이프·버튼으로 넘긴 뒤 멈춘 카드를 알린다 */
    position: (i: number, n: number): L => ({ ko: `${n}장 중 ${i}번째 카드`, en: `Card ${i} of ${n}` }),
    region: { ko: '오브제 목록 (좌우로 넘기기)', en: 'Objects (swipe sideways)' } satisfies L,
  },
  lamp: {
    on: { ko: '독서등 켜기', en: 'Turn on the reading lamp' } satisfies L,
    off: { ko: '독서등 끄기', en: 'Turn off the reading lamp' } satisfies L,
  },
}
