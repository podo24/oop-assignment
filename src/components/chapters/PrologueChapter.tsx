import { ClipLamp } from "@/components/book/ClipLamp"
import { ChapterScene, type SceneEntry, type SceneInfo } from "@/components/book/ChapterScene"
import {
  ArmbandObject, AwardObject, CassetteObject, DoranObject, LogoObject, MePolaroid, PassportObject, PosterObject,
} from "@/components/chapters/PrologueObjects"
import { chapters, numberOf } from "@/content/chapters"
import { prologue, prologueUi, type ProItem } from "@/content/prologue"
import type { L } from "@/content/types"
import { useLang } from "@/lib/i18n"

const chapter = chapters.find((c) => c.id === "prologue")!
const index = numberOf(chapter)
const fill = "w-full max-w-none"

// 덱 카드 정보 영역: 항목 제목 · 기간 · 한 줄 요약. 완장·로고·폴라로이드는 같은 동아리(club) 시트를 연다.
const infoOf = (id: ProItem["id"], t: (v: L) => string): SceneInfo => {
  const p = prologue.find((x) => x.id === id)!
  return { title: t(p.title), meta: p.period && t(p.period), summary: t(p.summary), chapter: "prologue", id }
}

// 캔버스(1200×720, 코르크 테두리 안쪽 1172×692) 위 위치. 등장 순서 = 배열 순서 = 덱 순서.
const entries = (t: (v: L) => string): SceneEntry[] => [
  { id: "recruit", node: <PosterObject id="recruit" className={fill} />, box: { x: 26, y: 22, w: 140 }, deckW: 260, info: infoOf("recruit", t) },
  { id: "bookday", node: <PosterObject id="bookday" className={fill} />, box: { x: 190, y: 40, w: 140 }, deckW: 260, info: infoOf("bookday", t) },
  {
    id: "market",
    node: <PosterObject id="market" className={fill} />,
    box: { x: 26, y: 262, w: 300 },
    deckW: 340, info: infoOf("market", t),
    memo: { text: t(prologueUi.postersMemo), box: { x: 34, y: 505, w: 300 }, rotate: -2 },
  },
  { id: "award", node: <AwardObject className={fill} />, box: { x: 410, y: 14, w: 180 }, deckW: 250, info: infoOf("award", t) },
  {
    id: "doran",
    node: <DoranObject className={fill} />,
    box: { x: 860, y: 84, w: 250 },
    deckW: 280, info: infoOf("doran", t),
    memo: { text: t(prologueUi.doranMemo), box: { x: 870, y: 330, w: 270 }, rotate: 2 },
  },
  { id: "armband", node: <ArmbandObject className={fill} />, box: { x: 34, y: 595, w: 250 }, deckW: 300, info: infoOf("club", t) },
  { id: "logo", node: <LogoObject className={fill} />, box: { x: 640, y: 56, w: 140 }, deckW: 150, info: infoOf("club", t) },
  { id: "me", node: <MePolaroid className={fill} />, box: { x: 370, y: 350, w: 160 }, deckW: 210, info: infoOf("club", t) },
  {
    id: "passport",
    node: <PassportObject className={fill} />,
    box: { x: 580, y: 350, w: 190 },
    deckW: 200, info: infoOf("exchange", t),
    memo: { text: t(prologueUi.passport.memo), box: { x: 590, y: 628, w: 250 }, rotate: -2 },
  },
  {
    id: "cassette",
    node: <CassetteObject className={fill} />,
    box: { x: 890, y: 420, w: 240 },
    deckW: 280, info: infoOf("podobot", t),
    memo: { text: t(prologueUi.cassette.memo), box: { x: 850, y: 620, w: 300 }, rotate: 2 },
  },
]

export function PrologueChapter() {
  const { t } = useLang()
  return (
    <ChapterScene
      chapter={chapter}
      index={index}
      overline={prologueUi.overline}
      note={t(prologueUi.note)}
      texture="cork"
      entries={entries(t)}
      // 게시판 윗 테두리 오른쪽 모서리에 클립 램프. 밤 빛은 램프 갓에서 가운데 쪽으로 퍼진다.
      overlay={<ClipLamp x={1066} y={-14} />}
    />
  )
}
