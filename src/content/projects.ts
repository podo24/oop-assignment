import polyfoldShot from '@/assets/photos/proj-polyfold.webp'
import type { L, Lang } from './types'

export type Project = {
  id: 'podo-server' | 'topic-modeling' | 'cnn' | 'polyfold'
  feature: string
  status?: 'in-progress'
  title: L
  /** 목차 탭에 쓰는 짧은 이름 */
  tab: L
  deck: L
  meta: { period: string; kind: L; role?: L; stack: string[] }
  sections: { heading: L; body: L }[]
  quote?: { text: L; source: L }
  stats?: { label: L; value: string }[]
  /** image는 w·h(원본 픽셀)를 적어 둔다: 시트가 열릴 때 글이 밀리지 않게 자리를 먼저 잡는다 */
  evidence?: { kind: 'terminal' | 'image' | 'video'; text?: string; src?: string; w?: number; h?: number; caption: L }[]
  links?: { label: L; href: string }[]
}

// 키·.env·내부 경로·보안 우회가 될 세부는 싣지 않는다. 설계 원칙 수준만.
export const projects: Project[] = [
  {
    id: 'podo-server',
    feature: 'FEATURE 01',
    status: 'in-progress',
    title: { ko: 'Podo-Server', en: 'Podo-Server' },
    tab: { ko: 'Podo-Server', en: 'Podo-Server' },
    deck: {
      ko: 'FiveM 롤플레이 서버의 백엔드를 처음부터 설계하고 만들고 있습니다.',
      en: 'I’m designing and building the backend of a FiveM roleplay server from scratch.',
    },
    meta: {
      period: '2026.08 — ', // 진행 중이면 뒤에 projectsUi.ongoing이 붙는다
      kind: { ko: '개인 프로젝트', en: 'Personal project' },
      stack: ['TypeScript', 'Fastify', 'Drizzle ORM', 'PostgreSQL', 'Docker', 'Lua', 'React'],
    },
    sections: [
      {
        heading: { ko: '게임 서버와 백엔드를 나눈 이유', en: 'Why the backend is separate from the game server' },
        body: {
          ko: '잔액이나 인벤토리 같은 공유 상태는 게임 서버가 재시작되거나 멈춰도 어긋나면 안 됩니다. 그래서 게임 서버와 별도로 도는 REST 백엔드를 두고, 일관성은 DB 트랜잭션과 행 잠금으로 지키도록 설계했습니다.',
          en: 'Shared state like balances and inventories must not drift, even when the game server restarts or freezes. So I put a REST backend next to the game server, and designed it to keep data consistent with DB transactions and row locks.',
        },
      },
      {
        heading: { ko: '클라이언트를 믿지 않기', en: 'Not trusting the client' },
        body: {
          ko: '플레이어가 보낸 값은 그대로 믿지 않습니다. 누가 요청했는지는 서버가 세션에서 직접 꺼내고, 입력은 형식 검증(zod)과 의미 검증(도메인 로직)을 두 번 거칩니다. 마지막으로 DB 제약조건으로 한 번 더 막습니다.',
          en: 'Nothing a player sends is trusted. The server reads who is asking from the session itself, and every input goes through two checks: format validation (zod) and semantic validation (domain logic), backed up by DB constraints.',
        },
      },
      {
        heading: { ko: '타입으로 강제하는 규칙', en: 'Rules enforced by types' },
        body: {
          ko: '에러 코드는 `도메인_대상_상태` 형식이고, 형식을 어기면 컴파일이 되지 않게 타입으로 막았습니다. 아이템 목록 같은 정의는 공유 패키지 하나에 두고 백엔드·게임·UI가 같이 씁니다.',
          en: 'Error codes follow a `DOMAIN_TARGET_STATE` format, and the types make anything else fail to compile. Definitions such as the item list live in one shared package that the backend, the game and the UI all use.',
        },
      },
      {
        heading: { ko: '지금 하고 있는 것', en: 'What I’m working on now' },
        body: {
          ko: '캐릭터, 조직, 은행(계좌·ATM·이체), 인벤토리 기능을 만들었고, 게임 쪽 스크립트를 Lua에서 TypeScript로 옮기는 중입니다.',
          en: 'I’ve built characters, organizations, banking (accounts, ATMs, transfers) and inventory, and I’m now moving the in-game scripts from Lua to TypeScript.',
        },
      },
    ],
    quote: {
      text: { ko: 'RP 서버는 실서비스다. 익스플로잇 하나가 서버 경제를 무너뜨린다.', en: 'An RP server is a live service. One exploit can wreck the server’s economy.' },
      source: { ko: '프로젝트 작업 원칙 문서에서', en: 'From the project’s working-principles doc' },
    },
    evidence: [
      {
        kind: 'terminal',
        text: `$ npm test -w backend
✔ 계좌 생성 검증 (account.test.ts)
✔ ATM 입출금 트랜잭션 검증 (atm.test.ts)
  ✔ 3. 출금 시 슬롯 부족(All-or-Nothing): 이체까지 롤백되어 잔액이 보존된다
  ✔ 5. 출금 멱등성: 같은 idempotencyKey로 2번 호출 시 현금이 1번만 생긴다
✔ 이체 로직 검증 (transfer.test.ts)
  ✔ 3. 동시성 합계 검증: Promise.all로 10건 동시 실행 시 모두 성공하고 합계가 유지된다
  ✔ 4. 락(Lock) 검증: 잔액 1000원 계좌에서 600원 이체 10건 동시 실행 시 1건만 성공하고 9건은 잔액 부족 에러가 난다
✔ 권한 판정 (group.test.ts)
  ✔ 거부된 부여는 감사 로그를 남기지 않는다
✔ 인벤토리 도메인 로직 검증 (inventory.test.ts)
  ✔ 1. 복사 방지: 출발지를 떠나는 동시 이동 시 정확히 한쪽만 성공하고 총량이 보존된다
✔ 드롭 및 줍기 시스템 검증 (inventory.test.ts)
  ✔ 두 명이 마지막 스택을 두고 경쟁 -> 진 쪽은 INVENTORY_NOT_FOUND, 드롭은 삭제됨
✔ 총 공급량 감사 검증 (auditSupply.test.ts)
ℹ tests 94 · suites 11 · pass 94 · fail 0`,
        caption: { ko: '실제 테스트 실행 결과에서 일부 발췌 (2026.10)', en: 'Excerpt from an actual test run (Oct 2026)' },
      },
    ],
    stats: [
      { label: { ko: '커밋 (2026.09 기준)', en: 'Commits (Sep 2026)' }, value: '38' },
      { label: { ko: '테스트 · 전부 통과', en: 'Tests, all passing' }, value: '94' },
      { label: { ko: '도메인', en: 'Domains' }, value: '4' },
    ],
  },
  {
    id: 'topic-modeling',
    feature: 'FEATURE 02',
    title: { ko: '항암제 특허 공백 분석', en: 'Finding Gaps in Cancer-Drug Patents' },
    tab: { ko: '특허 공백 분석', en: 'Patent Gaps' },
    deck: {
      ko: '10년 치 항암제 특허에서 토픽을 뽑아, 상대적으로 연구가 덜 된 암종을 찾았습니다.',
      en: 'I pulled topics out of ten years of cancer-drug patents to find the cancer types that are relatively under-researched.',
    },
    meta: {
      period: '2026.05',
      kind: { ko: '비정형데이터마이닝 팀 프로젝트', en: 'Unstructured Data Mining team project' },
      role: { ko: '조장 · 코드 전담', en: 'Team lead · all the code' },
      stack: ['Python', 'BERTopic', 'PatentSBERTa', 'pandas', 'multiprocessing'],
    },
    sections: [
      {
        heading: { ko: '데이터', en: 'Data' },
        body: {
          ko: '2017~2026년 항암제 특허를 모아 중복 특허(패밀리 특허)를 제거하고, 제목과 초록을 합쳐 분석용 텍스트를 만들었습니다. 전처리는 멀티프로세싱으로 나눠 돌렸습니다.',
          en: 'I collected cancer-drug patents from 2017 to 2026, removed duplicates (patent families), and joined each title and abstract into one text for analysis. Preprocessing ran in parallel with multiprocessing.',
        },
      },
      {
        heading: { ko: '토픽 추출', en: 'Topic extraction' },
        body: {
          ko: '일반 문장용 임베딩 대신 특허 문서에 맞춘 PatentSBERTa를 써서 BERTopic으로 약 320개의 토픽을 뽑았습니다. 국가명·단위·파일 확장자처럼 상위 토픽을 오염시키는 단어는 불용어로 걸렀습니다.',
          en: 'Instead of a general sentence embedding, I used PatentSBERTa, which is tuned for patent text, and extracted about 320 topics with BERTopic. Words that polluted the top topics, such as country names, units and file extensions, were filtered out as stop words.',
        },
      },
      {
        heading: { ko: '막힌 지점', en: 'Where I got stuck' },
        body: {
          ko: '특허에 나오는 암 종류를 세려고 했는데, 드문 암은 공개된 목록에 이름이 빠져 있는 경우가 많았습니다. 그래서 뽑은 토픽을 근거로 LLM으로 암 목록과 유의어 초안을 만든 뒤, 직접 검토해 집계 기준으로 썼습니다.',
          en: 'I wanted to count which cancer types appear in the patents, but rarer cancers were often missing from public lists. So I used an LLM to draft a cancer list and synonyms from the extracted topics, reviewed it by hand, and used it as the counting standard.',
        },
      },
      {
        heading: { ko: '결과', en: 'Result' },
        body: {
          ko: '유방암·폐암 등은 1,000건이 넘는 반면 담도·담낭암은 상대적으로 적었습니다. 이 공백을 보고 담도암으로 범위를 좁혀 데이터를 다시 모으고 토픽을 추출했습니다(약 40개).',
          en: 'Breast and lung cancer, among others, passed 1,000 patents, while biliary and gallbladder cancer had relatively few. Seeing that gap, I narrowed the scope to biliary cancer, collected the data again and extracted topics (about 40).',
        },
      },
      {
        heading: { ko: '팀 운영', en: 'Working as a team' },
        body: {
          ko: '팀원들이 코드를 이어받을 수 있도록 함수마다 의도와 입출력을 위키에 정리했습니다.',
          en: 'So teammates could pick up the code, I wrote down each function’s purpose and its inputs and outputs in the wiki.',
        },
      },
    ],
    stats: [
      { label: { ko: '기간', en: 'Patent years' }, value: '2017–2026' },
      { label: { ko: '토픽', en: 'Topics' }, value: '≈320' },
      { label: { ko: '커밋', en: 'Commits' }, value: '23' },
    ],
    links: [
      { label: { ko: 'GitHub', en: 'GitHub' }, href: 'https://github.com/podo24/Unstructured_Data_Team_6' },
      { label: { ko: 'Wiki', en: 'Wiki' }, href: 'https://github.com/podo24/Unstructured_Data_Team_6/wiki' },
    ],
  },
  {
    id: 'cnn',
    feature: 'FEATURE 03',
    title: { ko: 'CNN 튜닝 실험', en: 'Tuning a Small CNN' },
    tab: { ko: 'CNN 튜닝', en: 'CNN Tuning' },
    deck: {
      ko: '작은 CNN 하나로 배치 크기, 층 구성, 학습률을 하나씩 바꿔 가며 테스트 정확도를 69.8%에서 81.2%까지 올렸습니다.',
      en: 'With one small CNN, I changed batch size, layers and learning rate one at a time and raised test accuracy from 69.8% to 81.2%.',
    },
    meta: {
      period: '2025.06',
      kind: { ko: 'AI공학개론 Project 1 · 개인', en: 'Intro to AI Engineering, Project 1 · solo' },
      stack: ['Python', 'PyTorch', 'CUDA'],
    },
    sections: [
      {
        heading: { ko: '환경', en: 'Setup' },
        body: {
          ko: '개인 PC(RTX 4060)에서 학습하려고 CUDA를 지원하는 PyTorch로 다시 설치했습니다. 에폭마다 테스트 정확도를 출력하도록 바꿔 변화를 보면서 조정했습니다.',
          en: 'To train on my own PC (RTX 4060), I reinstalled PyTorch with CUDA support. I changed the code to log test accuracy every epoch so I could watch the effect of each change.',
        },
      },
      {
        heading: { ko: '한 번에 하나씩', en: 'One change at a time' },
        body: {
          ko: '배치 크기(16/32/64/128), 데이터 증강(좌우 반전·회전), CNN 층 수와 풀링 위치, 완전연결층 크기, 학습률을 차례로 바꾸며 결과를 모두 기록했습니다.',
          en: 'I changed the batch size (16/32/64/128), data augmentation (horizontal flip, rotation), the number of CNN layers and pooling positions, the fully connected layer size and the learning rate in turn, and recorded every result.',
        },
      },
      {
        heading: { ko: '결과', en: 'Result' },
        body: {
          ko: '32배치, 4개 합성곱 층, 데이터 증강, 학습률 0.00625 조합에서 테스트 정확도 81.23%(학습 98.02%)가 나왔습니다.',
          en: 'With batch size 32, four convolution layers, data augmentation and a learning rate of 0.00625, test accuracy reached 81.23% (training 98.02%).',
        },
      },
      {
        heading: { ko: '배운 것', en: 'What I learned' },
        body: {
          ko: '학습 정확도와 테스트 정확도의 차이로 과적합을 직접 확인했고, 데이터 양이 성능에 얼마나 영향을 주는지 체감했습니다. 보고서에는 AI의 도움을 받은 부분과 직접 한 부분을 나눠 적었습니다.',
          en: 'The gap between training and test accuracy showed me overfitting first-hand, and I got a feel for how much the amount of data affects performance. In the report I wrote down separately which parts AI helped with and which I did myself.',
        },
      },
    ],
    stats: [
      { label: { ko: '시작 · 테스트', en: 'Start · test' }, value: '69.8%' },
      { label: { ko: '최종 · 테스트', en: 'Final · test' }, value: '81.2%' },
      { label: { ko: '학습 정확도', en: 'Train' }, value: '98.0%' },
    ],
    links: [
      { label: { ko: '노트북 보기 (Colab)', en: 'Open notebook (Colab)' }, href: 'https://colab.research.google.com/drive/1U9CLplUMWLqyjd-QpnXgWOyaJy4LeRTE' },
      { label: { ko: '원본 파일 (Google Drive)', en: 'Source file (Google Drive)' }, href: 'https://drive.google.com/file/d/1U9CLplUMWLqyjd-QpnXgWOyaJy4LeRTE/view' },
    ],
  },
  {
    // 기획·구성은 내가 정해 지시하고 코드는 AI가 썼다. 그래서 여기 쓴 기술은 색인(stack.ts)에 싣지 않는다 (D78)
    id: 'polyfold',
    feature: 'FEATURE 04',
    title: { ko: 'PolyFold', en: 'PolyFold' },
    tab: { ko: 'PolyFold', en: 'PolyFold' },
    deck: {
      ko: '학생들에게 입체도형을 가르치는 데 쓸 만한 도구가 없어서, 전개도를 골라 3D로 접어 보는 웹사이트를 만들었습니다.',
      en: 'I couldn’t find a good tool for teaching solid shapes to my students, so I made a website where you pick a net and fold it in 3D.',
    },
    meta: {
      period: '2026.10',
      kind: { ko: '개인 프로젝트 · 공개 운영 중', en: 'Personal project · live' },
      role: { ko: '기획·구성 · 코드는 AI', en: 'Planning and design · code by AI' },
      stack: ['JavaScript', 'three.js', 'SVG', 'node:test', 'GitHub Pages'],
    },
    sections: [
      {
        heading: { ko: '만든 이유', en: 'Why I made it' },
        body: {
          ko: '학생들에게 입체도형과 전개도를 가르치려는데 수업에 바로 쓸 만한 도구가 마땅치 않았습니다. 그래서 전개도를 골라 직접 접어 보고, 안 접히는 전개도는 왜 안 되는지까지 확인할 수 있게 만들었습니다.',
          en: 'I wanted to teach solid shapes and their nets to my students, but couldn’t find a tool I could use in class right away. So I made one where you pick a net, fold it yourself, and see why a net that doesn’t fold won’t.',
        },
      },
      {
        heading: { ko: '기획은 내가, 코드는 AI가', en: 'I planned it, AI wrote the code' },
        body: {
          ko: '필요한 기능과 화면 구성은 제가 정하고, 구현은 AI에게 맡겼습니다. 결과를 직접 써 보면서 고칠 점을 찾아 다듬었습니다.',
          en: 'I decided every feature and how the screen is laid out, and left the coding to AI. I refined it by trying out each build and directing fixes.',
        },
      },
      {
        heading: { ko: '수업에 맞춘 기능', en: 'Built for class' },
        body: {
          ko: '같은 개수의 면으로 만들 수 있는 모양을 모두 늘어놓고 접히는지 표시합니다(정육면체는 35가지 중 11가지). 선이나 점을 더블 클릭하면 접었을 때 만나는 짝을 보여 주고, A4로 인쇄하면 자르는 선·접는 선·풀칠 날개가 함께 나와 오려 접어 볼 수 있습니다.',
          en: 'It lists every shape you can make from the same number of faces and marks which ones fold (for a cube, 11 of 35). Double-click an edge or a corner to see what it meets when folded, and print on A4 with cut lines, fold lines and glue tabs to cut out and fold by hand.',
        },
      },
      {
        heading: { ko: '다른 사람도 쓸 수 있게', en: 'Open to everyone' },
        body: {
          ko: '이왕 만드는 김에 다른 사람들도 쓰면 좋겠다고 생각해 검색으로도 찾을 수 있게 공개했습니다. 한국어·영어 페이지와 입체별 페이지를 따로 두고 구글 서치 콘솔에 등록했습니다. 쿠키나 개인정보는 수집하지 않습니다.',
          en: 'Since I was building it anyway, I thought others could use it too, so I made it findable on Google. It has Korean and English pages plus a page for each solid, and it’s registered with Google Search Console. It collects no cookies or personal data.',
        },
      },
    ],
    evidence: [
      {
        kind: 'image',
        src: polyfoldShot,
        w: 1600,
        h: 1000,
        caption: { ko: '정육면체 전개도를 접는 중인 실제 화면 (2026.11)', en: 'The real site folding a cube net, Korean UI (Nov 2026)' },
      },
    ],
    stats: [
      { label: { ko: '커밋 (2026.11 기준)', en: 'Commits (Nov 2026)' }, value: '25' },
      { label: { ko: '테스트 · 전부 통과', en: 'Tests, all passing' }, value: '27' },
      { label: { ko: '입체 종류', en: 'Solids' }, value: '14' },
    ],
    links: [{ label: { ko: '사이트 열기', en: 'Open the site' }, href: 'https://podo24.github.io/PolyFold/' }],
  },
]

