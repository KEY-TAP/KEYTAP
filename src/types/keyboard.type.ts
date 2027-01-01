// 키 종류: 글자·숫자·기호 / 기능 키(Tab, Shift 등) / 스페이스바 / 포인트 색 키 (색이 종류별로 다름)
export type KeyKind = "letter" | "modifier" | "space" | "accent";

export type KeyItem = {
  label: string;
  shiftLabel?: string; // Shift와 같이 누를 때 나오는 기호 (키 위쪽에 표시)
  hangul?: string; // 한글 자모 (키 오른쪽 아래에 표시)
  code?: string;
  value?: string;
  width?: number;
  height?: number; // 숫자 패드의 +, Enter처럼 두 줄을 차지하는 키
  kind?: KeyKind; // 이름 길이로 정해지는 종류와 다를 때만 지정
};

// 배열 안에서 위치가 정해진 키 (단위: 글자 키 하나 = 1)
export type PlacedKey = KeyItem & { x: number; y: number };

// 키가 아닌 부분 (well: 키가 놓이는 판, 나머지는 다이얼·화면 같은 장식)
export type KeyboardDecoration = {
  type: "well" | "knob" | "metalKnob" | "screen" | "panel" | "button" | "glass" | "strip";
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string; // 케이스와 색이 다른 패널만 지정
};

export type KeyboardLayout = {
  width: number;
  height: number;
  keys: PlacedKey[];
  decorations: KeyboardDecoration[];
  minWidth?: "md" | "lg"; // 이 폭보다 좁으면 키가 너무 작아져서 60% 배열로 표시
};
