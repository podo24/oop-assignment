import type { CourseData, Term, Track } from '../../content/cs.ts'
import type { L } from '../../content/types.ts'
import { Course } from './course.ts'

type TermInfo = { id: Term; label: L }
type TrackInfo = { id: Track; label: L }

// 전체 과목 목록(원본). 처음 만들 때만 과목을 넣고 그 뒤로는 안 바뀐다.
export class CourseCatalog {
  readonly terms: TermInfo[]
  readonly tracks: TrackInfo[]
  private readonly courses: Course[] = []

  constructor(dataList: CourseData[], terms: TermInfo[], tracks: TrackInfo[]) {
    this.terms = terms
    this.tracks = tracks
    for (const data of dataList) {
      this.add(new Course(data))
    }
  }

  private add(course: Course) {
    if (this.has(course.id)) {
      throw new Error(`${course.id}: 같은 id의 과목이 이미 있음`)
    }
    if (!this.hasTerm(course.term)) {
      throw new Error(`${course.id}: 없는 학기 ${course.term}`)
    }
    if (!this.hasTrack(course.track)) {
      throw new Error(`${course.id}: 없는 분야 ${course.track}`)
    }
    this.courses.push(course)
  }

  // 밖에서 push 같은 걸로 원본을 바꾸지 못하게 복사본을 준다
  getAll(): Course[] {
    return [...this.courses]
  }

  find(id: string): Course | null {
    return this.courses.find((c) => c.id === id) ?? null
  }

  has(id: string): boolean {
    return this.find(id) !== null
  }

  hasTerm(term: string): boolean {
    return this.terms.some((t) => t.id === term)
  }

  hasTrack(track: string): boolean {
    return this.tracks.some((t) => t.id === track)
  }

  countIn(term: Term): number {
    return this.courses.filter((c) => c.term === term).length
  }

  termLabel(term: Term): L {
    const found = this.terms.find((t) => t.id === term)
    if (!found) throw new Error(`없는 학기 ${term}`)
    return found.label
  }

  trackLabel(track: Track): L {
    const found = this.tracks.find((t) => t.id === track)
    if (!found) throw new Error(`없는 분야 ${track}`)
    return found.label
  }
}
