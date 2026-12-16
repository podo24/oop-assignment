import { CourseCatalog } from '../lib/course/catalog.ts'
import type { L } from './types.ts'

export type Track = 'math' | 'programming' | 'dsa' | 'systems' | 'data-ai' | 'general'
export type Term = '2025-1' | '2025-2' | '2026-1' | '2026-2'

export type CourseLink = { chapter: 'projects'; id: string; label: L }

// 과목 데이터 형식. 검사는 Course 클래스(src/lib/course/course.ts)에서 한다
export type CourseData = {
  id: string
  name: L // 수강 내역 표기 그대로 (한글명 / 영문명)
  term: Term
  track: Track
  /** 한 줄. 없으면 카드에 표시하지 않는다 */
  learned?: L
  /** 사용한 프로그래밍 언어·도구 */
  langs?: string[]
  /** 대표 과제 */
  work?: L
  /** 프로젝트 챕터로 이어지는 책갈피 */
  link?: CourseLink
  /** 수강 중 (learned를 쓰지 않는다) */
  inProgress?: boolean
}

// 평점·학점만 표기한다 (학기별 평점은 싣지 않는다)
export const gpa = { value: 4.04, scale: 4.5, credits: 59 }

export const terms: { id: Term; label: L }[] = [
  { id: '2025-1', label: { ko: '2025 · 1학기', en: '2025 · Sem 1' } },
  { id: '2025-2', label: { ko: '2025 · 2학기', en: '2025 · Sem 2' } },
  { id: '2026-1', label: { ko: '2026 · 1학기', en: '2026 · Sem 1' } },
  { id: '2026-2', label: { ko: '2026 · 2학기', en: '2026 · Sem 2' } },
]

export const tracks: { id: Track; label: L }[] = [
  { id: 'math', label: { ko: '수학', en: 'Math' } },
  { id: 'programming', label: { ko: '프로그래밍·언어', en: 'Programming' } },
  { id: 'dsa', label: { ko: '자료구조·알고리즘·DB', en: 'DS·Algo·DB' } },
  { id: 'systems', label: { ko: '시스템', en: 'Systems' } },
  { id: 'data-ai', label: { ko: '데이터·AI', en: 'Data & AI' } },
  { id: 'general', label: { ko: '교양', en: 'General' } },
]

