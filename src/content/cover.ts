import type { L } from './types.ts'

// 표지 UI 문구. 책 이름·이름·소개는 profile.ts.
export const cover = {
  overline: { ko: 'A BOOK OF', en: 'A BOOK OF' } satisfies L,
  // 링크 미리보기 표지 윗글
  ogOverline: { ko: 'A BOOK OF LIFE', en: 'A BOOK OF LIFE' } satisfies L,
  lesson: { ko: '오늘의 수업', en: "Today's lesson" } satisfies L,
  hint: { ko: '책을 꺼내 읽어보세요', en: 'Pick a book to start' } satisfies L,
  photoAlt: {
    ko: '버스 안에서 선글라스를 쓰고 포즈를 취하는 나',
    en: 'Me wearing sunglasses and flashing a peace sign on a bus',
  } satisfies L,
  photoCaption: { ko: "it's me!", en: "it's me!" } satisfies L,
  stickerAlt: { ko: 'Podo 캐릭터 스티커', en: 'Podo character sticker' } satisfies L,
  // 책 머리글 (RunningHead)
  headTagline: { ko: '— A Book of Life', en: '— A Book of Life' } satisfies L,
  place: { ko: 'Cover', en: 'Cover' } satisfies L,
  // 페이지 모서리
  nextAria: { ko: '다음 장으로', en: 'Next chapter' } satisfies L,
  nextNote: { ko: '넘기기', en: 'Turn the page' } satisfies L, // 화살표는 화면에만 (aria-hidden)
  // 토글 버튼은 "눌렀을 때 바뀔 상태"를 보여준다.
  langLabel: { ko: '한국어판', en: 'English Edition' } satisfies L,
  themeToDark: { ko: '독서등 켜기', en: 'Night reading' } satisfies L,
  themeToLight: { ko: '독서등 끄기', en: 'Day reading' } satisfies L,
}
