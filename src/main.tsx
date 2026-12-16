import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { LangProvider } from '@/lib/i18n'
import { ThemeProvider } from '@/lib/theme'

// ?og=1: 링크 미리보기 이미지(public/og.png)를 캡처하기 위한 1200×630 표지 카드. 낮 모드·한국어 고정(저장하지 않는다).
const og = new URLSearchParams(location.search).has('og')
if (og) {
  document.documentElement.classList.remove('dark')
}
const Root = og ? lazy(() => import('@/components/chapters/OgCard').then((m) => ({ default: m.OgCard }))) : App

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider fixed={og ? 'light' : undefined}>
      <LangProvider fixed={og ? 'ko' : undefined}>
        <Suspense>
          <Root />
        </Suspense>
      </LangProvider>
    </ThemeProvider>
  </StrictMode>,
)
