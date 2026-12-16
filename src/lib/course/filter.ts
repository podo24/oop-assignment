import type { Term, Track } from '../../content/cs.ts'
import type { CourseCatalog } from './catalog.ts'
import type { Course } from './course.ts'

// 지금 고른 학기, 분야 조건.
// 조건을 바꾸는 메서드는 자기 자신은 그대로 두고 새 필터를 돌려준다.
// 그래서 잘못된 요청에서 에러가 나도 원래 필터는 안 바뀐다.
// (React useState에 넣으려면 어차피 새 객체가 필요하기도 함)
export class CourseFilter {
  readonly catalog: CourseCatalog
  readonly term: Term | null
  readonly track: Track | null

  constructor(catalog: CourseCatalog, term: Term | null = null, track: Track | null = null) {
    if (term !== null && !catalog.hasTerm(term)) {
      throw new Error(`없는 학기 ${term}`)
    }
    if (track !== null && !catalog.hasTrack(track)) {
      throw new Error(`없는 분야 ${track}`)
    }
    this.catalog = catalog
    this.term = term
    this.track = track
  }

  // 학기를 바꾸면 분야는 전체로 돌린다.
  // 분야를 남겨두면 그 학기에 없는 분야일 때 빈 화면이 나와서 그 학기를 안 다닌 것처럼 보임
  selectTerm(term: Term | null): CourseFilter {
    return new CourseFilter(this.catalog, term, null)
  }

  selectTrack(track: Track | null): CourseFilter {
    if (track === this.track) return this
    return new CourseFilter(this.catalog, this.term, track)
  }

  // 버튼을 눌렀을 때. 이미 고른 걸 다시 누르면 해제된다.
  clickTerm(term: Term | null): CourseFilter {
    return this.selectTerm(term === this.term ? null : term)
  }

  clickTrack(track: Track | null): CourseFilter {
    return this.selectTrack(track === this.track ? null : track)
  }

  clear(): CourseFilter {
    return new CourseFilter(this.catalog)
  }

  getResults(): Course[] {
    return this.catalog.getAll().filter((c) => c.matches(this.term, this.track))
  }

  isActive(): boolean {
    return this.term !== null || this.track !== null
  }

  // 조건이 바뀌었는지 비교할 때 쓰는 문자열
  getKey(): string {
    return `${this.term}|${this.track}`
  }
}
