import { lazy, Suspense, useEffect } from "react"
import { DetailSheet } from "@/components/book/DetailSheet"
import { CsSheet } from "@/components/chapters/CsSheet"
import { ProjectsSheet } from "@/components/chapters/ProjectsSheet"
import { WorkSheet } from "@/components/chapters/WorkSheet"
import { pageOf as pageNo } from "@/content/chapters"
import { courses } from "@/content/cs"
import { projectById } from "@/content/projects"
import { formatPeriod, work, workUi } from "@/content/work"
import { useLang } from "@/lib/i18n"
import { close, settle, useHashRoute, type Route } from "@/lib/useHashRoute"
import { useLast } from "@/lib/useLast"

const pageOf = (id: string) => pageNo(id)!

// 꺼진 빌드에선 import가 죽은 분기라 Prologue 시트·내용·사진이 번들에 실리지 않는다 (__PROLOGUE__는 vite define 상수)
const PrologueSheets = __PROLOGUE__ ? lazy(() => import("@/components/chapters/PrologueSheet").then((m) => ({ default: m.PrologueSheets }))) : null

// 해시가 가리키는 시트가 있는지. 각 시트 컴포넌트가 고르는 기준과 같다 (prologue는 아래에서 따로)
const found = (r: Route) =>
  r.chapter === "work" ? work.some((w) => w.id === r.id)
  : r.chapter === "cs" ? r.id === "talks" || courses.some((c) => c.id === r.id)
  : r.chapter === "projects" ? !!projectById(r.id)
  : false

// 시트 전부. App에서 lazy로 불러 첫 화면 번들에서 뺀다.
export default function Sheets() {
  const { lang, t } = useLang()
  const route = useHashRoute()
  // route는 매번 새 객체라 값으로만 다시 돈다
  const chapter = route?.chapter
  const id = route?.id
  useEffect(() => {
    if (chapter === undefined || id === undefined) return
    if (__PROLOGUE__ && chapter === "prologue") {
      // Prologue 내용은 켠 빌드에서만, 필요할 때 불러온다. 그사이 해시가 바뀌었으면 무시
      const hash = location.hash
      void import("@/content/prologue").then((m) => location.hash === hash && settle(m.prologue.some((p) => p.id === id)))
      return
    }
    settle(found({ chapter, id }))
  }, [chapter, id])
  const current = route?.chapter === "work" ? work.find((w) => w.id === route.id) : undefined
  const shown = useLast(current)

  return (
    <>
      <CsSheet />
      <ProjectsSheet />
      {shown && (
        <DetailSheet
          open={!!current}
          onClose={close}
          returnTo={`work/${shown.id}`}
          overline={workUi.sheetOverline}
          title={t(shown.org)}
          subtitle={t(shown.role)}
          period={formatPeriod(shown.period, lang)}
          page={pageOf("work")}
        >
          <WorkSheet item={shown} />
        </DetailSheet>
      )}
      {PrologueSheets && (
        <Suspense>
          <PrologueSheets />
        </Suspense>
      )}
    </>
  )
}