// 새 과목은 여기에 하나 추가하면 끝. 화면들은 전부 courseCatalog에서 읽는다
const courseRecords: CourseData[] = [
  // ───── 2025-1 ─────
  {
    id: 'ai-intro', term: '2025-1', track: 'data-ai',
    name: { ko: 'AI공학개론', en: 'Introduction to AI Engineering' },
    langs: ['Python'],
    learned: {
      ko: '머신러닝과 딥러닝의 기초를 배우고 MLP, CNN, Autoencoder, 자기지도학습을 다뤘습니다.',
      en: 'Learned the basics of machine learning and deep learning, covering MLPs, CNNs, autoencoders and self-supervised learning.',
    },
    link: { chapter: 'projects', id: 'cnn', label: { ko: 'CNN 프로젝트로 이어짐', en: 'Continues in the CNN project' } },
  },
  {
    id: 'programming-1', term: '2025-1', track: 'programming',
    name: { ko: '컴퓨터프로그래밍', en: 'Computer Programming' },
    langs: ['C'],
    learned: { ko: 'C언어로 프로그래밍의 기초를 배웠습니다.', en: 'Learned the basics of programming in C.' },
  },
  {
    id: 'computational-thinking', term: '2025-1', track: 'programming',
    name: { ko: '컴퓨팅사고', en: 'Computational Thinking' },
    langs: ['Python'],
    learned: { ko: 'Python으로 프로그래밍의 기초와 문제 해결 방법을 배웠습니다.', en: 'Learned programming basics and problem-solving in Python.' },
  },
  {
    id: 'discrete-math', term: '2025-1', track: 'math',
    name: { ko: '이산수학', en: 'Discrete Mathematics' },
    learned: { ko: '논리, 집합, 증명, 관계, 그래프 등 컴퓨터공학의 수학적 기초를 배웠습니다.', en: 'Learned the math behind computer science: logic, sets, proofs, relations and graphs.' },
    work: { ko: '주차별 보고서', en: 'Weekly reports' },
  },
  {
    id: 'freshmen-seminar', term: '2025-1', track: 'general',
    name: { ko: '신입생세미나(컴퓨터공학)', en: 'Seminar for Freshmen' },
    learned: { ko: '컴퓨터공학과 교수님들을 만나 연구실과 진로를 탐색했습니다.', en: 'Met professors in the Computer Engineering department and explored labs and career paths.' },
  },
  {
    id: 'english-ls', term: '2025-1', track: 'general',
    name: { ko: 'College English Advanced (L/S)', en: 'College English Advanced (L/S)' },
    learned: { ko: '고급 영어 듣기와 말하기를 연습했습니다.', en: 'Practiced advanced English listening and speaking.' },
  },
  {
    id: 'english-rw', term: '2025-1', track: 'general',
    name: { ko: 'College English Advanced (R/W)', en: 'College English Advanced (R/W)' },
    learned: { ko: '고급 영어 읽기와 쓰기를 연습했습니다.', en: 'Practiced advanced English reading and writing.' },
    work: { ko: '영어 에세이', en: 'English essay' },
  },

  // ───── 2025-2 ─────
  {
    id: 'programming-lab', term: '2025-2', track: 'programming',
    name: { ko: '컴퓨터프로그래밍및실습', en: 'Computer Programming & Lab' },
    langs: ['C++'],
    learned: { ko: 'C++의 기초를 배우고 매주 실습 과제 레포트를 작성했습니다.', en: 'Learned the basics of C++ and wrote a lab report every week.' },
    work: { ko: '주차별 실습 레포트', en: 'Weekly lab reports' },
  },
  {
    id: 'linear-algebra', term: '2025-2', track: 'math',
    name: { ko: '선형대수', en: 'Linear Algebra' },
    learned: { ko: '벡터, 행렬, 선형변환 등 선형대수의 기초를 배웠습니다.', en: 'Learned the foundations of linear algebra: vectors, matrices and linear transformations.' },
  },
  {
    id: 'eng-math-2', term: '2025-2', track: 'math',
    name: { ko: '공업수학2', en: 'Engineering Mathematics 2' },
    langs: ['Python'],
    learned: { ko: '수치해석(Root-Finding, Linear Interpolation, Numerical Differentiation)을 배웠습니다.', en: 'Learned numerical analysis: root-finding, linear interpolation and numerical differentiation.' },
  },
  {
    id: 'english-stem', term: '2025-2', track: 'general',
    name: { ko: 'English for STEM Advanced', en: 'English for STEM Advanced' },
    learned: { ko: '공학 분야에 필요한 영어 듣기와 말하기를 연습했습니다.', en: 'Practiced English listening and speaking for STEM fields.' },
  },
  {
    id: 'english-writing-stem', term: '2025-2', track: 'general',
    name: { ko: 'English Writing for STEM Advanced', en: 'English Writing for STEM Advanced' },
    learned: { ko: '공학 분야에 필요한 영어 읽기와 쓰기를 연습했습니다.', en: 'Practiced English reading and writing for STEM fields.' },
    work: { ko: '영어 에세이', en: 'English essay' },
  },
  {
    id: 'minerva-humanities', term: '2025-2', track: 'general',
    name: { ko: '미네르바인문(2) 읽기와토의·토론', en: 'Minerva Humanities Reading & Debate' },
    learned: { ko: '인문 고전을 읽고 서로 다른 관점을 나누며, 논리적으로 토의하고 합의하는 법을 배웠습니다.', en: 'Read classical humanities texts and practiced debating different viewpoints to reach consensus.' },
  },
  {
    id: 'social-relation', term: '2025-2', track: 'general',
    name: { ko: '인간관계와갈등관리', en: 'Social Relation and Conflict Management' },
    learned: { ko: '갈등이 생기는 원인과 유형을 살펴보고, 상황에 맞게 대처하고 풀어 가는 방법을 배웠습니다.', en: 'Explored the causes and types of conflict, and learned ways to handle and resolve them.' },
  },

  // ───── 2026-1 ─────
  {
    id: 'data-structure', term: '2026-1', track: 'dsa',
    name: { ko: '자료구조', en: 'Data Structure' },
    langs: ['Python'],
    learned: {
      ko: 'Python으로 스택, 큐, 연결 리스트, 트리, 해시 테이블, 그래프를 구현하고 정렬·수행 시간을 비교했습니다.',
      en: 'Implemented stacks, queues, linked lists, trees, hash tables and graphs in Python, and compared sorting and running times.',
    },
    work: { ko: '정렬·수행 시간 비교 과제', en: 'Sorting & running-time comparison assignments' },
  },
  {
    id: 'programming-languages', term: '2026-1', track: 'programming',
    name: { ko: '프로그래밍언어론', en: 'Programming Languages' },
    langs: ['Racket'],
    learned: { ko: 'Racket으로 작은 인터프리터를 만들며 언어가 실행되는 방식을 배웠습니다.', en: 'Built a small interpreter in Racket and learned how a language actually runs.' },
    work: {
      ko: '기말 프로젝트: 중위식 → 후위식 계산기 (“Make Calculate Great Again!”)',
      en: 'Final project: infix → postfix calculator (“Make Calculate Great Again!”)',
    },
  },
  {
    id: 'logic-circuit', term: '2026-1', track: 'systems',
    name: { ko: '논리회로', en: 'Logic Circuit' },
    learned: {
      ko: '부울 대수와 논리 게이트부터 플립플롭, 조합·순차 논리회로와 레지스터·카운터 설계를 배웠습니다.',
      en: 'Learned Boolean algebra, logic gates, flip-flops, and how to design combinational and sequential circuits, registers and counters.',
    },
  },
  {
    id: 'data-science', term: '2026-1', track: 'data-ai',
    name: { ko: '데이터사이언스기초', en: 'Fundamentals of Data Science' },
    langs: ['Python', 'pandas', 'matplotlib', 'seaborn'],
    learned: {
      ko: 'Python으로 데이터 전처리와 시각화를 익히고, k-NN과 k-means를 직접 구현해 봤습니다.',
      en: 'Practiced data preprocessing and visualization in Python, and implemented k-NN and k-means from scratch.',
    },
    work: { ko: 'k-NN·k-means 구현 과제', en: 'From-scratch k-NN & k-means assignments' },
  },
  {
    id: 'unstructured-data', term: '2026-1', track: 'data-ai',
    name: { ko: '비정형데이터마이닝', en: 'Unstructured Data Mining' },
    langs: ['Python', 'networkx'],
    learned: {
      ko: '텍스트·네트워크·웹 크롤링 등 비정형 데이터 분석을 배우고, 토픽 모델링 팀 프로젝트를 이끌었습니다.',
      en: 'Learned unstructured data analysis—text, networks and web crawling—and led the topic modeling team project.',
    },
    link: { chapter: 'projects', id: 'topic-modeling', label: { ko: '토픽 모델링 프로젝트로 이어짐', en: 'Continues in the topic modeling project' } },
  },
  {
    id: 'calculus-1', term: '2026-1', track: 'math',
    name: { ko: '기초미적분학1', en: 'Elementary Calculus 1' },
    learned: {
      ko: '극한과 미분·적분, 수열과 급수 등 미적분학의 기초를 배웠습니다.',
      en: 'Learned the fundamentals of calculus: limits, differentiation, integration, sequences and series.',
    },
  },
  {
    id: 'ce-special-lecture', term: '2026-1', track: 'general',
    name: { ko: '컴퓨터공학부특강', en: 'Computer Engineering Special Lecture' },
    learned: {
      ko: '학과 교수님과 현직 엔지니어·연구원들의 세미나를 들으며 연구 분야와 실무 이야기를 접했습니다.',
      en: 'Attended seminars by department professors and industry engineers/researchers to hear about research areas and engineering practice.',
    },
  },
  {
    id: 'career-design', term: '2026-1', track: 'general',
    name: { ko: 'HUFS Career Design', en: 'HUFS Career Design' },
    learned: {
      ko: '자기분석과 IT 직무·채용 동향 탐색을 바탕으로 진로 계획과 커리어 로드맵을 정리했습니다.',
      en: 'Mapped out a career plan and roadmap through self-analysis and exploring IT roles and hiring trends.',
    },
  },

  // ───── 2026-2 (수강 중: learned 없음) ─────
  { id: 'algorithm', term: '2026-2', track: 'dsa', inProgress: true, langs: ['Python'], name: { ko: '알고리즘', en: 'Algorithm' } },
  { id: 'operating-system', term: '2026-2', track: 'systems', inProgress: true, langs: ['Pintos'], name: { ko: '운영체제', en: 'Operating System' } },
  { id: 'database', term: '2026-2', track: 'dsa', inProgress: true, langs: ['SQL'], name: { ko: '데이터베이스', en: 'Database' } },
  { id: 'oop', term: '2026-2', track: 'programming', inProgress: true, langs: ['Java', 'Python'], name: { ko: '객체지향프로그래밍', en: 'Object-Oriented Programming' } },
  { id: 'mobile-programming', term: '2026-2', track: 'programming', inProgress: true, langs: ['Kotlin'], name: { ko: '모바일프로그래밍', en: 'Mobile Programming' } },
]

