import type { L } from './types'

export const colophonUi = {
  overline: 'EPILOGUE',
  note: { ko: '여기까지 읽어 주셔서 감사합니다', en: 'Thanks for reading this far' } satisfies L,
  author: (ko: string, en: string): L => ({ ko: `${ko} / ${en}`, en }),
  photoAlt: { ko: '증명사진', en: 'Portrait' } satisfies L,
  rows: {
    title: { ko: '책 이름', en: 'Title' } satisfies L,
    edition: { ko: '판', en: 'Edition' } satisfies L,
    author: { ko: '지은이', en: 'Author' } satisfies L,
    publisher: { ko: '출판사', en: 'Publisher' } satisfies L,
    contact: { ko: '연락', en: 'Contact' } satisfies L,
    links: { ko: '링크', en: 'Links' } satisfies L,
    fonts: { ko: '글꼴', en: 'Typefaces' } satisfies L,
    print: { ko: '인쇄', en: 'Printed by' } satisfies L,
    made: { ko: '만든 방법', en: 'How it was made' } satisfies L,
  },
  bookTitle: 'Podo — A Book of Life',
  // 두 줄로 나눠 찍는다 (한 줄로 두면 좁은 화면에서 'Mono'만 다음 줄로 떨어진다)
  fonts: ['Instrument Serif · Pretendard', 'Nanum Pen Script · JetBrains Mono'],
  print: 'GitHub Pages',
  // 두 마디를 줄을 나눠 찍는다 (\n). 한 줄로 두면 'code / written…'처럼 마디 한가운데서 끊긴다
  aiCredit: {
    ko: '기획·디자인은 직접 했고,\n코드는 AI와 함께 작성했습니다.',
    en: 'Planning and design by me;\ncode written together with AI.',
  } satisfies L,
  copyHint: { ko: '눌러서 복사', en: 'click to copy' } satisfies L,
  copied: { ko: '복사됨', en: 'Copied' } satisfies L,
  copyFailed: { ko: '복사 실패', en: 'Copy failed' } satisfies L,
  end: 'The End',
  back: { ko: '표지로 돌아가기 ↑', en: 'Back to the cover ↑' } satisfies L,
}
