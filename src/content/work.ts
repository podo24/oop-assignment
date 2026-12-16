import tutorBoard from '@/assets/photos/tutor-board.webp'
import councilPoster from '@/assets/photos/council-poster.webp'
import mentoringGate from '@/assets/photos/mentoring-gate.webp'
import mentoringMuseum from '@/assets/photos/mentoring-museum.webp'
import type { L, Lang } from './types'

export type Tag = 'start' | 'coffee' | 'culture' | 'abroad'
export type Session = {
  date: string | null // 'MM.DD' (2026) 또는 '2026.11' 또는 null(미정)
  place: L | null
  /** 도장 아래 짧은 이름. 모바일 4열 칸이 좁아 긴 장소명은 잘리거나 옆 칸과 붙는다. 없으면 place (시트 타임라인은 늘 place) */
  short?: L
  activity: L
  tag: Tag | Tag[]
  hours?: number
  status: 'done' | 'upcoming'
  /** upcoming 도장 아래 연필 라벨 */
  label?: L
  photo?: { src: string; alt: L; caption: L; width: number; height: number }
}

export const tagsOf = (s: Session): Tag[] => [s.tag].flat()

// 멘토링 회차 (2026.10.11 오케스트라 관람이 마지막, 7개월 12회차로 종료).
// 회차를 고치면 카드·시트·summary가 함께 갱신된다.
export const sessions: Session[] = [
  { date: '04.25', place: { ko: '영등포종합사회복지관', en: 'Community welfare center' }, short: { ko: '영등포 복지관', en: 'Welfare center' }, activity: { ko: '사전 교육 · 첫 만남', en: 'Training & first meeting' }, tag: 'start', hours: 5, status: 'done' },
  { date: '05.09', place: { ko: '카페', en: 'Café' }, activity: { ko: '일정 계획 · 진로 상담', en: 'Planning & career talk' }, tag: 'coffee', hours: 3, status: 'done' },
  { date: '05.16', place: { ko: '코엑스 마곡', en: 'COEX Magok' }, activity: { ko: '카페 디저트 페어 · 식물원', en: 'Café & Dessert Fair · Botanic Park' }, tag: 'coffee', hours: 7, status: 'done' },
  { date: '06.07', place: { ko: '킨텍스', en: 'KINTEX' }, activity: { ko: '카페 베이커리 페어 · 바리스타 대회', en: 'Café & Bakery Fair · Barista Championship' }, tag: 'coffee', hours: 6, status: 'done' },
  {
    date: '06.28', place: { ko: '혜화', en: 'Hyehwa' }, activity: { ko: '연극 관람', en: 'A play' }, tag: 'culture', hours: 6.5, status: 'done',
    photo: { src: mentoringGate, alt: { ko: '해 질 무렵의 흥인지문', en: 'Heunginjimun Gate at dusk' }, caption: { ko: '흥인지문 · 혜화 가는 길', en: 'Heunginjimun, on the way to Hyehwa' }, width: 1200, height: 1600 },
  },
  {
    date: '07.05', place: { ko: '국립중앙박물관', en: 'National Museum of Korea' }, short: { ko: '중앙박물관', en: 'Nat’l Museum' }, activity: { ko: '관람', en: 'Museum visit' }, tag: 'culture', hours: 5, status: 'done',
    photo: { src: mentoringMuseum, alt: { ko: '박물관에 선 불상 두 점', en: 'Two standing Buddha statues in a museum' }, caption: { ko: '국립중앙박물관', en: 'National Museum of Korea' }, width: 1200, height: 511 },
  },
  { date: '07.18', place: { ko: 'LP 카페', en: 'LP café' }, activity: { ko: 'LP 음악 카페 방문', en: 'LP music café visit' }, tag: ['coffee', 'culture'], hours: 4, status: 'done' },
  { date: '08.09', place: { ko: '카페', en: 'Café' }, activity: { ko: '중간 점검', en: 'Mid-program check-in' }, tag: 'coffee', hours: 1, status: 'done' },
  { date: '08.15', place: { ko: '코엑스', en: 'COEX' }, activity: { ko: '유학박람회', en: 'Study-abroad fair' }, tag: 'abroad', hours: 4, status: 'done' },
  { date: '09.13', place: { ko: '서울대입구', en: 'Seoul Nat’l Univ. Stn.' }, short: { ko: '서울대입구', en: 'SNU Stn.' }, activity: { ko: '원데이 미디 작곡·편곡 클래스', en: 'MIDI composition class' }, tag: 'culture', hours: 3, status: 'done' },
  { date: '09.20', place: { ko: '경복궁', en: 'Gyeongbokgung' }, short: { ko: '경복궁', en: 'Gyeongbok Palace' }, activity: { ko: '관람 · 책멍', en: 'Palace visit & quiet reading' }, tag: 'culture', hours: 5.5, status: 'done' },
  { date: '10.11', place: { ko: '서울국제음악제', en: 'Seoul Int’l Music Festival' }, short: { ko: '서울국제 음악제', en: 'Int’l Music Festival' }, activity: { ko: '오케스트라 관람 · 마무리', en: 'Orchestra concert & wrap-up' }, tag: 'culture', hours: 3.5, status: 'done' },
]

