export function PaperGrain() {
  return (
    <svg aria-hidden className="pointer-events-none fixed inset-0 z-40 size-full opacity-[0.05]">
      <filter id="paper-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter="url(#paper-grain)" />
    </svg>
  )
}
