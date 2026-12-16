import award from '@/assets/photos/pro-award.webp'
import cover from '@/assets/photos/cover.webp'
import doran1Cover from '@/assets/photos/pro-doran1-cover.webp'
import doran1Toc from '@/assets/photos/pro-doran1-toc.webp'
import doran2Cover from '@/assets/photos/pro-doran2-cover.webp'
import doran2Toc from '@/assets/photos/pro-doran2-toc.webp'
import logo from '@/assets/photos/pro-logo.webp'
import me from '@/assets/photos/pro-me.webp'
import posterBook from '@/assets/photos/pro-poster-book.webp'
import posterMarket from '@/assets/photos/pro-poster-market.webp'
import posterRecruit from '@/assets/photos/pro-poster-recruit.webp'
import { workUi } from './work'
import type { L } from './types'

export type ProImage = { src: string; alt: L; caption?: L; w: number; h: number }
export type DoranIssue = { label: L; stamp?: L; cover: ProImage; toc: ProImage; chapters: L[] }

export type ProItem = {
  id: 'club' | 'award' | 'recruit' | 'bookday' | 'market' | 'exchange' | 'doran' | 'podobot'
  title: L
  period?: L
  summary: L
  headline?: L
  context?: L
  details?: L[]
  learned?: L
  keywords?: L[]
  credit?: L
  images?: ProImage[]
  issues?: DoranIssue[] // doran 전용
}

// 보드 오브제가 직접 쓰는 사진 (시트 이미지는 items.images)
export const proPhotos = {
  logo: { src: logo, w: 600, h: 600 },
  me: { src: me, w: 900, h: 1050 },
  doran1: { src: doran1Cover, w: 900, h: 1272 },
  doran2: { src: doran2Cover, w: 900, h: 1149 },
}

