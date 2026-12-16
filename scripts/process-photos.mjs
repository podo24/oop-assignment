// privates/ 원본 → src/assets/photos/ 결과물. 사진을 바꾸면 `npm run photos`.
// sharp는 기본적으로 EXIF·위치 메타데이터를 출력에 넣지 않는다 (withMetadata 미사용).
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const IN = 'privates/'
const OUT = 'src/assets/photos/'
const MAX_W = 1200
const webp = { quality: 80 }

await mkdir(OUT, { recursive: true })
await mkdir('public', { recursive: true })

// rotate()는 EXIF 방향을 픽셀에 반영한다 (이후 메타데이터는 버려진다).
const load = (p) => sharp(IN + p).rotate()
const resizeTo = (img, name) =>
  img.resize({ width: MAX_W, withoutEnlargement: true }).webp(webp).toFile(OUT + name)

// 원본 해상도 기준 비율로 자르기
async function crop(p, { l = 0, t = 0, w = 1, h = 1 }) {
  const buf = await load(p).toBuffer()
  const m = await sharp(buf).metadata()
  const box = {
    left: Math.round(m.width * l),
    top: Math.round(m.height * t),
    width: Math.round(m.width * w),
    height: Math.round(m.height * h),
  }
  return { buf: await sharp(buf).extract(box).toBuffer(), box }
}

await load('고등학교/IMG_20230717_204625_145.jpg').resize({ width: 720 }).webp(webp).toFile(OUT + 'cover.webp')
await resizeTo(load('대학교/20260628_182946.jpg'), 'mentoring-gate.webp')
await resizeTo(load('대학교/학생회 포스터.jpg'), 'council-poster.webp')

// 칠판 사진: 오른쪽 거울(원본 폭의 약 24%) 제거
{
  const { buf } = await crop('대학교/KakaoTalk_20261004_215543870.jpg', { w: 0.74 })
  await resizeTo(sharp(buf), 'tutor-board.webp')
}

// 박물관: 불상 상단만. 사람이 한 명도 남지 않도록 위쪽 31%까지·가운데 열만 자른다 (블러가 아니라 크롭).
{
  const { buf } = await crop('대학교/20260705_133433.jpg', { l: 0.4, t: 0.1, w: 0.37, h: 0.21 })
  await resizeTo(sharp(buf), 'mentoring-museum.webp')
}

// 증명사진 (표지 선반 액자): 폭 400px
await sharp(IN + '대학교/KakaoTalk_20261004_215408880.jpg').rotate().resize({ width: 400 }).webp(webp).toFile(OUT + 'author.webp')

// 스티커: 바깥 흰 배경만 투명으로 (가장자리에서 흰 픽셀을 따라 채운다. 스티커 자체의 흰 테두리는 외곽선 안쪽이라 남는다)
async function stickerBuffer() {
  const { data, info } = await sharp(IN + 'profile-sticker.webp').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  const seen = new Uint8Array(w * h)
  const stack = []
  const near = (i) => data[i * 4] > 246 && data[i * 4 + 1] > 246 && data[i * 4 + 2] > 246
  const push = (x, y) => {
    const i = y * w + x
    if (!seen[i] && near(i)) { seen[i] = 1; stack.push(i) }
  }
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1) }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y) }
  while (stack.length) {
    const i = stack.pop()
    data[i * 4 + 3] = 0
    const x = i % w, y = (i / w) | 0
    if (x > 0) push(x - 1, y)
    if (x < w - 1) push(x + 1, y)
    if (y > 0) push(x, y - 1)
    if (y < h - 1) push(x, y + 1)
  }
  return sharp(data, { raw: info }).png().toBuffer()
}
const sticker = await stickerBuffer()
// 화면에선 최대 120px(3x 360)로 쓰므로 폭 360이면 충분하다 (LCP 후보라 가볍게)
await sharp(sticker).resize({ width: 360 }).webp(webp).toFile(OUT + 'sticker.webp')

// 파비콘: 스티커의 얼굴 중심 정사각형 → 64×64 PNG (투명 유지)
await sharp(sticker)
  .extract({ left: 120, top: 108, width: 844, height: 844 })
  .resize(64, 64)
  .png()
  .toFile('public/favicon.png')

// apple-touch-icon: 같은 얼굴 크롭을 종이색 배경 위에 180×180
await sharp({ create: { width: 180, height: 180, channels: 3, background: '#F6F2E9' } })
  .composite([{ input: await sharp(sticker).extract({ left: 120, top: 108, width: 844, height: 844 }).resize(150, 150).png().toBuffer() }])
  .png()
  .toFile('public/apple-touch-icon.png')

/* ───────── Prologue (고등학교) ───────── */
const HS = '고등학교/'
// 일부 원본 JPEG은 끝이 잘려 있어 failOn:'none'으로 읽는다.
const loadHs = (p) => sharp(IN + HS + p, { failOn: 'none' }).rotate()
const toWebp = (buf, name, width) =>
  sharp(buf).resize({ width, withoutEnlargement: true }).webp(webp).toFile(OUT + name)
