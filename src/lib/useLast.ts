import { useState } from "react"

// 닫히는 동안에도 내용이 남아 있도록 마지막 항목을 기억한다
export function useLast<T>(value: T | undefined) {
  const [last, setLast] = useState(value)
  if (value && value !== last) setLast(value)
  return last
}
