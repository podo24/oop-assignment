import type { CourseData, CourseLink, Term, Track } from '../../content/cs.ts'
import type { L } from '../../content/types.ts'

// 과목 1개. 잘못된 데이터면 만들 때 에러를 던진다.
export class Course {
  readonly id: string
  readonly name: L
  readonly term: Term
  readonly track: Track
  readonly learned?: L
  readonly work?: L
  readonly langs: string[]
  readonly link?: CourseLink
  readonly inProgress: boolean

  constructor(data: CourseData) {
    // id는 주소(#/cs/아이디)에 들어가서 소문자, 숫자, -만 허용
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.id ?? '')) {
      throw new Error(`과목 id가 잘못됨: "${data.id}"`)
    }
    if (isEmpty(data.name.ko) || isEmpty(data.name.en)) {
      throw new Error(`${data.id}: 과목 이름이 비어 있음`)
    }
    // 수강 중인 과목은 아직 배운 내용을 안 쓴다
    if (data.inProgress && data.learned) {
      throw new Error(`${data.id}: 수강 중 과목에 learned가 있음`)
    }
    const langs = data.langs ?? []
    if (new Set(langs).size !== langs.length) {
      throw new Error(`${data.id}: 언어가 중복됨`)
    }

    this.id = data.id
    this.name = { ...data.name }
    this.term = data.term
    this.track = data.track
    this.learned = data.learned
    this.work = data.work
    this.langs = [...langs]
    this.link = data.link
    this.inProgress = data.inProgress === true
  }

  // term, track이 null이면 그 조건은 안 본다
  matches(term: Term | null, track: Track | null): boolean {
    const termOk = term === null || this.term === term
    const trackOk = track === null || this.track === track
    return termOk && trackOk
  }

  // 상세 화면에 보여줄 내용이 있는지
  hasNotes(): boolean {
    return this.inProgress || this.learned !== undefined || this.work !== undefined
  }
}

function isEmpty(text: string | undefined): boolean {
  return text === undefined || text.trim() === ''
}
