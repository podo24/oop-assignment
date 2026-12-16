import assert from 'node:assert/strict'
import { test } from 'node:test'
import { courseCatalog, terms, tracks, type CourseData } from '../src/content/cs.ts'
import { CourseCatalog } from '../src/lib/course/catalog.ts'
import { Course } from '../src/lib/course/course.ts'
import { CourseFilter } from '../src/lib/course/filter.ts'

function makeData(id: string, term: CourseData['term'], track: CourseData['track']): CourseData {
  return { id, term, track, name: { ko: '테스트 과목', en: 'Test' } }
}

// 테스트용 작은 목록 (실제 데이터가 바뀌어도 결과가 안 바뀌게)
const testData = [
  makeData('calc', '2025-1', 'math'),
  makeData('c-lang', '2025-1', 'programming'),
  makeData('linear', '2025-2', 'math'),
  makeData('cpp', '2025-2', 'programming'),
]

function makeCatalog(): CourseCatalog {
  return new CourseCatalog(testData, terms, tracks)
}

function ids(list: Course[]): string[] {
  return list.map((c) => c.id)
}

// Course

test('정상 데이터로 과목 만들기', () => {
  const course = new Course({ ...makeData('oop', '2026-2', 'programming'), langs: ['Java'] })
  assert.equal(course.id, 'oop')
  assert.deepEqual(course.langs, ['Java'])
  assert.equal(course.inProgress, false)
})

test('이름이 비어 있으면 에러', () => {
  const data = makeData('a', '2025-1', 'math')
  assert.throws(() => new Course({ ...data, name: { ko: '  ', en: 'A' } }), /이름이 비어/)
  assert.throws(() => new Course({ ...data, name: { ko: 'A', en: '' } }), /이름이 비어/)
})

test('id 형식이 틀리면 에러', () => {
  for (const id of ['', 'Data Structure', 'a_b', '-a', 'a--b']) {
    assert.throws(() => new Course(makeData(id, '2025-1', 'math')), /id가 잘못됨/)
  }
})

test('수강 중인데 learned가 있으면 에러', () => {
  const data = { ...makeData('a', '2026-2', 'math'), inProgress: true, learned: { ko: '배움', en: 'learned' } }
  assert.throws(() => new Course(data), /수강 중/)
})

test('언어가 중복되면 에러', () => {
  const data = { ...makeData('a', '2025-1', 'math'), langs: ['Python', 'Python'] }
  assert.throws(() => new Course(data), /중복/)
})

test('과목을 만든 뒤 원본 데이터를 바꿔도 과목은 그대로', () => {
  const data = { ...makeData('a', '2025-1', 'math'), langs: ['C'] }
  const course = new Course(data)
  data.name.ko = '바뀐 이름'
  data.langs.push('C++')
  assert.equal(course.name.ko, '테스트 과목')
  assert.deepEqual(course.langs, ['C'])
})

test('matches는 null 조건을 무시한다', () => {
  const course = new Course(makeData('a', '2025-2', 'dsa'))
  assert.equal(course.matches(null, null), true)
  assert.equal(course.matches('2025-2', 'dsa'), true)
  assert.equal(course.matches('2025-1', null), false)
  assert.equal(course.matches(null, 'math'), false)
})

// CourseCatalog

test('실제 사이트 데이터가 검사를 다 통과한다', () => {
  const total = courseCatalog.getAll().length
  assert.ok(total > 0)
  let sum = 0
  for (const term of courseCatalog.terms) sum += courseCatalog.countIn(term.id)
  assert.equal(sum, total)
})

test('id가 겹치면 에러', () => {
  const dup = [makeData('a', '2025-1', 'math'), makeData('a', '2025-2', 'math')]
  assert.throws(() => new CourseCatalog(dup, terms, tracks), /같은 id/)
})

