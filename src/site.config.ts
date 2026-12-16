export const siteConfig = {
  // 배포 주소. vite base·canonical·sitemap·robots가 전부 여기서 파생된다
  siteUrl: 'https://podo24.github.io/oop-assignment/',
  seo: {
    // false: 검색엔진 색인 제외 (링크 미리보기는 유지)
    indexable: false,
  },
  chapters: {
    // false로 바꾸면 Prologue 관련 UI(섹션·책등·머리글·해시 라우트·색인 항목)가 전부 사라진다.
    // 빌드 시점 상수 __PROLOGUE__로도 쓰여(vite.config.ts define) 꺼진 빌드엔 Prologue 코드·사진이 아예 실리지 않는다
    prologue: false,
  },
  contact: {
    emails: [
      { label: { ko: '학교', en: 'School' }, address: 'andyjbin@hufs.ac.kr' },
    ],
    github: 'podo24',
    links: [] as { label: string; href: string }[],
  },
  colophon: {
    // false로 바꾸면 판권면의 AI 협업 표기가 사라진다
    showAiCredit: true,
  },
}
