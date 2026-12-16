import { lazy, Suspense, useState } from "react"
import { NightSky } from "@/components/book/NightSky"
import { PaperGrain } from "@/components/book/PaperGrain"
import { RunningHead } from "@/components/book/RunningHead"
import { Cover } from "@/components/chapters/Cover"
import { chapters } from "@/content/chapters"
import { LazyChapter } from "@/lib/lazyChapters"
import { useHashRoute } from "@/lib/useHashRoute"

const Sheets = lazy(() => import("@/components/chapters/Sheets"))

function App() {
  // 시트는 처음 열릴 때 불러온다 (이후엔 닫힘 애니메이션을 위해 마운트 유지)
  const route = useHashRoute()
  const [sheets, setSheets] = useState(false)
  if (route && !sheets) setSheets(true)
  return (
    <>
      <NightSky />
      <PaperGrain />
      <RunningHead />
      <main className="relative">
        <Cover />
        {chapters.map((c, i) => (
          <LazyChapter key={c.id} id={c.id} order={i} />
        ))}
      </main>
      {sheets && (
        <Suspense>
          <Sheets />
        </Suspense>
      )}
    </>
  )
}

export default App