test('없는 학기나 분야를 쓰면 에러', () => {
  const badTerm = { ...makeData('a', '2025-1', 'math'), term: '2030-1' } as unknown as CourseData
  const badTrack = { ...makeData('b', '2025-1', 'math'), track: 'cooking' } as unknown as CourseData
  assert.throws(() => new CourseCatalog([badTerm], terms, tracks), /없는 학기/)
  assert.throws(() => new CourseCatalog([badTrack], terms, tracks), /없는 분야/)
})

test('없는 id를 찾으면 null', () => {
  const catalog = makeCatalog()
  assert.equal(catalog.find('calc')?.id, 'calc')
  assert.equal(catalog.find('nope'), null)
})

test('getAll로 받은 배열을 바꿔도 원본은 안 바뀐다', () => {
  const catalog = makeCatalog()
  catalog.getAll().pop()
  assert.equal(catalog.getAll().length, 4)
})

// CourseFilter

test('처음에는 전체 목록이 원래 순서대로 나온다', () => {
  const filter = new CourseFilter(makeCatalog())
  assert.deepEqual(ids(filter.getResults()), ['calc', 'c-lang', 'linear', 'cpp'])
  assert.equal(filter.isActive(), false)
})

test('학기와 분야를 같이 고르면 둘 다 맞는 과목만 나온다', () => {
  const filter = new CourseFilter(makeCatalog()).selectTerm('2025-2').selectTrack('math')
  assert.deepEqual(ids(filter.getResults()), ['linear'])
})

test('학기를 바꾸면 분야가 풀린다', () => {
  const filter = new CourseFilter(makeCatalog()).selectTerm('2025-1').selectTrack('math').selectTerm('2025-2')
  assert.equal(filter.track, null)
  assert.deepEqual(ids(filter.getResults()), ['linear', 'cpp'])
})

test('같은 버튼을 다시 누르면 해제되고 원래 목록으로 돌아온다', () => {
  const start = new CourseFilter(makeCatalog())
  const termOff = start.clickTerm('2025-1').clickTerm('2025-1')
  const trackOff = start.clickTrack('math').clickTrack('math')
  assert.deepEqual(ids(termOff.getResults()), ids(start.getResults()))
  assert.deepEqual(ids(trackOff.getResults()), ids(start.getResults()))
})

test('전체(null)를 누르면 조건이 풀린다', () => {
  const filter = new CourseFilter(makeCatalog()).clickTerm('2025-1').clickTrack('math')
  assert.equal(filter.clickTrack(null).track, null)
  assert.equal(filter.clickTerm(null).term, null)
  assert.equal(filter.clear().isActive(), false)
})

test('맞는 과목이 없으면 빈 배열 (실제 데이터 2026-2 학기 + 수학)', () => {
  const filter = new CourseFilter(courseCatalog).selectTerm('2026-2').selectTrack('math')
  assert.deepEqual(filter.getResults(), [])
})

test('없는 학기나 분야로 바꾸려 하면 에러가 나고 기존 필터는 그대로', () => {
  const before = new CourseFilter(makeCatalog()).selectTerm('2025-1').selectTrack('math')
  assert.throws(() => before.selectTerm('2099-9' as never), /없는 학기/)
  assert.throws(() => before.selectTrack('cooking' as never), /없는 분야/)
  assert.equal(before.term, '2025-1')
  assert.equal(before.track, 'math')
  assert.deepEqual(ids(before.getResults()), ['calc'])
})

test('필터를 여러 번 바꿔도 원본 목록은 그대로', () => {
  const catalog = makeCatalog()
  new CourseFilter(catalog).selectTerm('2025-2').selectTrack('programming').clear().clickTerm('2025-1')
  assert.deepEqual(ids(catalog.getAll()), ['calc', 'c-lang', 'linear', 'cpp'])
})

test('새 과목을 추가하면 다른 코드 수정 없이 필터와 과목 수에 반영된다', () => {
  const catalog = new CourseCatalog([...testData, makeData('stats', '2025-2', 'math')], terms, tracks)
  assert.equal(catalog.countIn('2025-2'), 3)
  const filter = new CourseFilter(catalog).selectTerm('2025-2').selectTrack('math')
  assert.deepEqual(ids(filter.getResults()), ['linear', 'stats'])
})