export const prologue: ProItem[] = [
  {
    id: 'club',
    title: { ko: '유네스코 세계시민 동아리 「평행세계」', en: 'UNESCO Global Citizens Club “Parallel World (PHSG)”' },
    period: { ko: '2022 — 2023', en: '2022 — 2023' },
    summary: { ko: '1학년엔 부원으로 활동하고, 2학년엔 회장으로 동아리를 이끌었습니다.', en: 'I was a member in year 1 and led the club as president in year 2.' },
    headline: {
      ko: "포스터 한 장부터 국제교류까지, 처음으로 '만들어서 사람을 모으는' 경험을 했습니다.",
      en: 'From a single poster to international exchange, I first learned what it takes to make something that brings people together.',
    },
    context: {
      ko: "'평행세계'는 평화롭고 행복한 세계시민 동아리의 줄임말입니다. 태전고등학교의 유네스코 세계시민 동아리로, 2022년에 부원으로 들어가 2023년에는 회장을 맡았습니다.",
      en: "“Pyeonghaeng Segye” (PHSG) is short for the Peaceful, Happy Global citizens club. It is the UNESCO global citizenship club at Taejeon High School; I joined as a member in 2022 and served as president in 2023.",
    },
    details: [
      { ko: '2023년 회장으로 동아리 운영과 연간 활동을 기획했습니다.', en: 'As president in 2023, I planned how the club ran and its activities for the year.' },
      { ko: '부원 모집, 세계 책의 날, 토마토 마켓 포스터를 직접 디자인했습니다.', en: 'I designed the recruitment, World Book Day and Tomato Market posters myself.' },
      { ko: '책 기부·바자회와 공정무역 장터를 열고 수익금을 기부했습니다.', en: 'We held a book donation drive, a used-book sale and a fair-trade market, and donated the proceeds.' },
      { ko: '1학년 때 태국·싱가포르, 2학년 때 일본과 온라인 교류를 하고, 태국 방문 교류에도 참여했습니다.', en: 'In year 1 we met students from Thailand and Singapore online, and in year 2 students from Japan; I also took part in the visit to Thailand.' },
      { ko: '작은 로고 공모전을 열어 동아리 로고를 정했습니다.', en: 'We held a small logo contest to choose the club’s logo.' },
    ],
    learned: {
      ko: '포스터를 직접 만들면서, 같은 내용이라도 어떻게 보여주느냐에 따라 사람들의 반응이 달라진다는 걸 알게 됐습니다.',
      en: 'Making the posters myself taught me that the same content gets very different reactions depending on how it is shown.',
    },
    keywords: [
      { ko: '기획', en: 'Planning' },
      { ko: '디자인', en: 'Design' },
      { ko: '리더십', en: 'Leadership' },
      { ko: '세계시민', en: 'Global citizenship' },
    ],
    credit: { ko: '로고: 후배 작품 (공모전 선정)', en: 'Logo by a junior member (contest pick)' },
  },
  {
    id: 'award',
    title: { ko: '유네스코한국위원회 사무총장 표창', en: 'Commendation from the Secretary-General of the Korean National Commission for UNESCO' },
    period: { ko: '2023.12', en: 'Dec 2023' },
    summary: {
      ko: '유네스코학교 활동에 적극 참여해 평화, 인권, 지속가능발전, 문화 간 이해 등 유네스코의 가치를 실현하는 데 모범이 되어 받은 표창입니다.',
      en: 'Awarded for taking an active part in UNESCO school activities and setting an example of UNESCO’s values: peace, human rights, sustainable development and intercultural understanding.',
    },
    images: [{ src: award, w: 900, h: 1200, alt: { ko: '유네스코한국위원회 사무총장 표창장', en: 'Commendation certificate from the Secretary-General of the Korean National Commission for UNESCO' } }],
  },
  {
    id: 'recruit',
    title: { ko: '부원 모집 포스터', en: 'Recruitment poster' },
    summary: { ko: "진로를 정하지 못한 친구들에게 '열정만 있다면 환영'이라고 말한 포스터.", en: 'A poster telling friends who had not found their path yet that passion is all it takes.' },
    images: [{ src: posterRecruit, w: 1000, h: 1414, alt: { ko: '동아리 평행세계 부원 모집 포스터', en: 'Member recruitment poster for the PHSG club' } }],
  },
  {
    id: 'bookday',
    title: { ko: '세계 책의 날 포스터', en: 'World Book Day poster' },
    summary: { ko: '책 기부와 책 바자회를 열고, 수익금을 유네스코한국위원회에 기부했습니다.', en: 'We ran a book donation drive and a used-book sale, and gave the proceeds to the Korean National Commission for UNESCO.' },
    images: [{ src: posterBook, w: 1000, h: 1416, alt: { ko: '세계 책의 날 행사 포스터', en: 'World Book Day event poster' } }],
  },
  {
    id: 'market',
    title: { ko: '토마토 마켓 포스터', en: 'Tomato Market poster' },
    summary: { ko: '공정무역·친환경 물품을 파는 장터. 수익은 모두 기부했습니다.', en: 'A market selling fair-trade and eco-friendly goods. All the proceeds were donated.' },
    images: [{ src: posterMarket, w: 1200, h: 848, alt: { ko: '토마토 마켓 포스터', en: 'Tomato Market poster' } }],
  },
  {
    id: 'exchange',
    title: { ko: '국제교류', en: 'International exchange' },
    period: { ko: '2022 — 2023', en: '2022 — 2023' },
    summary: {
      ko: '1학년 때 태국·싱가포르, 2학년 때 일본 학생들과 온라인으로 교류했고, 2학년 여름에는 태국에 직접 다녀왔습니다.',
      en: 'In year 1 I met students from Thailand and Singapore online, in year 2 students from Japan, and in the summer of year 2 I visited Thailand in person.',
    },
    headline: { ko: '2년 동안 네 번, 다른 나라 학생들과 교류했습니다.', en: 'Four times in two years, I met students from other countries.' },
    context: {
      ko: '동아리와 학교의 국제교류 활동으로 1학년(2022)에는 태국·싱가포르 학생들과, 2학년(2023)에는 일본 학생들과 온라인으로 만났습니다. 2학년 여름에는 태국을 방문해 현지 학교와 교류했습니다.',
      en: 'Through the club and the school’s international exchange, I met students from Thailand and Singapore online in year 1 (2022) and students from Japan in year 2 (2023). In the summer of year 2 I visited Thailand and exchanged with a local school.',
    },
    details: [
      { ko: '1학년 때 태국·싱가포르 학생들과 온라인으로 교류했습니다.', en: 'In year 1, I met students from Thailand and Singapore online.' },
      { ko: '2학년 때 일본 교류에서 한국 문화(국악·회화·도자기, K-POP·영화·음식)를 소개하는 발표 자료를 직접 만들었습니다.', en: 'In year 2, for the Japan exchange, I made the presentation introducing Korean culture (traditional music, painting, ceramics; K-POP, film, food).' },
      { ko: '태국 현지 학교를 방문해 학교를 둘러보고, K-POP 등으로 문화 교류를 했습니다.', en: 'In Thailand I toured a local school and shared culture through K-POP and more.' },
      { ko: '국가보훈부의 요청으로 태국군 참전비 추모 영상을 직접 만들어 제출했습니다.', en: 'At the request of the Ministry of Patriots and Veterans Affairs, I made a memorial video for the Thai Army’s Korean War monument and submitted it.' },
      { ko: '다녀와서 교류 사진으로 여행 영상을 만들었습니다.', en: 'After coming back, I made a travel video from the exchange photos.' },
    ],
    learned: {
      ko: '말이 잘 안 통해도 발표 자료나 영상처럼 직접 만든 걸 보여주면 대화가 훨씬 쉬워졌습니다.',
      en: 'Even when we could not understand each other well, showing something I had made, like a presentation or a video, made the conversation much easier.',
    },
    keywords: [
      { ko: '국제교류', en: 'International exchange' },
      { ko: '문화 소개', en: 'Cultural presentation' },
      { ko: '영상 제작', en: 'Video making' },
      { ko: '발표', en: 'Presenting' },
    ],
    images: [{
      src: cover, w: 720, h: 960,
      alt: { ko: '버스 안에서 선글라스를 쓰고 포즈를 취하는 나', en: 'Me wearing sunglasses and flashing a peace sign on a bus' },
      caption: { ko: '표지의 그 사진, 사실은 태국 가는 버스 안 · 2023.07', en: 'That cover photo? On the bus in Thailand · Jul 2023' },
    }],
  },
  {
    id: 'doran',
    title: { ko: '학교 웹진 「도란도란」', en: 'School webzine “Dorandoran”' },
    period: { ko: '2022 · 1학기호, 2학기호', en: '2022 · Spring & Fall issues' },
    summary: { ko: '학교 웹진을 총괄하며 2022년 두 권을 만들었습니다. 제가 처음 만든 책입니다.', en: 'I led the school webzine and made two issues in 2022. It is the first book I ever made.' },
    headline: { ko: '내가 처음 만든 책.', en: 'The first book I made.' },
    context: {
      ko: '동아리와 별개로, 태전고등학교 웹진 「도란도란」의 2022년 1학기호(창간호)와 2학기호를 총괄했습니다.',
      en: 'Separately from the club, I oversaw the spring issue (the inaugural issue) and the fall issue of 2022 of Taejeon High School’s webzine “Dorandoran”.',
    },
    details: [
      { ko: '두 권의 구성과 편집을 총괄했습니다.', en: 'I oversaw the structure and editing of both issues.' },
      { ko: '디자인은 약 80%를 직접 맡았습니다. 표지, 장 표지, 페이지 레이아웃을 만들었습니다.', en: 'I did about 80% of the design myself: the covers, section covers and page layouts.' },
      { ko: '일부 기사도 직접 썼습니다.', en: 'I also wrote some of the articles.' },
    ],
    learned: {
      ko: '웹진을 만들면서 글과 사진을 한 권으로 엮는 걸 처음 해 봤습니다. 이 포트폴리오를 책 형태로 만든 것도 그때 경험이 컸습니다.',
      en: 'Making the webzine was my first time binding writing and photos into one book. My experience there was a big reason I built this portfolio as a book.',
    },
    keywords: [
      { ko: '편집 디자인', en: 'Editorial design' },
      { ko: '총괄', en: 'Overseeing' },
      { ko: '글쓰기', en: 'Writing' },
      { ko: '구성', en: 'Structure' },
    ],
    // 기사·사진·글은 다른 학생들의 것 (DECISIONS: 필진 크레딧 존중)
    credit: { ko: '기사와 사진은 편집부·필진 학생들의 작업입니다.', en: 'The articles and photos are the work of the editors and student writers.' },
    issues: [
      {
        label: { ko: '1학기호', en: 'Spring' },
        stamp: { ko: '창간호', en: 'First issue' },
        cover: { src: doran1Cover, w: 900, h: 1272, alt: { ko: '도란도란 1학기호 표지', en: 'Dorandoran spring issue, cover' } },
        toc: { src: doran1Toc, w: 700, h: 723, alt: { ko: '도란도란 1학기호 목차', en: 'Dorandoran spring issue, contents' } },
        chapters: [
          { ko: '커버스토리', en: 'Cover story' },
          { ko: 'We are! 2022 상반기 이야기', en: 'We are! Stories from the first half of 2022' },
          { ko: '우리들의 이모저모', en: 'All sorts of us' },
          { ko: '특전 (선생님 인터뷰, 편집부 후기)', en: 'Special (teacher interview, editors’ afterword)' },
        ],
      },
      {
        label: { ko: '2학기호', en: 'Fall' },
        cover: { src: doran2Cover, w: 900, h: 1149, alt: { ko: '도란도란 2학기호 표지', en: 'Dorandoran fall issue, cover' } },
        toc: { src: doran2Toc, w: 900, h: 1149, alt: { ko: '도란도란 2학기호 목차', en: 'Dorandoran fall issue, contents' } },
        chapters: [
          { ko: '커버스토리', en: 'Cover story' },
          { ko: '학교행사 소개', en: 'School events' },
          { ko: '내가 바라본 과학', en: 'Science through my eyes' },
          { ko: '도란도란 영어로 읽기', en: 'Reading Dorandoran in English' },
        ],
      },
    ],
  },
  {
    id: 'podobot',
    title: { ko: 'PodoBot (podomusic)', en: 'PodoBot (podomusic)' },
    period: { ko: '2022.12 — 2023.01', en: 'Dec 2022 — Jan 2023' },
    summary: { ko: '심심해서 만든 디스코드 봇. 지금은 버전이 올라가 동작하지 않습니다.', en: 'A Discord bot I made out of boredom. It no longer runs because its dependencies have moved on.' },
    headline: { ko: '고등학생 때 친구들 디스코드 서버에서 쓰려고 만든 봇입니다.', en: 'A bot I built in high school for my friends’ Discord server.' },
    context: {
      ko: '고등학생 때 친구들 서버에서 쓰려고 만든 디스코드 봇입니다. 음악 재생 기능은 오픈소스를 기반으로 했고, 그 외의 기능은 직접 만들었습니다.',
      en: 'A Discord bot I built in high school for my friends’ server. The music playback is based on open source; everything else I built myself.',
    },
    details: [
      { ko: '서울시 공공데이터 API로 한강 수온·pH를 알려주는 `한강온도` 명령을 만들었습니다.', en: 'I built the `한강온도` command, which reports the Han River’s water temperature and pH from Seoul’s open data API.' },
      { ko: '날씨, 고양이 사진, 명언, 시간, 시스템 상태, 메시지 청소 같은 생활 명령을 만들었습니다.', en: 'I built everyday commands: weather, cat photos, quotes, time, system status and message cleanup.' },
      { ko: 'discord.js v14 기반으로 한국어 명령어와 슬래시 명령어를 모두 지원했습니다.', en: 'Built on discord.js v14, it supported both Korean prefix commands and slash commands.' },
      { ko: '음악 재생(Lavalink 기반)과 플레이리스트·DJ 기능은 오픈소스를 가져와 붙였습니다.', en: 'The music playback (Lavalink-based) and the playlist and DJ features were open source that I brought in and wired up.' },
    ],
    learned: {
      ko: '처음으로 외부 API를 불러 쓰고, 남이 만든 코드를 내 프로젝트에 붙여 본 경험입니다. 지금은 의존성 버전이 올라가 동작하지 않는데, 의존성 관리가 왜 중요한지 몸으로 배운 셈입니다.',
      en: 'My first time calling an external API and attaching someone else’s code to my own project. It no longer runs because its dependency versions moved on, so I learned the hard way why dependency management matters.',
    },
    keywords: [
      { ko: 'Node.js', en: 'Node.js' },
      { ko: 'discord.js', en: 'discord.js' },
      { ko: '공공데이터 API', en: 'Open data API' },
      { ko: 'MongoDB', en: 'MongoDB' },
    ],
  },
]