export const projectsUi = {
  overline: 'CHAPTER 03',
  note: { ko: '만들면서 배운 것들', en: 'What I learned by building' } satisfies L,
  inProgress: 'IN PROGRESS',
  ongoing: { ko: '진행 중', en: 'ongoing' } satisfies L,
  tabsLabel: { ko: '특집 목차', en: 'Features' } satisfies L,
  evidenceBtn: { ko: '실제로 돌아가는 모습', en: 'See it run' } satisfies L,
  evidenceLabel: { ko: '실제로 돌아가는 모습', en: 'See it run' } satisfies L,
  readMore: { ko: '기사 전체 읽기', en: 'Read the full story' } satisfies L, // 화살표는 화면에만 (aria-hidden)
  openAria: { ko: '자세히 보기', en: 'Open the full story' } satisfies L,
  stackLabel: { ko: '사용 기술', en: 'Stack' } satisfies L,
  next: { ko: '다음 펼침면', en: 'Next spread' } satisfies L,
  articleLabel: { ko: '기사', en: 'Article' } satisfies L,
  spreadRegion: { ko: '특집 펼침면. 좌우 화살표 키로 넘길 수 있습니다', en: 'Feature spreads. Turn them with the arrow keys' } satisfies L,
  sheetOverline: { ko: '프로젝트', en: 'Project' } satisfies L,
  linksLabel: { ko: '링크', en: 'Links' } satisfies L,
  flow: {
    label: { ko: '요청이 지나가는 길', en: 'The path of a request' } satisfies L,
    hint: { ko: '단계를 눌러 보세요', en: 'Tap a step' } satisfies L,
    steps: [
      { name: { ko: '플레이어 (클라이언트)', en: 'Player (client)' }, note: { ko: '여기서 오는 값은 전부 믿지 않습니다.', en: 'Nothing coming from here is trusted.' } },
      { name: { ko: '게임 스크립트 (pd_core)', en: 'Game script (pd_core)' }, note: { ko: '게임 안의 동작을 백엔드 요청으로 바꿔 보냅니다.', en: 'Turns in-game actions into backend requests.' } },
      { name: { ko: 'API 키 확인', en: 'API key check' }, note: { ko: '허가된 게임 서버가 보낸 요청만 받습니다.', en: 'Only requests from the allowed game server get in.' } },
      { name: { ko: 'Fastify', en: 'Fastify' }, note: { ko: 'REST 요청을 받는 백엔드입니다.', en: 'The backend that receives the REST request.' } },
      { name: { ko: 'zod 형식 검증', en: 'zod format check' }, note: { ko: '값의 모양이 맞는지 먼저 봅니다.', en: 'First, is the shape of the data right?' } },
      { name: { ko: '도메인 의미 검증', en: 'Domain check' }, note: { ko: '요청이 규칙에 맞는지 봅니다. 누가 보냈는지는 세션에서 꺼냅니다.', en: 'Does the request follow the rules? Who sent it comes from the session.' } },
      { name: { ko: 'PostgreSQL', en: 'PostgreSQL' }, sub: { ko: '트랜잭션 · 행 잠금', en: 'transaction · row lock' }, note: { ko: '잔액 같은 값이 어긋나지 않게 묶어서 처리합니다.', en: 'Changes are applied together so values like balances never drift.' } },
      { name: { ko: '응답', en: 'Response' }, note: { ko: '결과를 게임 서버로 돌려줍니다.', en: 'The result goes back to the game server.' } },
    ] satisfies { name: L; sub?: L; note: L }[],
  },
  receipt: {
    bank: 'PODO BANK',
    title: { ko: 'ATM 출금', en: 'ATM WITHDRAWAL' } satisfies L,
    lines: [
      { ko: '계좌 확인', en: 'ACCOUNT CHECK' },
      { ko: '잔액 검증', en: 'BALANCE CHECK' },
    ] satisfies L[],
    ok: 'OK',
    last: { ko: '트랜잭션', en: 'TRANSACTION' } satisfies L,
    commit: 'COMMIT',
    // 도장 안에서 'WIP · In / dev'처럼 끊기지 않게 두 줄로 (\n)
    stamp: { ko: 'WIP\n개발 중', en: 'WIP\nIn dev' } satisfies L,
  },
  chart: {
    alt: {
      ko: '"Count of Cancer Occurrences in Title and Abstract"라는 제목의 막대그래프로, 암종 약 40개가 많은 순서대로 놓여 있다. 유방암, 폐암, 간암, 전립선암 등 앞쪽 스무 개 안팎의 막대는 모두 세로축 끝인 1,000에 닿고, 그 뒤로 막대가 차례로 낮아진다. 강조된 담도·담낭암 막대는 순위 하위 3분의 1에서 약 660이고, 침샘암과 질·외음부암 같은 마지막 막대는 100 아래다.',
      en: 'Bar chart titled "Count of Cancer Occurrences in Title and Abstract", with about 40 cancer types sorted from most to fewest. Roughly the first twenty bars, including breast, lung, liver and prostate, all reach the top of the y-axis at 1,000, and the bars step down after that. The highlighted biliary and gallbladder bar sits at about 660 in the lower third of the ranking, and the last bars, such as salivary gland and vaginal and vulvar, are under 100.',
    } satisfies L,
    gap: { ko: '여기가 비어 있음', en: 'the gap' } satisfies L,
    pipeline: [
      { name: { ko: '특허 수집', en: 'Collect patents' }, note: { ko: '2017~2026년 항암제 특허를 모읍니다.', en: 'Gathers anti-cancer patents from 2017 to 2026.' } },
      { name: { ko: '중복 제거', en: 'Remove duplicates' }, note: { ko: '같은 패밀리의 특허는 하나만 남깁니다.', en: 'Keeps one patent per family.' } },
      { name: { ko: '전처리', en: 'Preprocess' }, note: { ko: '제목과 초록을 합치고, 국가명·단위 같은 불용어를 걸러냅니다.', en: 'Joins title and abstract and filters stop words like country names and units.' } },
      { name: { ko: 'PatentSBERTa', en: 'PatentSBERTa' }, note: { ko: '특허 문서에 맞춘 임베딩으로 글을 숫자로 바꿉니다.', en: 'Turns text into vectors with an embedding tuned for patents.' } },
      { name: { ko: 'BERTopic (≈320)', en: 'BERTopic (≈320)' }, note: { ko: '비슷한 문서를 묶어 약 320개의 토픽을 뽑습니다.', en: 'Groups similar documents into about 320 topics.' } },
      { name: { ko: 'LLM 목록 + 직접 검토', en: 'LLM list + manual review' }, note: { ko: '토픽을 근거로 LLM이 암 목록과 유의어를 만들면 직접 검토합니다.', en: 'An LLM drafts cancer names and synonyms from the topics, and I review them by hand.' } },
      { name: { ko: '담도암 재분석 (≈40)', en: 'Biliary re-analysis (≈40)' }, note: { ko: '비어 있던 담도암만 다시 모아 약 40개 토픽을 뽑습니다.', en: 'Recollects only the under-covered biliary cancer and extracts about 40 topics.' } },
    ] satisfies { name: L; note: L }[],
    pipelineLabel: { ko: '분석 순서', en: 'Pipeline' } satisfies L,
  },
  film: {
    label: { ko: '실험 기록 필름', en: 'Experiment film strip' } satisfies L,
    frames: [
      { label: { ko: '배치 32', en: 'Batch 32' }, value: '69.8%' },
      { label: { ko: '증강', en: 'Augment' }, value: '72.4%' },
      { label: { ko: 'CNN 4층 · MaxPool 2', en: 'CNN 4 layers · MaxPool 2' } },
      { label: { ko: 'FC 512 · 학습률 0.00625', en: 'FC 512 · lr 0.00625' } },
      { label: { ko: '최종', en: 'Final' }, value: '81.2%' },
    ] satisfies { label: L; value?: string }[],
    // 실험 순서대로 실제 값만 (테스트 정확도 %)
    points: [
      { label: { ko: '배치 32', en: 'Batch 32' }, y: 69.82 },
      { label: { ko: '증강', en: 'Augment' }, y: 72.42 },
      { label: { ko: '최종', en: 'Final' }, y: 81.23 },
    ] satisfies { label: L; y: number }[],
    axis: { ko: '테스트 정확도 (%) · 실험 순서', en: 'Test accuracy (%) · in order of experiments' } satisfies L,
    memo: { ko: '학습 98%, 테스트 81% → 과적합', en: '98% train vs 81% test → overfitting' } satisfies L,
  },
  net: {
    alt: {
      ko: 'PolyFold로 인쇄한 정육면체 전개도. 십자 모양 여섯 면에 번호가 있고, 실선은 자르는 선, 점선은 접는 선이며, 맞닿는 변 짝마다 한쪽에 풀칠 날개가 붙어 있다. 오른쪽 아래에 PolyFold가 찍혀 있다.',
      en: 'A cube net printed from PolyFold. Six numbered faces in a cross; solid lines are cut lines, dashed lines are fold lines, and one edge of each matching pair has a glue tab. PolyFold is printed in the bottom-right corner.',
    } satisfies L,
    legend: [
      { ko: '자르는 선', en: 'cut' },
      { ko: '접는 선', en: 'fold' },
      { ko: '풀칠', en: 'glue' },
    ] satisfies L[],
    memo: { ko: '35가지 모양 중 접히는 건 11가지', en: 'only 11 of 35 shapes fold' } satisfies L,
    featuresLabel: { ko: '할 수 있는 것', en: 'What it does' } satisfies L,
    hint: { ko: '기능을 눌러 보세요', en: 'Tap a feature' } satisfies L,
    features: [
      { name: { ko: '전개도 고르기', en: 'Pick a net' }, note: { ko: '만들 수 있는 모양을 모두 늘어놓고, 접히는지 표시합니다.', en: 'Every possible shape is listed and marked as folding or not.' } },
      { name: { ko: '직접 만들기', en: 'Build your own' }, note: { ko: '면을 붙이면 바로 3D에 반영되고, 안 접히면 이유를 알려 줍니다.', en: 'Add faces and see them in 3D at once; if it won’t fold, it says why.' } },
      { name: { ko: '3D로 접기', en: 'Fold in 3D' }, note: { ko: '한꺼번에, 한 면씩, 또는 슬라이더로 직접 접어 봅니다.', en: 'Fold all at once, one face at a time, or by hand with a slider.' } },
      { name: { ko: '만나는 선·점', en: 'Matching edges' }, note: { ko: '더블 클릭한 선이나 점이 접었을 때 어디와 만나는지 보여 줍니다.', en: 'Double-click an edge or corner to see where it lands when folded.' } },
      { name: { ko: 'A4 인쇄', en: 'Print on A4' }, note: { ko: '풀칠 날개까지 붙여 인쇄하니, 오려서 접어 볼 수 있습니다.', en: 'Prints with glue tabs, ready to cut out and fold.' } },
    ] satisfies { name: L; note: L }[],
  },
}

export const periodOf = (p: Project, lang: Lang) => (p.status ? `${p.meta.period}${projectsUi.ongoing[lang]}` : p.meta.period)
export const projectById = (id: string) => projects.find((p) => p.id === id)
