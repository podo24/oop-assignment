import { useState } from "react"
import { ui } from "@/content/ui"
import { useLang } from "@/lib/i18n"
import { objectColors as c } from "@/lib/objectColors"
import { rem } from "@/lib/utils"

// 집게로 테두리에 물린 독서등. 밤 조명의 광원: 클릭하면 램프 빛만 켜고 끈다 (테마는 머리글 버튼). Prologue 게시판에만 단다.
// SVG는 테두리 윗선에서 시작하고(집게가 테두리를 문다), 갓 입구(LIGHT)가 빛의 원점이다. 데스크톱 장면(캔버스 좌표)에서만 쓴다.
const S = 1.8 // svg 한 칸 = 1.8 (기준 px)
const W = 64
const H = 52
const TILT = 22 // 갓이 기운 각도. 빛의 방향도 이 각도를 따른다 (가운데 쪽으로 비스듬히)
const JOINT = { x: 28, y: 8.5 } as const // 팔과 갓이 만나는 관절
const OPEN = 32.5 // 관절에서 갓 입구까지 거리 (갓 축 방향)
const rad = (TILT * Math.PI) / 180
// 갓 입구 중심 = 빛의 원점 (svg 안 좌표). 관절을 축으로 TILT만큼 돌린 위치
const LIGHT = { x: JOINT.x - OPEN * Math.sin(rad), y: JOINT.y + OPEN * Math.cos(rad) } as const
const CONE = { w: 520, h: 560 } as const

/** x·y = svg 왼쪽 위의 캔버스 좌표 (기준 px, y는 테두리 윗선) */
export function ClipLamp({ x, y }: { x: number; y: number }) {
  const { t } = useLang()
  const [lit, setLit] = useState(true) // 빛이 눈부실 수 있어 끌 수 있다. 낮에는 어차피 빛이 없다
  const ink = { stroke: c.navy, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const
  return (
    <>
      {/* 갓에서 아래로 퍼지는 원뿔빛. 밤에만. 캔버스 밖으로 번지지 않게 자른다 */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden overflow-hidden rounded-xl transition-opacity duration-(--dur-base) dark:block" style={{ opacity: lit ? 1 : 0 }}>
        <div
          className="absolute opacity-[.18] blur-[6px]"
          style={{
            left: rem(x + LIGHT.x * S - CONE.w / 2),
            top: rem(y + LIGHT.y * S),
            width: rem(CONE.w),
            height: rem(CONE.h),
            transformOrigin: "50% 0",
            rotate: `${TILT}deg`,
            background: "linear-gradient(to bottom, var(--bulb), transparent 92%)",
            clipPath: "polygon(47.5% 0, 52.5% 0, 100% 100%, 0 100%)",
          }}
        />
      </div>
      <button
        type="button"
        aria-label={t(lit ? ui.lamp.off : ui.lamp.on)}
        onClick={() => setLit((v) => !v)}
        className="group/lamp absolute rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        style={{ left: rem(x), top: rem(y), width: rem(W * S), height: rem(H * S) }}
      >
        <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className="size-full overflow-visible" fill="none">
          {/* 집게(테두리를 문다) + 테두리 위로 뻗은 짧은 팔 */}
          <rect x={44} y={0} width={16} height={17} rx={2.5} fill={c.cream} {...ink} />
          <circle cx={52} cy={8.5} r={2.2} {...ink} strokeWidth={1.4} />
          <path d={`M44 ${JOINT.y}H${JOINT.x}`} {...ink} />
          {/* 관절에서 가운데 쪽으로 기운 갓. 안쪽 g가 관절을 축으로 흔들린다 */}
          <g transform={`rotate(${TILT} ${JOINT.x} ${JOINT.y})`}>
            <g className="group-hover/lamp:animate-[sway_.7s_ease-in-out] group-focus-visible/lamp:animate-[sway_.7s_ease-in-out] motion-reduce:animate-none" style={{ transformOrigin: `${JOINT.x}px ${JOINT.y}px` }}>
              <circle cx={28} cy={8.5} r={2.4} fill={c.cream} {...ink} />
              <path d="M28 11v5" {...ink} />
              <path d="M23.5 16h9l9.5 25H14z" fill={c.cream} {...ink} />
              <ellipse cx={28} cy={41} rx={14} ry={3.2} fill={c.gold} {...ink} />
              <circle cx={28} cy={43} r={3.2} className={lit ? "fill-bulb dark:drop-shadow-[0_0_5px_var(--bulb)]" : undefined} fill={lit ? undefined : c.bulbOff} stroke={c.navy} strokeWidth={1.2} />
            </g>
          </g>
        </svg>
      </button>
    </>
  )
}
