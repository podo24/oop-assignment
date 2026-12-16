import { pageOf } from './chapters'
import { courses } from './cs'
import { projectById } from './projects'
import type { L } from './types'
import { work } from './work'

// 꺼진 빌드에선 import가 죽은 분기라 Prologue 내용·사진이 번들에 실리지 않는다 (__PROLOGUE__는 vite define 상수)
const prologue = __PROLOGUE__ ? (await import('./prologue')).prologue : []

export type Ref = { chapter: 'prologue' | 'cs' | 'work' | 'projects'; id: string }
// primary: 내 프로젝트에서 가장 많이 썼고, 왜 그걸 골랐고 어떻게 썼는지 경험으로 말할 수 있는 것 (외워서 쓰는지와는 무관, D78)
export type Term = { name: string | L; refs: Ref[]; learning?: boolean; primary?: boolean }

const cs = (id: string): Ref => ({ chapter: 'cs', id })
const pr = (id: string): Ref => ({ chapter: 'projects', id })
const pro = (id: string): Ref => ({ chapter: 'prologue', id })

// D52: React·Vite·Tailwind·MongoDB는 싣지 않는다. 목록 밖 항목을 추가하지 않는다.
const terms: Term[] = [
  { name: 'C', refs: [cs('programming-1'), cs('operating-system')] },
  { name: 'C++', refs: [cs('programming-lab')] },
  { name: 'Python', refs: [pr('topic-modeling'), pr('cnn'), cs('computational-thinking'), cs('eng-math-2'), cs('data-structure'), cs('data-science'), cs('unstructured-data'), cs('algorithm'), cs('oop')], primary: true },
  { name: 'Java', refs: [cs('oop')] },
  { name: 'Kotlin', refs: [cs('mobile-programming')] },
  { name: 'SQL', refs: [cs('database')] },
  { name: 'TypeScript', refs: [pr('podo-server')], primary: true },
  { name: 'JavaScript', refs: [pro('podobot')] },
  { name: 'Node.js', refs: [pr('podo-server'), pro('podobot')], primary: true },
  { name: 'Lua', refs: [pr('podo-server')] },
  { name: 'Racket', refs: [cs('programming-languages')] },
  { name: 'Fastify', refs: [pr('podo-server')], primary: true },
  { name: 'Drizzle ORM', refs: [pr('podo-server')], primary: true },
  { name: 'zod', refs: [pr('podo-server')], primary: true },
  { name: 'PostgreSQL', refs: [pr('podo-server')], primary: true },
  { name: 'Docker', refs: [pr('podo-server')] },
  { name: 'PyTorch', refs: [pr('cnn')] },
  { name: 'CUDA', refs: [pr('cnn')] },
  { name: 'pandas', refs: [pr('topic-modeling'), cs('data-science')] },
  { name: 'matplotlib', refs: [cs('data-science')] },
  { name: 'seaborn', refs: [cs('data-science')] },
  { name: 'networkx', refs: [cs('unstructured-data')] },
  { name: 'BERTopic', refs: [pr('topic-modeling')] },
  { name: 'discord.js', refs: [pro('podobot')] },
  { name: { ko: '공공데이터 API', en: 'Public data API' }, refs: [pro('podobot')] },
  { name: 'Git', refs: [pr('podo-server'), pr('topic-modeling')], primary: true },
  { name: 'Slurm', refs: [{ chapter: 'work', id: 'server-team' }] },
  { name: 'Kubernetes', refs: [{ chapter: 'work', id: 'server-team' }], learning: true },
]

export type ResolvedRef = Ref & { label: L; page: number }
export type Entry = { name: string | L; learning: boolean; taking: boolean; primary: boolean; refs: ResolvedRef[] }

// ref가 가리키는 항목에서 이름(툴팁)과 쪽 번호를 가져온다. 값이 없는 ref(예: 꺼진 Prologue)는 버린다.
function resolve(r: Ref): ResolvedRef | null {
  const page = pageOf(r.chapter)
  const label =
    r.chapter === 'cs' ? courses.find((c) => c.id === r.id)?.name
    : r.chapter === 'projects' ? projectById(r.id)?.title
    : r.chapter === 'work' ? work.find((w) => w.id === r.id)?.org
    : prologue.find((p) => p.id === r.id)?.title
  return page && label ? { ...r, label, page } : null
}

export const stackEntries: Entry[] = terms.flatMap((term) => {
  const refs = term.refs.flatMap((r) => resolve(r) ?? []).sort((a, b) => a.page - b.page)
  if (!refs.length) return []
  // "(수강 중)"은 저장하지 않고 계산한다: 모든 ref가 수강 중인 CS 과목일 때
  const taking = refs.every((r) => r.chapter === 'cs' && courses.find((c) => c.id === r.id)?.inProgress)
  return [{ name: term.name, learning: !!term.learning, taking, primary: !!term.primary, refs }]
})

export const stackUi = {
  overline: 'APPENDIX',
  // \u00a0: '지금 / 배우는 것'처럼 마디 한가운데서 끊기지 않게
  note: { ko: '주로\u00a0쓰는\u00a0것, 다뤄\u00a0본\u00a0것, 지금\u00a0배우는\u00a0것', en: "What I use most, what I've worked with, and what I'm learning now" } satisfies L,
  tabs: { ko: '기술 분류', en: 'Skill groups' } satisfies L,
  primary: { ko: '주로 쓰는 것', en: 'Primary' } satisfies L,
  familiar: { ko: '다뤄 본 것', en: 'Familiar' } satisfies L,
  learningNow: { ko: '배우는 중', en: 'Learning' } satisfies L,
  learning: { ko: '(배우는 중)', en: '(learning)' } satisfies L,
  taking: { ko: '(수강 중)', en: '(taking now)' } satisfies L,
  hangul: 'ㄱ–ㅎ',
  page: (n: number) => `p.${n}`,
}

// 정직성(D64·D78): 주로 쓰는 것 / 다뤄 본 것 / 배우는 중(learning + 수강 중)으로 나눈다
const now = (e: Entry) => e.learning || e.taking
export const stackSections = [
  { id: 'primary', title: stackUi.primary, entries: stackEntries.filter((e) => e.primary && !now(e)) },
  { id: 'familiar', title: stackUi.familiar, entries: stackEntries.filter((e) => !e.primary && !now(e)) },
  { id: 'learning', title: stackUi.learningNow, entries: stackEntries.filter(now) },
]
