import { gpa } from './cs.ts'
import type { L } from './types.ts'

export const profile = {
  nickname: 'Podo',
  name: { ko: '이정빈', en: 'Lee Jeongbin' } satisfies L,
  // \u00a0(줄 안 바뀌는 공백): 좁은 칠판에서 '서버를 / 만드는', 'builds / servers'처럼 마디 한가운데서 끊기지 않게
  role: { ko: '세상에 필요한 것을 만들고\u00a0있습니다', en: 'Building things the world\u00a0needs' } satisfies L,
  // 표지 30초 요약 칩. id가 있으면 그 시트를 열고, 없으면 챕터로 이동한다.
  highlights: [
    { label: { ko: 'FiveM 서버 개발 중', en: 'Developing a FiveM server' }, to: { chapter: 'projects', id: 'podo-server' } },
    { label: { ko: `학점 ${gpa.value} / ${gpa.scale}`, en: `GPA ${gpa.value} / ${gpa.scale}` }, to: { chapter: 'cs' } },
    { label: { ko: '수학 강사 · 학생 3명\u00a0→\u00a020명', en: 'Math tutor · 3\u00a0→\u00a020\u00a0students' }, to: { chapter: 'work', id: 'tutor' } },
  ] satisfies { label: L; to: { chapter: string; id?: string } }[],
  tagline: {
    ko: '내가 좋아하는 것들을 만드는 개발자 겸 수학 강사',
    en: 'A developer & math tutor building what I love',
  } satisfies L,
  // 초안: 사용자가 나중에 고친다
  bio: [
    { ko: '한국외국어대학교 컴퓨터공학 25학번', en: 'Computer Engineering, HUFS (entered 2025)' },
    { ko: 'Backend와 AI를 주로 다룹니다', en: 'I primarily work with backend and AI' },
    { ko: '중학생에게 수학을 가르칩니다', en: 'I teach math to middle school students' },
    { ko: 'OPIc IH', en: 'OPIc IH' },
  ] satisfies L[],
  edition: { ko: '2026 최신판!', en: '2026 Edition' } satisfies L,
}