// 완료 회차·전체·시간·진행 여부는 전부 sessions에서 계산한다.
const doneSessions = sessions.filter((s) => s.status === 'done')
export const sessionStats = {
  done: doneSessions.length,
  total: sessions.length,
  hours: Math.round(doneSessions.reduce((n, s) => n + (s.hours ?? 0), 0)),
  inProgress: doneSessions.length < sessions.length,
}
const stats = sessionStats.inProgress
  ? { ko: `지금까지 ${sessionStats.done}번, 약 ${sessionStats.hours}시간`, en: `${sessionStats.done} sessions (~${sessionStats.hours} hours) so far` }
  : { ko: `모두 ${sessionStats.done}번, 약 ${sessionStats.hours}시간`, en: `${sessionStats.done} sessions (~${sessionStats.hours} hours) in total` }

const mentoringLine = {
  ko: '커피·음악·유학에 관심 있는 고1 멘티와 7개월 동안 관심사에 맞춘 현장을 함께 다녔습니다.',
  en: 'Over seven months, I explored careers with a high-school freshman through outings tailored to their interests in coffee, music, and studying abroad.',
}

export type WorkItem = {
  id: 'tutor' | 'council' | 'it-assistant' | 'mentoring' | 'server-team'
  org: L
  role: L
  period: { start: string; end: string | null } // 'YYYY-MM', null = 진행 중
  summary: L // 스크랩북·목록 뷰의 한 줄 설명
  /** 모바일 덱 카드 요약 (없으면 summary). 오브제에 이미 보이는 숫자를 빼서 두 줄에 들어가게 */
  cardSummary?: L
  headline: L // 시트 제목 아래 한 줄
  context: L // 어떤 상황이었나
  details: L[] // 한 일
  learned: L // 배운 것
  keywords: L[]
  photos?: string[]
  photoAlts?: L[]
  quote?: { text: string; author: string }
  object: 'board' | 'poster' | 'badge' | 'stampcard' | 'terminal'
}

