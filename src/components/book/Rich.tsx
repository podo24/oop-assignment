import { Fragment } from "react"

// 백틱으로 감싼 부분(명령어·코드)은 코드 모양으로
export function Rich({ text }: { text: string }) {
  return text.split("`").map((s, i) =>
    i % 2 ? <code key={i} className="rounded bg-paper px-1.5 py-0.5 font-mono text-[0.9em]">{s}</code> : <Fragment key={i}>{s}</Fragment>,
  )
}
