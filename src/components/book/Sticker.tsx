import stickerSrc from "@/assets/photos/sticker.webp"
import { cn } from "@/lib/utils"

// 캐릭터 스티커. hover 시 살짝 들리고 우상단 모서리 아래에 작은 그림자가 생긴다. 장식이라 탭 순서엔 넣지 않는다.
export function Sticker({ alt, className }: { alt: string; className?: string }) {
  return (
    <span
      className={cn(
        "group block rotate-6 transition-[rotate,translate] duration-(--dur-base) ease-(--ease-spring)",
        "hover:-translate-y-1 hover:-rotate-2",
        className,
      )}
    >
      <img src={stickerSrc} alt={alt} width={360} height={481} loading="eager" className="drop-obj block w-full" />
      <span
        aria-hidden
        className="absolute right-[12%] top-[12%] size-[18%] bg-[linear-gradient(225deg,transparent_50%,rgb(30_42_68/.28)_50%)] opacity-0 transition-opacity duration-(--dur-base) group-hover:opacity-100"
      />
    </span>
  )
}
