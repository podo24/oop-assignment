import { createServer, defineConfig, type Plugin, type ViteDevServer } from "vite";
import path from "path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { siteConfig } from "./src/site.config.ts";
import { profile } from "./src/content/profile.ts";

const { siteUrl, seo, contact } = siteConfig;
const { indexable } = seo;
// siteUrl 경로가 '/'일 때만 robots.txt가 유효하다 (하위 경로 사이트에서는 무시됨)
// indexable은 검색 색인(meta robots·canonical·sitemap)만 정한다. JS를 실행하지 않는 AI·링크 도구가 읽을 수 있도록
// 요약 HTML은 항상 넣고 robots.txt도 막지 않는다 (Disallow면 meta noindex를 읽지 못해 오히려 색인 제외가 불확실해진다)
const base = new URL(siteUrl).pathname;
const atRoot = base === "/";

const title = `${profile.nickname} — ${profile.name.ko}`;
const description = `${profile.tagline.ko}, ${profile.name.ko}의 포트폴리오`;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const alias = { "@": path.resolve(import.meta.dirname, "./src") };
// 빌드 시점 상수. 런타임 객체(siteConfig)로는 Rollup이 죽은 분기를 못 지우므로, 꺼진 Prologue의 코드·사진이 번들에 남지 않게 이것으로 import를 감싼다
const define = { __PROLOGUE__: JSON.stringify(siteConfig.chapters.prologue) };
const list = (items: string[]) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;

