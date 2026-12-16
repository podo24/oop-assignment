# Podo — A Book of Life

이정빈의 포트폴리오 "Podo — A Book of Life"입니다. https://podo24.github.io/

## 기술 스택

- React 19, TypeScript 6
- Vite 8
- Tailwind CSS 4
- 린트는 oxlint, 사진 처리는 sharp를 씁니다.

## 명령어

```sh
npm ci            # 의존성 설치
npm run dev       # 개발 서버
npm run build     # 타입 검사 후 프로덕션 빌드 (dist/)
npm run lint      # oxlint
npm run photos    # privates/의 원본 사진을 줄이고 WebP로 변환해 src/assets/photos/에 저장
```

`npm run photos`는 EXIF와 위치 메타데이터를 출력에 넣지 않습니다.

## 폴더 구조

- `src/content/`: 사이트의 모든 글과 데이터
- `src/components/chapters/`: 챕터마다 컴포넌트 하나
- `src/components/book/`: 책 형태를 만드는 공용 부품
- `src/site.config.ts`: 사이트 주소, 검색 색인 여부, Prologue 챕터 표시 여부, 연락처, AI 협업 표기 여부
- `public/404.html`: 없는 주소 안내. GitHub Pages는 저장소 이름의 대소문자를 가리므로, `/polyfold/`처럼 대소문자만 다른 주소로 들어오면 이 페이지가 `/PolyFold/`로 넘긴다 (뒤 경로·`#` 공유 링크 유지)

## 배포

`main` 브랜치에 push하면 GitHub Actions가 빌드해 GitHub Pages에 배포합니다.

## 제작

기획·디자인 방향·콘텐츠·검수는 직접 했고, 코드는 AI와 함께 작성했습니다.