const items: WorkItem[] = [
  {
    id: 'tutor',
    org: { ko: '학원', en: 'Private academy' },
    role: { ko: '수학 전담 강사', en: 'Math instructor' },
    period: { start: '2025-03', end: null },
    summary: {
      ko: '중2 학생 3명으로 시작해, 지금은 중1부터 중3까지 약 20명을 전담하고 있습니다.',
      en: 'Started with three 8th-graders; now I teach about 20 middle-school students across grades 7 to 9.',
    },
    headline: {
      ko: '공식보다 개념을, 최대한 쉽고 재밌게 가르칩니다.',
      en: 'Concepts over formulas, taught as simply and enjoyably as I can.',
    },
    context: {
      ko: '2025년 3월, 중2 학생 3명을 맡으며 시작했습니다. 그해 여름방학부터 중1까지 맡게 됐고, 2026년부터는 중1부터 중3까지 약 20명의 수학을 전담하고 있습니다.',
      en: 'I started in March 2025 with three 8th-grade students. From that summer vacation I took on 7th graders too, and since 2026 I have been the sole math instructor for about 20 students across grades 7 to 9.',
    },
    details: [
      { ko: '개념을 가장 중요하게 생각합니다. 공식을 외우게 하기보다 왜 그런지를 쉽고 재밌게 설명하려고 합니다.', en: 'Concepts come first. Rather than making students memorize formulas, I try to explain why they work, simply and in a fun way.' },
      { ko: '중학교 개념이 고등학교 개념과 어떻게 이어지는지 연결해서 가르칩니다.', en: 'I connect middle-school concepts to how they lead into high-school ones.' },
      { ko: '학교별 기출을 분석해 내신 대비 예상 문제와 시험지를 직접 만듭니다.', en: 'I analyze each school’s past exams and write practice problems and test papers for school-exam prep myself.' },
      { ko: '학생마다 막히는 지점이 달라, 설명 방식과 숙제를 학생별로 다르게 줍니다.', en: 'Every student gets stuck in a different place, so I vary the explanation and the homework from student to student.' },
      { ko: '세 학년의 수업·시험 일정을 함께 관리합니다.', en: 'I manage class and exam schedules across all three grades.' },
    ],
    learned: {
      ko: '설명은 내가 아는 방식이 아니라 듣는 사람이 이해하는 순서로 풀어야 전달됩니다. 같은 개념도 학생마다 막히는 지점이 다르다는 걸 매 수업마다 체감합니다.',
      en: 'An explanation only lands when it follows the listener’s order, not mine. Every class reminds me that students get stuck on the same concept in completely different places.',
    },
    keywords: [
      { ko: '개념 중심 수업', en: 'Concept-first teaching' },
      { ko: '시험 출제', en: 'Exam writing' },
      { ko: '맞춤 강의', en: 'Tailored lessons' },
      { ko: '일정 관리', en: 'Schedule management' },
    ],
    photos: [tutorBoard],
    photoAlts: [{
      ko: '학생들이 화이트보드에 그려준 선생님 얼굴 낙서',
      en: 'Doodles of the teacher’s face that students drew on a whiteboard',
    }],
    object: 'board',
  },
  {
    id: 'council',
    org: { ko: "제46대 총학생회 비상대책위원회 '溫:UR'", en: "46th Student Council Emergency Committee '溫:UR'" },
    role: { ko: '수습간부(사무)', en: 'Junior officer (Admin)' },
    period: { start: '2025-03', end: '2025-12' },
    summary: {
      ko: '축제 현장부터 순찰, 문의 응대, 전산 정리까지 학생회의 뒤편을 맡았습니다.',
      en: 'From the festival floor to patrols, inquiries and digital record-keeping, I covered the council’s behind-the-scenes work.',
    },
    headline: {
      ko: '행사가 문제없이 돌아가도록 뒤편의 운영을 맡았습니다.',
      en: 'I handled the behind-the-scenes operations that keep events running smoothly.',
    },
    context: {
      ko: "선거로 총학생회가 꾸려지지 않은 해, 비상대책위원회 '溫:UR'이 학생회 운영을 이어받았습니다. 그 안에서 수습간부로 사무를 맡았습니다.",
      en: 'In a year when no student council was elected, the Emergency Committee ‘溫:UR’ took over running it. Within it, I handled administration as a junior officer.',
    },
    details: [
      { ko: '이틀간 열린 축제에서 부스와 동선, 안전을 살피며 아침부터 밤까지 현장을 관리했습니다.', en: 'During the two-day festival I watched over booths, foot traffic and safety, managing the site from morning to night.' },
      { ko: '행사 중 교내를 순찰했고, 가을철에는 명수당 일대 인원을 통제했습니다.', en: 'I patrolled the campus during events and, in autumn, controlled crowds around Myeongsudang.' },
      { ko: '주 1~2일 학생회실에서 상시 근무하며 학생 문의를 받았습니다.', en: 'I staffed the student council office on standing duty one to two days a week and answered student inquiries.' },
      { ko: '흩어진 신청서와 참여 자료를 전산으로 취합하고, 다음 사람이 바로 쓸 수 있게 정리했습니다.', en: 'I gathered scattered applications and participation records digitally and organized them so the next person could use them right away.' },
      { ko: '정기 총회 같은 중요한 행사에서는 늘 마지막까지 남아 마무리했습니다.', en: 'At major events such as the regular general assembly, I was always the last to leave, wrapping things up.' },
    ],
    learned: {
      ko: '행사 하나를 열기까지 보이지 않는 준비가 훨씬 많고, 자료를 미리 정리해 두면 결국 모두의 시간을 아낀다는 걸 배웠습니다.',
      en: 'I learned that unseen preparation far outweighs what shows at any event, and keeping records organized early ends up saving everyone time.',
    },
    keywords: [
      { ko: '현장 운영', en: 'On-site operations' },
      { ko: '인원 통제', en: 'Crowd control' },
      { ko: '문의 응대', en: 'Handling inquiries' },
      { ko: '전산 정리', en: 'Digital record-keeping' },
    ],
    photos: [councilPoster],
    photoAlts: [{
      ko: "총학생회 '溫:UR' 수습간부 모집 포스터",
      en: "Recruitment poster for the '溫:UR' student council junior officers",
    }],
    object: 'poster',
  },
  {
    id: 'it-assistant',
    org: { ko: '한국외대 글로벌캠퍼스 전산실', en: 'HUFS Global Campus IT Office' },
    role: { ko: '전산 조교', en: 'IT assistant' },
    period: { start: '2026-03', end: '2026-08' },
    summary: {
      ko: '학기 중엔 문의를 받고, 방학엔 교내 PC를 100대 넘게 세팅했습니다.',
      en: 'During the semester I took inquiries; over vacation I set up more than 100 campus PCs.',
    },
    headline: {
      ko: "'컴퓨터가 안 돼요'를 가장 먼저 듣는 사람이었습니다.",
      en: 'I was the first person to hear “my computer isn’t working.”',
    },
    context: {
      ko: '2026년 3월부터 8월까지 6개월 동안 학교 전산실에서 조교로 일했습니다. 학기 중에는 문의 대응을, 방학에는 PC 세팅을 주로 맡았습니다.',
      en: 'From March to August 2026, six months, I worked as an assistant in the school IT office. I mostly handled inquiries during the semester and PC setup during vacation.',
    },
    details: [
      { ko: '학기 중에는 전산실에서 대기하며 문의를 받았습니다. 증상을 정리해 담당자에게 정확히 전달했습니다.', en: 'During the semester I waited at the IT office and took inquiries. I summarized the symptoms and passed them to the person in charge accurately.' },
      { ko: '간단한 문제는 직접 처리한 뒤, 맞게 처리했는지 담당자에게 확인받았습니다.', en: 'I fixed simple problems myself, then had the person in charge confirm I had handled them correctly.' },
      { ko: '방학에는 실습실과 교내 곳곳의 PC에 Windows를 설치하고 소프트웨어를 세팅했습니다. 합치면 100대가 훌쩍 넘습니다.', en: 'During vacation I installed Windows and set up software on PCs in labs and around campus. Altogether, well over 100 machines.' },
      { ko: '한 대라도 빠지면 그 자리의 수업이 멈추기 때문에, 한 대씩 꼼꼼하게 체크했습니다.', en: 'If even one machine was missed, the class at that seat would stall, so I checked them one by one, carefully.' },
    ],
    learned: {
      ko: "사용자는 오류 메시지가 아니라 '안 된다'로 말합니다. 증상을 정리해 원인에 가깝게 전달하던 습관이 지금도 디버깅하거나 이슈를 정리할 때 도움이 됩니다.",
      en: 'Users don’t speak in error messages; they say “it doesn’t work.” The habit of organizing symptoms to narrow down the cause still helps whenever I debug or write up issues.',
    },
    keywords: [
      { ko: '문의 대응', en: 'Handling inquiries' },
      { ko: 'Windows 세팅', en: 'Windows setup' },
      { ko: '장비 점검', en: 'Equipment checks' },
      { ko: '꼼꼼함', en: 'Attention to detail' },
    ],
    object: 'badge',
  },
  {
    id: 'mentoring',
    org: { ko: '초록우산 모두누리 멘토링', en: 'ChildFund Modunuri Mentoring' },
    role: { ko: '멘토', en: 'Mentor' },
    period: { start: '2026-04', end: '2026-10' },
    summary: {
      ko: `${mentoringLine.ko} ${stats.ko}`,
      en: `${mentoringLine.en} ${stats.en}`,
    },
    // 덱 카드 위 스탬프 카드에 회차·시간(12 / 12 완주 · ≈ 54h)이 이미 있다
    cardSummary: mentoringLine,
    headline: {
      ko: '답을 알려주기보다, 직접 보고 고를 수 있는 곳에 데려가려 했습니다.',
      en: 'Rather than giving answers, I tried to take them to places where they could see and choose for themselves.',
    },
    context: {
      ko: '2026년 4월부터 10월까지 초록우산 아동멘토링 프로그램의 멘토로 참여해 고1 멘티와 12회차를 함께했습니다. 직업흥미검사에서 커피 외에 음악·예술 흥미도 높다는 걸 확인한 뒤, 한 분야에 갇히지 않도록 다양한 체험으로 코스를 넓혔습니다.',
      en: 'From April to October 2026, I mentored a high-school freshman across 12 sessions in the ChildFund Modunuri program. After a career-interest test revealed strong curiosity in music and arts alongside coffee, I broadened our outings so they would not feel locked into one path.',
    },
    details: [
      { ko: '직업흥미검사와 대화를 바탕으로 12회차 코스를 직접 기획했습니다. 박물관 해설처럼 지루해하거나 1:1 상담을 부담스러워하는 반응을 보며 다음 회차 방식을 바로 조정했습니다.', en: 'Planned all 12 sessions around career-interest results and conversations, adjusting the format whenever a session felt too lecture-heavy or overwhelming.' },
      { ko: '카페 디저트·베이커리 페어에서 스페셜티 원두와 기구를 체험하고, 청소년 바리스타 대회(WYBC)를 참관했습니다.', en: 'Visited café, dessert and bakery fairs to taste specialty beans and inspect equipment, and watched the World Young Barista Championship.' },
      { ko: 'LP 음악 카페, MIDI 작곡·편곡 원데이 클래스, 서울국제음악제 오케스트라 공연, 연극, 경복궁·야외 독서 등 음악·문화 체험을 함께했습니다.', en: 'Explored music and culture together: an LP music café, a MIDI arrangement class, an orchestra concert, a play, Gyeongbokgung and an outdoor reading event.' },
      { ko: '호주 유학박람회에 동행해 워킹홀리데이 강연을 듣고, 중간 점검에서 멘티가 직접 원하는 활동을 고르도록 비중을 넓혔습니다.', en: 'Attended an Australian study-abroad fair for a working-holiday talk, and used our mid-program check-in to give the mentee more say in choosing outings.' },
      { ko: 'Notion으로 12회차 일정·예산·영수증을 정리하고 매 회차 활동일지를 작성했습니다.', en: 'Tracked all 12 schedules, budgets and receipts in Notion and wrote an activity report after each session.' },
    ],
    learned: {
      ko: '계획을 완벽하게 짜는 것보다 현장에서 멘티의 반응을 보고 바로 방향을 바꾸는 게 훨씬 중요했습니다. 지루해하면 해설을 줄이고, 부담스러워하면 방식을 바꾸며 12회차를 채웠습니다.',
      en: 'Reading the mentee’s reactions on the spot and adjusting course mattered far more than sticking to a fixed plan—cutting lectures when they grew tired and changing formats when something felt intimidating.',
    },
    keywords: [
      { ko: '맞춤 기획', en: 'Tailored planning' },
      { ko: '멘토링', en: 'Mentoring' },
      { ko: '진로 탐색', en: 'Career exploration' },
      { ko: '일정·예산 관리', en: 'Schedule & budget' },
    ],
    quote: {
      text: 'The best teachers are those who show you where to look, but don’t tell you what to see.',
      author: 'Alexandra K. Trenfor',
    },
    object: 'stampcard',
  },
  {
    id: 'server-team',
    org: { ko: '컴퓨터공학부 서버 개발팀', en: 'CSE Server Team' },
    role: { ko: '팀원', en: 'Member' },
    period: { start: '2026-09', end: null },
    summary: {
      ko: 'Slurm·Kubernetes 기반 학과 GPU 클러스터의 기능 개발과 보안 운영을 맡고 있습니다.',
      en: 'Developing features and handling security operations for the department’s Slurm and Kubernetes GPU cluster.',
    },
    headline: {
      ko: '학과 GPU 클러스터의 기능을 직접 만들고, 보안 패치까지 운영 서버에 적용했습니다.',
      en: 'Built cluster features and rolled out security hardening on the department’s live GPU servers.',
    },
    context: {
      ko: '2026년 9월부터 Slurm과 Kubernetes로 돌아가는 학과 GPU 클러스터를 관리하는 팀에서 활동하고 있습니다. 테스트 서버에서 먼저 검증한 뒤 운영 서버에 반영하는 흐름으로 기능 개선과 보안 대응을 맡고 있습니다.',
      en: 'Since September 2026, I have been part of the team running the department’s Slurm and Kubernetes GPU cluster. I handle feature work and security hardening, always validating on a test server before rolling out to production.',
    },
    details: [
      {
        ko: 'Slurm 계정별 최대 실행시간 연장 기능을 설계·구현해 운영 서버에 배포했습니다. Account 기본 한도와 User 개별 연장 한도를 분리하고, 작업 제출 전 검증 로직도 함께 수정했습니다.',
        en: 'Designed, built and deployed a per-user Slurm max-walltime extension feature. Separated default account limits from individual user extensions, and updated the pre-submission validation logic to match.',
      },
      {
        ko: '테스트 서버 검증 중 연장 상태에서 대기(PENDING) 중인 Job이 있을 때 한도를 해제하면 무기한 대기하는 버그를 발견해, 대기 Job이 있으면 한도 축소·해제를 막도록 보완했습니다.',
        en: 'Caught a bug on the test server where revoking an extension left PENDING jobs stuck indefinitely, and fixed it by blocking limit reductions whenever the user has queued jobs.',
      },
      {
        ko: 'Linux 커널 보안 취약점에 재부팅 없이 임시 대응할 수 있도록 패킷 차단 규칙을 작성하고, 로컬 → 테스트 → 운영 순으로 검증·적용했습니다.',
        en: 'Wrote a packet-filtering mitigation for a Linux kernel vulnerability without requiring a reboot, validating and rolling it out across local, test and production servers.',
      },
      {
        ko: '외부 포트 노출과 비정상 접속 시도를 점검해 방화벽과 접속 제한 정책(자동 롤백 안전장치 포함)을 테스트·운영 서버에 단계 적용했습니다. 적용 중 발생한 Job 제출 오류도 방화벽이 아닌 클러스터 인증서 참조 문제임을 찾아 해결했습니다.',
        en: 'Audited exposed ports and suspicious login attempts, then rolled out firewall and access-control policies (with auto-rollback safeguards) across test and production. Also traced a job-submission failure during rollout to a stale cluster certificate reference and fixed it.',
      },
    ],
    learned: {
      ko: '운영 서버 작업은 기능 구현보다 안전장치가 먼저라는 걸 배웠습니다. 백업, 자동 롤백 타이머, 테스트 서버 선검증처럼 사고를 막는 절차를 몸으로 익혔습니다.',
      en: 'I learned that on live servers, safeguards come before the change itself—backups, auto-rollback timers and staging verification are what keep operations safe.',
    },
    keywords: [
      { ko: 'Slurm', en: 'Slurm' },
      { ko: 'Kubernetes', en: 'Kubernetes' },
      { ko: 'Linux 보안', en: 'Linux security' },
      { ko: '인프라 운영', en: 'Infrastructure ops' },
    ],
    object: 'terminal',
  },
]