// Prologue UI 문구 (보드·시트)
export const prologueUi = {
  overline: 'PROLOGUE · 2022 — 2023',
  sheetOverline: { ko: 'PROLOGUE · 평행세계', en: 'PROLOGUE · PHSG' } satisfies L,
  note: { ko: '고등학교, 처음 무언가를 만들던 때', en: 'High school, when I first started making things' } satisfies L,
  sheet: workUi.sheet,
  award: { alt: { ko: '표창장 액자', en: 'Framed commendation' } satisfies L },
  postersMemo: { ko: '포스터는 전부 직접 디자인함!', en: 'Designed all the posters myself!' } satisfies L,
  doranLabel: '2022 · Vol.1–2',
  doranMemo: { ko: '내가 처음 만든 책 (디자인 80%는 내가!)', en: 'The first books I made (80% of the design was mine!)' } satisfies L,
  armband: {
    member: { ko: '부원 2022', en: 'Member 2022' } satisfies L,
    president: { ko: '회장 2023', en: 'President 2023' } satisfies L,
  },
  polaroidCaption: { ko: 'Jeongbin, 2023', en: 'Jeongbin, 2023' } satisfies L,
  polaroidAlt: { ko: '“Jeongbin”이라고 쓴 종이를 든 고등학생 시절의 나', en: 'Me in high school holding a sheet of paper that reads “Jeongbin”' } satisfies L,
  logoAlt: { ko: '평화롭고 행복한 세계시민 동아리 로고: 지구와 네 명의 친구들', en: 'Club logo: a globe and four friends holding a banner' } satisfies L,
  passport: {
    title: { ko: 'PASSPORT · 평행세계', en: 'PASSPORT · PHSG' } satisfies L,
    memo: { ko: '온라인 3번, 대면 1번', en: '3 online, 1 in person' } satisfies L,
    // 비자 면 도장: 온라인 교류 3개(사각) + 태국 방문(원형)
    stamps: [
      { text: 'THAILAND · ONLINE · 2022', round: false, rotate: -8 },
      { text: 'SINGAPORE · ONLINE · 2022', round: false, rotate: 6 },
      { text: 'JAPAN · ONLINE · 2023', round: false, rotate: -4 },
      { text: 'THAILAND · 2023.07', round: true, rotate: 9 },
    ],
    visaAlt: { ko: '태국·싱가포르·일본 온라인 교류와 태국 방문 도장이 찍힌 비자 면', en: 'Visa page stamped for the online exchanges with Thailand, Singapore and Japan, and the visit to Thailand' } satisfies L,
  },
  cassette: {
    label: 'podomusic v2.0.2',
    stamp: { ko: '절판', en: 'Out of print' } satisfies L,
    memo: { ko: '한강 온도 명령어는 직접 만듦', en: 'Built the Han River temp command myself' } satisfies L,
  },
  name: {
    parts: {
      ko: [['평', '화롭고'], ['행', '복한'], ['세계', '시민']],
      en: [['P', 'eaceful'], ['H', 'appy'], ['G', 'lobal citizens']],
    } satisfies Record<keyof L, [string, string][]>,
    result: { ko: '= 평행세계', en: '= PHSG' } satisfies L,
  },
  zoom: { in: { ko: '누르면 원본 비율로 확대', en: 'Tap to enlarge' } satisfies L, out: { ko: '누르면 줄이기', en: 'Tap to shrink' } satisfies L },
  doranSheet: {
    issues: { ko: '호 선택', en: 'Issue' } satisfies L,
    cover: { ko: '표지', en: 'Cover' } satisfies L,
    toc: { ko: '목차', en: 'Contents' } satisfies L,
    prev: { ko: '이전 페이지', en: 'Previous page' } satisfies L,
    next: { ko: '다음 페이지', en: 'Next page' } satisfies L,
    chapters: { ko: '구성', en: 'CONTENTS' } satisfies L,
    book: { ko: '도란도란 넘겨보기', en: 'Flip through Dorandoran' } satisfies L,
  },
  chat: {
    title: { ko: 'PodoBot 맛보기', en: 'Try PodoBot' } satisfies L,
    channel: { ko: '# 잡담', en: '# chat' } satisfies L,
    empty: { ko: '아래 명령을 눌러 보세요.', en: 'Press a command below.' } satisfies L,
    sample: { ko: '예시 응답입니다', en: 'Sample response' } satisfies L,
    commands: ['!한강온도', '!고양이', '!명언'],
    bot: 'PodoBot',
    river: {
      title: { ko: '한강수온', en: 'Han River water temperature' } satisfies L,
      temp: { ko: '온도', en: 'Temp' } satisfies L,
      place: { ko: '측정위치', en: 'Station' } satisfies L,
      placeValue: { ko: '노량진', en: 'Noryangjin' } satisfies L,
      quote: { ko: '고생 끝에 낙이 온다.', en: 'After hardship comes happiness.' } satisfies L,
    },
    cat: { alt: { ko: '선으로 그린 고양이', en: 'A cat drawn in line art' } satisfies L, say: { ko: '냥.', en: 'Meow.' } satisfies L },
    quote: {
      text: { ko: '천 리 길도 한 걸음부터.', en: 'A journey of a thousand miles begins with a single step.' } satisfies L,
      source: { ko: '— 속담', en: '— Proverb' } satisfies L,
    },
  },
}
