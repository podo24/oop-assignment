// 실물 오브제 본체 색. 낮/밤과 무관하게 고정한다 (RULES §2 토큰은 배경과 UI 전용).
// 밤에는 오브제 전체에 brightness(.9)만 적용한다.
export const objectColors = {
  navy: "#1E2A44", // 여권 표지, 라벨테이프, 도장 잉크(진한 쪽)
  cream: "#F6F2E9", // 표지 글씨, 책 페이지 가장자리
  page: "#EFE9DC", // 비자 면, 카세트 본체
  gold: "#D9C9AC", // 여권 표지 장식
  muted: "#5B6478", // 비자 면 보조 글씨·괘선
  frame: "#A1998D", // 표창장 액자
  green: "#B5CDB0", // 완장, 초록 테이프
  blue: "#AFC8E6", // 파랑 테이프, 압정
  stampBlue: "#3A5A8C", // 사각 도장
  bulbOff: "#E9E1CF", // 꺼진 독서등 전구
  stampGreen: "#3F6B57", // 원형 입국 도장
  boardWood: "#8A6A48", // 칠판 나무 테두리·받침대
  boardFace: "#2F4A3E", // 칠판 면
  chalkSub: "#B5CDB0", // 분필 작은 글씨
  chalkYellow: "#F4E7A6", // 노란 분필
} as const
