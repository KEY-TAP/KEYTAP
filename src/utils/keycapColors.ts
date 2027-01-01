// 메인 화면 키보드의 제품별 키캡 색 (상품 ID 기준)
// 제품 사진을 보고 맞춘 색이라 실물과 조금 다를 수 있음
// 여기에 없는 제품은 theme의 기본 키캡 색(palette.keycap)으로 표시

// 키캡 하나: 윗면, 옆면, 글자
interface KeycapColor {
  top: string;
  side: string;
  text: string;
}

export interface KeyboardColor {
  case: string; // 케이스
  caseSide: string; // 케이스 아래쪽 옆면
  plate: string; // 키 사이로 보이는 판
  letter: KeycapColor; // 글자·숫자·기호 키
  modifier: KeycapColor; // 기능 키(Tab, Shift 등)
  space: KeycapColor; // 스페이스바
  pressed: { top: string; text: string }; // 누른 키
  accent?: KeycapColor; // 포인트 색 키 (없으면 기능 키와 같은 색)
  accentPressedTop?: string; // 누른 스페이스바·포인트 키 (원래 색이 pressed와 같은 제품만 지정)
}

const GV8M_8K_KEY: KeycapColor = { top: "#EFE5D8", side: "#CBBDA9", text: "#4A4037" };
const VM87_HE_KEY: KeycapColor = { top: "#DAD7D2", side: "#A5A19B", text: "#2A2825" };
const VANGUARD_KEY: KeycapColor = { top: "#E9ECF2", side: "#B3B9C5", text: "#39404E" };
const GALLEON_KEY: KeycapColor = { top: "#2A2D33", side: "#101216", text: "#D5DAE3" };

export const KEYBOARD_COLORS: Record<number, KeyboardColor> = {
  // GALLEON 100 SD
  15: {
    case: "#17191D",
    caseSide: "#050608",
    plate: "#050608",
    letter: GALLEON_KEY,
    modifier: GALLEON_KEY,
    space: GALLEON_KEY,
    pressed: { top: "#8A919E", text: "#0A0C10" },
  },
  // VANGUARD AIR 99 WIRELESS
  16: {
    case: "#8C9099",
    caseSide: "#5C6068",
    plate: "#4A4E57",
    letter: VANGUARD_KEY,
    modifier: VANGUARD_KEY,
    space: VANGUARD_KEY,
    accent: { top: "#22386E", side: "#111D3D", text: "#E9ECF2" },
    pressed: { top: "#7F8AA3", text: "#0C1018" },
  },
  // VM87 HE
  17: {
    case: "#24221F",
    caseSide: "#0F0E0C",
    plate: "#0B0A09",
    letter: VM87_HE_KEY,
    modifier: { top: "#403C38", side: "#23201D", text: "#C9C5BF" },
    space: VM87_HE_KEY,
    pressed: { top: "#867C70", text: "#0F0D0B" },
  },
  // GV8M-8K
  18: {
    case: "#E2D5C3",
    caseSide: "#B9AA95",
    plate: "#8D806F",
    letter: GV8M_8K_KEY,
    modifier: GV8M_8K_KEY,
    space: GV8M_8K_KEY,
    pressed: { top: "#A88F6E", text: "#1F1810" },
  },
  // F108
  19: {
    case: "#E9E3DC",
    caseSide: "#C4BBB1",
    plate: "#3A3432",
    letter: { top: "#F6F2EF", side: "#CFC7C2", text: "#26211F" },
    modifier: { top: "#1D1B1F", side: "#08070A", text: "#EFA190" },
    space: { top: "#EFA190", side: "#C97A69", text: "#26211F" },
    pressed: { top: "#EFA190", text: "#26211F" },
    accent: { top: "#EFA190", side: "#C97A69", text: "#26211F" },
    accentPressedTop: "#DC8D7C",
  },
};