// 원본 크기 기준 비율 → 사각형, 같은 색 단색 덮개 (QR·반·번호·문서번호 가림)
const cover = async (buf, boxes, color) => {
  const m = await sharp(buf).metadata()
  const rects = boxes
    .map(([l, t, w, h]) => `<rect x="${Math.round(m.width * l)}" y="${Math.round(m.height * t)}" width="${Math.round(m.width * w)}" height="${Math.round(m.height * h)}" fill="${color}"/>`)
    .join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${m.width}" height="${m.height}">${rects}</svg>`
  return sharp(buf).composite([{ input: Buffer.from(svg) }]).png().toBuffer()
}
const pixel = async (buf, l, t) => {
  const m = await sharp(buf).metadata()
  const { data } = await sharp(buf).extract({ left: Math.round(m.width * l), top: Math.round(m.height * t), width: 8, height: 8 }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  return `rgb(${data[0]},${data[1]},${data[2]})`
}

// 모집 포스터: QR 코드와 "2학년 3반 이정빈에게 신청" 문구를 포스터 배경 초록으로 덮는다 (위에 CSS 마스킹테이프).
{
  const buf = await loadHs('001.png').toBuffer()
  const green = await pixel(buf, 0.55, 0.795)
  const covered = await cover(buf, [
    [0.755, 0.84, 0.19, 0.125], // QR
    [0.045, 0.912, 0.33, 0.034], // "2학년 3반 이정빈에게 신청"
  ], green)
  await toWebp(covered, 'pro-poster-recruit.webp', 1000)
}
await toWebp(await loadHs('세계 책의 날 행사 포스터.jpg').toBuffer(), 'pro-poster-book.webp', 1000)
await toWebp(await loadHs('Tomato Market Poster_Green_220630_190635.jpg').toBuffer(), 'pro-poster-market.webp', 1200)
await toWebp(await loadHs('IMG_20230501_185751_137.jpg').toBuffer(), 'pro-logo.webp', 600)

// 폴라로이드: 인물과 "Jeongbin" 종이만 타이트하게 자르고, 배경은 sigma 12로 흐린다 (장식에 적힌 다른 학생 이름 가림).
{
  const { buf } = await crop(HS + '20230518_134552.jpg', { l: 0.3, t: 0.3, w: 0.45, h: 0.7 })
  const m = await sharp(buf).metadata()
  const W = m.width, H = m.height
  // 머리 + 어깨 + 종이를 감싸는 선명 영역 (크롭 기준 %)
  const pts = [[0.26, 0], [0.605, 0], [0.62, 0.4], [1, 0.52], [1, 1], [0, 1], [0, 0.6], [0.12, 0.5], [0.26, 0.35]]
  const poly = pts.map(([x, y]) => `${Math.round(x * W)},${Math.round(y * H)}`).join(' ')
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><polygon points="${poly}" fill="#fff"/></svg>`)
  const sharpPart = await sharp(buf).composite([{ input: await sharp(mask).blur(4).toBuffer(), blend: 'dest-in' }]).png().toBuffer()
  const blurred = await sharp(buf).blur(12).toBuffer()
  const merged = await sharp(blurred).composite([{ input: sharpPart }]).png().toBuffer()
  await toWebp(merged, 'pro-me.webp', 900)
}

// 표창장: 종이 영역만 (파란 테두리·모서리 제거), 문서번호 가림, 대비 살짝 보정.
{
  const { buf } = await crop(HS + '유네스코 상장.jpg', { l: 0.045, t: 0.045, w: 0.91, h: 0.91 })
  const paper = await pixel(buf, 0.55, 0.04)
  const covered = await cover(buf, [[0.03, 0.022, 0.33, 0.062]], paper)
  await sharp(covered).resize({ width: 900 }).linear(1.12, -14).webp(webp).toFile(OUT + 'pro-award.webp')
}

// 도란도란: 표지·목차만. 1학기호 목차는 워터마크(좌상단)를 피해 "구성" 아래 오른쪽 장 목록만 자른다.
await toWebp(await loadHs('doran-1/p00.png').toBuffer(), 'pro-doran1-cover.webp', 900)
{
  const { buf } = await crop(HS + 'doran-1/toc.png', { l: 560 / 1393, t: 940 / 1969, w: 833 / 1393, h: 860 / 1969 })
  await toWebp(buf, 'pro-doran1-toc.webp', 700)
}
await toWebp(await loadHs('doran/p00.png').toBuffer(), 'pro-doran2-cover.webp', 900)
await toWebp(await loadHs('doran/p03.png').toBuffer(), 'pro-doran2-toc.webp', 900)

/* ───────── Projects ───────── */
// 토픽 모델링 그래프: github.com/podo24/Unstructured_Data_Team_6 의 ALL_Topic/cancer_counts.png를 privates/projects/에 내려받아 둔 것. 원본 색 유지, 흰 배경 위에 합성.
await sharp(IN + 'projects/cancer_counts.png').flatten({ background: '#ffffff' }).resize({ width: MAX_W, withoutEnlargement: true }).webp(webp).toFile(OUT + 'proj-cancer-counts.webp')

console.log('photos done')