// 시작일 내림차순 (최신이 위)
export const work = items.toSorted((a, b) => b.period.start.localeCompare(a.period.start))

export const formatPeriod = ({ start, end }: WorkItem['period'], lang: Lang) =>
  `${start.replace('-', '.')} — ${end ? end.replace('-', '.') : lang === 'ko' ? '현재' : 'Present'}`

// Work 챕터 UI 문구
export const workUi = {
  overline: 'CHAPTER 02',
  sheetOverline: 'CHAPTER 02 · WORK',
  note: { ko: '사람과 시스템 사이에서', en: 'Between people and systems' } satisfies L,
  viewLabel: { ko: '보기 방식', en: 'View mode' } satisfies L,
  scrapbook: { ko: '스크랩북', en: 'Scrapbook' } satisfies L,
  list: { ko: '목록으로 보기', en: 'List view' } satisfies L,
  // 밤의 별자리 "포도자리": 연결 순서와 별 옆 라벨
  constellation: {
    // 별을 잇는 두 갈래: 윗줄 왼쪽→오른쪽, 아랫줄 왼쪽→오른쪽 (줄 사이는 잇지 않는다)
    routes: [['tutor', 'council', 'it-assistant'], ['mentoring', 'server-team']] as WorkItem['id'][][],
    labels: {
      tutor: { ko: '2025.03 강사', en: '2025.03 Tutor' },
      council: { ko: '2025.03 학생회', en: '2025.03 Council' },
      'it-assistant': { ko: '2026.03 조교', en: '2026.03 IT desk' },
      mentoring: { ko: '2026.04 멘토링', en: '2026.04 Mentor' },
      'server-team': { ko: '2026.09 서버팀', en: '2026.09 Server' },
    } satisfies Record<WorkItem['id'], L>,
  },
  grade: {
    title: { ko: '담당 학년표', en: 'Classes I teach' } satisfies L,
    cols: [
      { ko: '중1', en: 'G7' },
      { ko: '중2', en: 'G8' },
      { ko: '중3', en: 'G9' },
    ] satisfies L[],
    taught: { ko: '담당', en: 'Teaching' } satisfies L,
    // taught = 칠해지는 열 index. memo는 손글씨 두 줄 (\n에서 끊는다)
    rows: [
      { label: { ko: '2025.03', en: 'Mar 2025' } satisfies L, taught: [1], memo: { ko: '첫 수업\n3명', en: 'First class\n3 students' } satisfies L },
      { label: { ko: '2025 여름방학', en: 'Summer 2025' } satisfies L, taught: [0, 1] },
      { label: { ko: '2026.03', en: 'Mar 2026' } satisfies L, taught: [0, 1, 2], memo: { ko: '전담!\n약 20명', en: 'Lead\n~20 students' } satisfies L },
    ],
    stamp: { ko: '전담', en: 'Lead' } satisfies L,
  },
  councilStamp: '溫:UR 46th',
  badgeTitle: { ko: 'STAFF · 전산실', en: 'STAFF · IT Office' } satisfies L,
  badgeName: { ko: '이정빈', en: 'Lee Jeongbin' } satisfies L,
  badgePeriod: '2026.03 — 08',
  tour: {
    title: 'STAMP TOUR',
    upcoming: { ko: '예정', en: 'Upcoming' } satisfies L,
    legend: { coffee: { ko: '커피', en: 'Coffee' }, culture: { ko: '음악·문화', en: 'Music & culture' }, abroad: { ko: '유학', en: 'Abroad' } } satisfies Record<'coffee' | 'culture' | 'abroad', L>,
    progress: (st: typeof sessionStats): L => {
      const h = `≈ ${st.hours}h`
      return st.inProgress
        ? { ko: `${st.done} / ${st.total} · 진행 중 · ${h}`, en: `${st.done} / ${st.total} · in progress · ${h}` }
        : { ko: `${st.total} / ${st.total} 완주 · ${h}`, en: `${st.total} / ${st.total} completed · ${h}` }
    },
  },
  tutorMemo: { ko: '학생들이 그려줌!', en: 'Drawn by my students!' } satisfies L,
  terminalMemo: { ko: '운영 서버 배포·보안까지!', en: 'Live deploys & security!' } satisfies L,
  councilMemo: { ko: '축제 이틀 내내 학교에서 살았음', en: 'Basically lived on campus both festival days' } satisfies L,
  itStamp: '100+ PCs',
  sheet: {
    context: { ko: '어떤 상황이었나', en: 'CONTEXT' } satisfies L,
    did: { ko: '한 일', en: 'WHAT I DID' } satisfies L,
    learned: { ko: '배운 것', en: 'WHAT I LEARNED' } satisfies L,
  },
  photoCaption: {
    council: { ko: '모집 포스터', en: 'Recruitment poster' } satisfies L,
  },
}