// 규칙에 안 맞는 과목이 있으면 여기서 에러가 난다 (npm test에서 먼저 잡힘)
export const courseCatalog = new CourseCatalog(courseRecords, terms, tracks)
export const termLabel = (id: Term) => courseCatalog.termLabel(id)
export const trackLabel = (id: Track) => courseCatalog.trackLabel(id)

export type Talk = {
  date: string // 'YYYY.MM'
  title: L
  host?: L
  /** 티켓 묶음 맨 위 티켓에 쓰는 짧은 이름 */
  short?: L
}

// 기술·커리어 관련 비교과만. 심리검사·상담 등 정신건강 프로그램과 불합격 항목은 싣지 않는다. 최신순.
export const talks: Talk[] = [
  { date: '2026.05', title: { ko: 'NVIDIA Korea 김승규 대표 초청 특강', en: 'Guest lecture by the head of NVIDIA Korea' }, host: { ko: 'NVIDIA Korea', en: 'NVIDIA Korea' }, short: { ko: 'NVIDIA Korea 특강', en: 'NVIDIA Korea talk' } },
  { date: '2026.05', title: { ko: 'AI 외국어 학습 앱 개발 특강', en: 'Talk on building an AI language-learning app' } },
  { date: '2026.05', title: { ko: 'AI 튜터 활용법', en: 'How to use an AI tutor' } },
  { date: '2026.04', title: { ko: '창업특강 “선한영향력을 통한 브랜드 만들기”', en: 'Startup talk: “Building a brand through positive influence”' } },
  { date: '2026.04', title: { ko: '바이브 코딩으로 효율적인 도구 만들기', en: 'Building efficient tools with vibe coding' } },
  { date: '2026.01', title: { ko: '이공·자연계 IT 직무 취업특강', en: 'Career talk: IT jobs for science and engineering majors' } },
  { date: '2026.01', title: { ko: '미래직업 특강: 클라우드오픈소스', en: 'Future jobs talk: cloud open source' } },
  { date: '2026.01', title: { ko: 'HUFS English Writing Tutoring', en: 'HUFS English Writing Tutoring' } },
  { date: '2026.01', title: { ko: '면접 준비 특강', en: 'Interview preparation talk' } },
  { date: '2025.12', title: { ko: '자기소개서 특강', en: 'Cover letter talk' } },
  { date: '2025.12', title: { ko: '외대비전교육특강', en: 'HUFS vision education talk' } },
  { date: '2025.11', title: { ko: 'Notion 강의노트·일정관리', en: 'Notion for class notes and scheduling' } },
  { date: '2025.09', title: { ko: 'TESAT 자격증 프로그램', en: 'TESAT certification program' } },
  { date: '2025.09', title: { ko: 'Google AI Essentials', en: 'Google AI Essentials' } },
  { date: '2025.06', title: { ko: 'English Zone', en: 'English Zone' } },
  { date: '2025.05', title: { ko: '어니컴 양인집 회장 특강', en: 'Talk by Yang In-jip, chairman of Onycom' } },
]

