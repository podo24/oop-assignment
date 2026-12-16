import { Tape } from "./Tape"
import { cn } from "@/lib/utils"

// 너비는 부모가 정한다 (w-full). imgClassName으로 비율·초점을 바꾼다 (기본 4:5 세로).
export function Polaroid({ src, alt, caption, rotate = 0, corners = false, eager = false, width = 720, height = 960, className, imgClassName }: {
  src: string
  alt: string
  caption: string
  rotate?: number
  /** 테이프를 위 가운데 1개 대신 양쪽 모서리 2개로 */
  corners?: boolean
  /** 표지 사진처럼 첫 화면에 보이면 true (기본은 lazy) */
  eager?: boolean
  width?: number
  height?: number
  className?: string
  imgClassName?: string
}) {
  return (
    <figure
      className={cn("relative w-full bg-white p-1.5 pb-0 text-ink-fixed shadow-obj", className)}
      style={{ rotate: `${rotate}deg` }}
    >
      {corners ? (
        <>
          <Tape rotate={-38} className="absolute -left-4 -top-1" />
          <Tape rotate={38} color="green" className="absolute -right-4 -top-1" />
        </>
      ) : (
        <Tape rotate={-4} className="absolute -top-2.5 left-1/2 -translate-x-1/2" />
      )}
      <img src={src} alt={alt} width={width} height={height} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} className={cn("aspect-[4/5] w-full object-cover object-top", imgClassName)} />
      <figcaption className="py-1 text-center font-hand text-[1.375rem] leading-none">{caption}</figcaption>
    </figure>
  )
}