// 요약 HTML. #root 안에 넣어 JS가 꺼져 있으면 그대로 보이고, 켜지면 React가 마운트하며 바꿔 그린다 (마운트 전에는 index.html의 `.js` 규칙이 숨긴다) (noscript 사본은 두지 않는다: JS가 꺼지면 둘 다 보인다).
// 콘텐츠 모듈은 이미지를 import하므로 Vite SSR 로더로 읽는다 (config 번들러는 이미지·@ 별칭을 못 푼다)
async function buildSummary(server?: ViteDevServer) {
  const own = server ?? (await createServer({ configFile: false, define, resolve: { alias }, appType: "custom", logLevel: "silent", server: { middlewareMode: true } }));
  try {
    const load = (f: string) => own.ssrLoadModule(`/src/content/${f}.ts`);
    const [{ projects }, { work, formatPeriod }, { prologue }, { stackSections }, { courseCatalog }] = await Promise.all(
      ["projects", "work", "prologue", "stack", "cs"].map(load),
    );
    // 기사 소제목마다 첫 문장만 싣는다: 무엇을 왜 그렇게 했는지가 보이되 요약은 짧게
    // 본문의 `코드` 표기는 화면에서만 코드 모양이 되므로 요약에서는 백틱을 뗀다
    const first = (s: string) => (s.match(/^.+?[.!?。](?=\s|$)/)?.[0] ?? s).replace(/`/g, "");
    const article = (p: any) =>
      `<h3>${esc(p.title.ko)}</h3><p>${esc(p.deck.ko)}</p>${list(p.sections.map((x: any) => `${x.heading.ko}: ${first(x.body.ko)}`))}`;
    const sections = [
      ["Projects", projects.map(article).join("")],
      ["CS", list(courseCatalog.getAll().map((c: any) => c.name.ko))],
      ["Work", list(work.map((w: any) => `${w.org.ko} · ${w.role.ko} · ${formatPeriod(w.period, "ko")}`))],
      ...(siteConfig.chapters.prologue ? [["Where It Began", list(prologue.map((p: any) => p.title.ko))]] : []),
      ["Index", stackSections.map((sec: any) => `<h3>${sec.title.ko}</h3><p>${esc(sec.entries.map((e: any) => (typeof e.name === "string" ? e.name : e.name.ko)).join(", "))}</p>`).join("")],
    ];
    return `<main data-seo-summary><h1>${esc(title)}</h1><p>${esc(profile.role.ko)}</p><p>${esc(profile.tagline.ko)}</p>${list(profile.highlights.map((h) => h.label.ko))}${list(profile.bio.map((b) => b.ko))}<p><a href="https://github.com/${contact.github}">GitHub</a></p>${sections
      .map(([h, body]) => `<h2>${h}</h2>${body}`)
      .join("")}</main>`;
  } finally {
    if (!server) await own.close();
  }
}

// 링크 미리보기는 indexable과 무관하게 항상 넣는다
const image = `${siteUrl}og.png`;
const imageAlt = "남색 하드커버 책 표지에 적힌 'Podo — A Book of Life'와 이정빈 · Lee Jeongbin"; // en: Navy hardcover book titled 'Podo — A Book of Life' by Lee Jeongbin
const og = [
  ["og:type", "website"],
  ["og:site_name", "Podo — A Book of Life"],
  ["og:title", title],
  ["og:description", description],
  ["og:url", siteUrl],
  ["og:locale", "ko_KR"],
  ["og:locale:alternate", "en_US"],
  ["og:image", image],
  ["og:image:width", "1200"],
  ["og:image:height", "630"],
  ["og:image:alt", imageAlt],
  ["twitter:card", "summary_large_image"],
  ["twitter:title", title],
  ["twitter:description", description],
  ["twitter:image", image],
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name.ko,
  alternateName: [profile.nickname, profile.name.en],
  url: siteUrl,
  description: profile.tagline.ko,
  sameAs: [`https://github.com/${contact.github}`, ...contact.links.map((l) => l.href)],
};

// Podo 제목 글꼴. Pretendard 서브셋까지 preload하면 렌더 차단 CSS와 대역폭을 다퉈 FCP가 늦어져(Lighthouse 모바일) 뺐다.
const preloadFonts = ["instrument-serif-latin-400-italic.woff2"];

// config → index.html 주입, sitemap/robots 생성
function seoPlugin(): Plugin {
  return {
    name: "seo",
    transformIndexHtml: {
      order: "post",
      async handler(html, ctx) {
      const summary = await buildSummary(ctx.server);
      // 빌드에서만: 해시가 붙은 폰트 파일을 찾아 preload (dev에서는 bundle이 없다)
      const fonts = Object.values(ctx.bundle ?? {})
        .filter((f) => f.type === "asset" && preloadFonts.some((n) => f.originalFileNames?.some((o) => o.endsWith(n))))
        .map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}${f.fileName}" />`);
      // 표지 스티커는 모바일 LCP 요소다. JS가 그려야 발견되므로 HTML에서 미리 요청한다.
      const sticker = Object.values(ctx.bundle ?? {})
        .filter((f) => f.type === "asset" && f.originalFileNames?.some((o) => o.endsWith("sticker.webp")))
        .map((f) => `<link rel="preload" as="image" fetchpriority="high" href="${base}${f.fileName}" />`);
      const head = [
        `<title>${esc(title)}</title>`,
        `<meta name="description" content="${esc(description)}" />`,
        `<meta name="robots" content="${indexable ? "index,follow" : "noindex,nofollow"}" />`,
        ...og.map(([k, v]) => `<meta ${k.startsWith("og:") ? "property" : "name"}="${k}" content="${esc(v)}" />`),
        ...(indexable
          ? [
              `<link rel="canonical" href="${siteUrl}" />`,
              `<meta name="author" content="${esc(profile.name.ko)}" />`,
              `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`,
            ]
          : []),
        ...fonts,
        ...sticker,
      ].join("\n    ");
      return html
        .replace("<!--seo-head-->", head)
        .replace("<!--seo-summary-->", summary);
      },
    },
    generateBundle() {
      const emit = (fileName: string, source: string) =>
        this.emitFile({ type: "asset", fileName, source });
      if (indexable) {
        const lastmod = new Date().toISOString().slice(0, 10);
        emit(
          "sitemap.xml",
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${siteUrl}</loc><lastmod>${lastmod}</lastmod></url>\n</urlset>\n`,
        );
      }
      if (atRoot) {
        emit(
          "robots.txt",
          `User-agent: *\nAllow: /\n${indexable ? `Sitemap: ${siteUrl}sitemap.xml\n` : ""}`,
        );
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), seoPlugin()],
  define,
  resolve: { alias }
});