export const csUi = {
  overline: 'CHAPTER 01',
  note: { ko: '수업 시간에 쓴 노트들', en: 'Notes from class' } satisfies L,
  gpa: {
    ko: `평점 ${gpa.value} / ${gpa.scale} · ${gpa.credits}학점`,
    en: `GPA ${gpa.value} / ${gpa.scale} · ${gpa.credits} credits`,
  } satisfies L,
  all: { ko: '전체', en: 'All' } satisfies L,
  allTerms: { ko: '모든 학기', en: 'All terms' } satisfies L,
  allTracks: { ko: '모든 분야', en: 'All tracks' } satisfies L,
  termsLabel: { ko: '학기별로 보기', en: 'Filter by term' } satisfies L,
  tracksLabel: { ko: '분야별로 보기', en: 'Filter by track' } satisfies L,
  courseCount: (n: number): L => ({ ko: `${n}과목`, en: n === 1 ? '1 course' : `${n} courses` }),
  resultCount: (n: number): L => ({ ko: `과목 ${n}개`, en: n === 1 ? '1 course shown' : `${n} courses shown` }),
  writing: { ko: '필기 중', en: 'In progress' } satisfies L,
  taking: { ko: '수강 중', en: 'In progress' } satisfies L,
  empty: { ko: '이 학기에는 이 분야 과목이 없어요', en: 'No courses in this track this term' } satisfies L,
  bookmark: '→ Ch.3',
  tickets: {
    count: (n: number): L => ({ ko: `티켓 ${n}장`, en: n === 1 ? '1 ticket' : `${n} tickets` }),
    open: (n: number): L => ({ ko: `비교과 특강 ${n}개, 목록 열기`, en: `${n} extracurricular talks, open list` }),
    title: { ko: '비교과 특강', en: 'Extracurricular talks' } satisfies L,
    sheetNote: { ko: '기술·커리어 관련 프로그램만 모았습니다.', en: 'Only tech- and career-related programs.' } satisfies L,
  },
  sheet: {
    overline: { ko: 'COURSE NOTE', en: 'COURSE NOTE' } satisfies L,
    talksOverline: { ko: 'TICKETS', en: 'TICKETS' } satisfies L,
    track: { ko: '분야', en: 'Track' } satisfies L,
    learned: { ko: '배운 것', en: 'What I learned' } satisfies L,
    work: { ko: '대표 과제', en: 'Main assignment' } satisfies L,
    none: { ko: '정리해 둔 노트는 아직 없어요.', en: 'No notes written up yet.' } satisfies L,
    host: { ko: '주관', en: 'Host' } satisfies L,
    continue: { ko: 'Ch.3에서 계속 →', en: 'Continue in Ch.3 →' } satisfies L,
  },
}
