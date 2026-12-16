import { siteConfig } from '../site.config.ts'
import type { L } from './types.ts'

export type Chapter = {
  id: string
  label: string
  title: L
  spineColor: 'blue' | 'green' | 'slate' | 'blue-soft' | 'green-soft'
  /** 책 머리글에 표시할 현재 위치 */
  place: L
  /** 장식용 페이지 번호 (챕터 순서 × 12) */
  page: number
}

const allChapters: Chapter[] = [
  { id: 'prologue', label: 'PRO.', title: { ko: 'Where It Began', en: 'Where It Began' }, spineColor: 'green', place: { ko: 'Prologue', en: 'Prologue' }, page: 6 },
  { id: 'cs', label: 'CH.1', title: { ko: 'CS', en: 'CS' }, spineColor: 'blue', place: { ko: 'Ch.1 CS', en: 'Ch.1 CS' }, page: 12 },
  { id: 'work', label: 'CH.2', title: { ko: 'Work', en: 'Work' }, spineColor: 'green', place: { ko: 'Ch.2 Work', en: 'Ch.2 Work' }, page: 24 },
  { id: 'projects', label: 'CH.3', title: { ko: 'Projects', en: 'Projects' }, spineColor: 'slate', place: { ko: 'Ch.3 Projects', en: 'Ch.3 Projects' }, page: 36 },
  { id: 'stack', label: 'APP.', title: { ko: 'Index', en: 'Index' }, spineColor: 'blue-soft', place: { ko: 'Appendix Index', en: 'Appendix Index' }, page: 48 },
  { id: 'contact', label: 'EPI.', title: { ko: 'Colophon', en: 'Colophon' }, spineColor: 'green-soft', place: { ko: 'Epilogue Colophon', en: 'Epilogue Colophon' }, page: 60 },
]

/** 보이는 챕터만. Prologue는 siteConfig.chapters.prologue가 켜져 있을 때만 포함한다 */
export const chapters = allChapters.filter((c) => c.id !== 'prologue' || siteConfig.chapters.prologue)

/** 외곽선 챕터 번호 (00부터). Prologue를 꺼도 번호가 당겨지지 않게 전체 목록 기준 */
export const numberOf = (c: Chapter) => allChapters.indexOf(c)

/** 챕터의 (장식) 쪽 번호. 보이는 챕터 기준 */
export const pageOf = (id: string) => chapters.find((c) => c.id === id)?.page
