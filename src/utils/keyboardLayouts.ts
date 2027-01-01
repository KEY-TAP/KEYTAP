import type { KeyItem, KeyKind, KeyboardDecoration, KeyboardLayout, PlacedKey } from "@/types/keyboard.type";
import { KEYBOARD_ROWS } from "@/utils/keyRow";

// 제품별 화면 키보드 배열 (상품 ID 기준)
// 여기에 없는 제품과 좁은 화면은 60% 배열(COMPACT_LAYOUT)로 표시

// 왼쪽부터 차례로 놓음. 숫자는 키 사이의 빈 칸
const placeRow = (x: number, y: number, items: (KeyItem | number)[]): PlacedKey[] => {
  const keys: PlacedKey[] = [];
  let left = x;
  items.forEach((item) => {
    if (typeof item === "number") {
      left += item;
      return;
    }
    keys.push({ ...item, x: left, y });
    left += item.width ?? 1;
  });
  return keys;
};

const func = (label: string, code: string, width?: number): KeyItem => ({ label, code, width, kind: "modifier" });
// 이름이 적혀 있지 않은 키 (컴퓨터에 전달되는 키 값을 알 수 없어 눌림 표시는 마우스로만 됨)
const blank = (code: string, kind: KeyKind = "modifier"): KeyItem => ({ label: "", code, kind });

const fRow = (from: number, to: number, kind: KeyKind = "letter"): KeyItem[] =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ label: `F${from + i}`, code: `F${from + i}`, kind }));

const [NUMBER_ROW, TAB_ROW, CAPS_ROW, SHIFT_ROW, COMPACT_BOTTOM_ROW] = KEYBOARD_ROWS;
const LEFT_BOTTOM_ROW = COMPACT_BOTTOM_ROW.slice(0, 4); // Ctrl Win Alt Space
const RIGHT_BOTTOM_ROW = [func("한/영", "AltRight", 1.25), func("FN", "Fn", 1.25), func("Menu", "ContextMenu", 1.25), func("Ctrl", "ControlRight", 1.25)];

// 글자 키 다섯 줄 (폭 15)
const mainBlock = (y: number) => [
  ...placeRow(0, y, NUMBER_ROW),
  ...placeRow(0, y + 1, TAB_ROW),
  ...placeRow(0, y + 2, CAPS_ROW),
  ...placeRow(0, y + 3, SHIFT_ROW),
  ...placeRow(0, y + 4, [...LEFT_BOTTOM_ROW, ...RIGHT_BOTTOM_ROW]),
];

const arrow = (label: string, code: string, kind: KeyKind): KeyItem => ({ label, code, kind });

// Insert~Page Down과 방향키 (폭 3)
const navBlock = (x: number, y: number, arrowKind: KeyKind = "modifier") => [
  ...placeRow(x, y, [func("Ins", "Insert"), func("Home", "Home"), func("PgUp", "PageUp")]),
  ...placeRow(x, y + 1, [func("Del", "Delete"), func("End", "End"), func("PgDn", "PageDown")]),
  ...placeRow(x + 1, y + 3, [arrow("↑", "ArrowUp", arrowKind)]),
  ...placeRow(x, y + 4, [arrow("←", "ArrowLeft", arrowKind), arrow("↓", "ArrowDown", arrowKind), arrow("→", "ArrowRight", arrowKind)]),
];
const SYSTEM_KEYS = [func("PrtSc", "PrintScreen"), func("ScrLk", "ScrollLock"), func("Pause", "Pause")];

// 숫자 패드 (폭 4)
const digit = (value: string, width?: number): KeyItem => ({ label: value, code: `Numpad${value}`, value, width });
const numpadBlock = (x: number, y: number) => [
  ...placeRow(x, y, [
    func("Num", "NumLock"),
    { ...func("/", "NumpadDivide"), value: "/" },
    { ...func("*", "NumpadMultiply"), value: "*" },
    { ...func("-", "NumpadSubtract"), value: "-" },
  ]),
  ...placeRow(x, y + 1, [digit("7"), digit("8"), digit("9"), { ...func("+", "NumpadAdd"), value: "+", height: 2 }]),
  ...placeRow(x, y + 2, [digit("4"), digit("5"), digit("6")]),
  ...placeRow(x, y + 3, [digit("1"), digit("2"), digit("3"), { ...func("Enter", "NumpadEnter"), height: 2 }]),
  ...placeRow(x, y + 4, [digit("0", 2), { label: ".", code: "NumpadDecimal", value: "." }]),
];

// 키 묶음이 놓이는 판. 묶음 사이로는 케이스 색이 보임
const WELL_MARGIN = 0.07;
const well = (x: number, y: number, width: number, height: number): KeyboardDecoration => ({
  type: "well",
  x: x - WELL_MARGIN,
  y: y - WELL_MARGIN,
  width: width + WELL_MARGIN * 2,
  height: height + WELL_MARGIN * 2,
});

// 글자 키 + Insert 묶음 + 방향키의 판 (텐키리스, 풀배열 공통)
const mainWells = (y: number) => [well(0, y, 15, 5), well(15.25, y, 3, 2), well(16.25, y + 3, 1, 1.2), well(15.25, y + 4, 3, 1)];

// 이미 놓은 키의 종류를 바꿈 (제품마다 색이 다른 키)
const withKind = (keys: PlacedKey[], kind: KeyKind, codes: string[]) => keys.map((key) => (key.code && codes.includes(key.code) ? { ...key, kind } : key));

export const COMPACT_LAYOUT: KeyboardLayout = {
  width: 15,
  height: 5,
  decorations: [well(0, 0, 15, 5)],
  keys: KEYBOARD_ROWS.flatMap((row, index) => placeRow(0, index, row)),
};

// GALLEON의 오른쪽 버튼 12개: Tab 줄부터 맨 아랫줄까지 키와 같은 높이에 놓임
const GALLEON_KEYS_TOP = 0.8; // 조명 띠와 다이얼이 들어갈 만큼 키를 아래로 내림
const galleonButtons: KeyboardDecoration[] = [0, 1, 2, 3].flatMap((row) =>
  [0, 1, 2].map((column) => ({ type: "button" as const, x: 18.96 + column, y: GALLEON_KEYS_TOP + 2.34 + row, width: 0.82, height: 0.82 })),
);

// Esc, F1~F4, F5~F8, F9~F12, 그 옆 키 하나 (VM87, GV8M 공통)
const TENKEYLESS_F_WELLS = [well(0, 0, 1, 1), well(1.25, 0, 4, 1), well(5.5, 0, 4, 1), well(9.75, 0, 4, 1), well(14, 0, 1, 1)];

const VANGUARD_MAIN_LEFT = 1.15; // 왼쪽 S1~S6 줄의 폭

export const KEYBOARD_LAYOUTS: Record<number, KeyboardLayout> = {
  // GALLEON 100 SD: 텐키리스 + 오른쪽에 분리된 패널(다이얼 2개, 화면, 버튼 12개)
  15: {
    width: 22.1,
    height: GALLEON_KEYS_TOP + 6.25,
    minWidth: "lg",
    keys: [
      ...placeRow(0, GALLEON_KEYS_TOP, [func("Esc", "Escape"), 0.66, ...fRow(1, 4), 0.67, ...fRow(5, 8), 0.67, ...fRow(9, 12), 0.25, ...SYSTEM_KEYS]),
      ...mainBlock(GALLEON_KEYS_TOP + 1.25),
      ...navBlock(15.25, GALLEON_KEYS_TOP + 1.25),
    ],
    decorations: [
      well(0, GALLEON_KEYS_TOP, 1, 1),
      well(1.66, GALLEON_KEYS_TOP, 4, 1),
      well(6.33, GALLEON_KEYS_TOP, 4, 1),
      well(11, GALLEON_KEYS_TOP, 4, 1),
      well(15.25, GALLEON_KEYS_TOP, 3, 1),
      ...mainWells(GALLEON_KEYS_TOP + 1.25),
      { type: "strip", x: 0.1, y: 0.2, width: 18.05, height: 0.24 },
      { type: "glass", x: 18.72, y: 0, width: 3.3, height: GALLEON_KEYS_TOP + 6.25 },
      { type: "metalKnob", x: 19.05, y: 0.2, width: 0.95, height: 0.95 },
      { type: "metalKnob", x: 20.75, y: 0.2, width: 0.95, height: 0.95 },
      { type: "screen", x: 18.82, y: GALLEON_KEYS_TOP + 0.65, width: 3.1, height: 1.55 },
      ...galleonButtons,
    ],
  },
  // VANGUARD AIR 99 WIRELESS: 왼쪽에 S1~S6, 방향키가 안쪽으로 들어온 99% 배열, 오른쪽 위에 화면과 다이얼
  16: {
    width: VANGUARD_MAIN_LEFT + 20.25,
    height: 6,
    minWidth: "lg",
    keys: [
      ...[1, 2, 3, 4, 5, 6].flatMap((number) => placeRow(0, number - 1, [{ ...blank(`S${number}`, "accent"), label: `S${number}` }])),
      ...placeRow(VANGUARD_MAIN_LEFT, 0, [func("Esc", "Escape"), ...fRow(1, 12), blank("Blank1"), blank("Blank2"), func("Del", "Delete")]),
      ...placeRow(VANGUARD_MAIN_LEFT, 1, [...NUMBER_ROW, func("Home", "Home")]),
      ...placeRow(VANGUARD_MAIN_LEFT, 2, [...TAB_ROW, func("PgUp", "PageUp")]),
      ...placeRow(VANGUARD_MAIN_LEFT, 3, [...CAPS_ROW, func("PgDn", "PageDown")]),
      ...placeRow(VANGUARD_MAIN_LEFT, 4, [...SHIFT_ROW.slice(0, -1), func("Shift", "ShiftRight", 1.75), func("↑", "ArrowUp"), func("End", "End")]),
      ...placeRow(VANGUARD_MAIN_LEFT, 5, [...LEFT_BOTTOM_ROW, func("한/영", "AltRight"), func("FN", "Fn"), func("Ctrl", "ControlRight"), func("←", "ArrowLeft"), func("↓", "ArrowDown"), func("→", "ArrowRight")]),
      ...numpadBlock(VANGUARD_MAIN_LEFT + 16.25, 1),
    ],
    decorations: [
      well(0, 0, VANGUARD_MAIN_LEFT + 20.25, 6),
      { type: "screen", x: VANGUARD_MAIN_LEFT + 16.3, y: 0.05, width: 2.8, height: 0.9 },
      { type: "metalKnob", x: VANGUARD_MAIN_LEFT + 19.3, y: 0.07, width: 0.84, height: 0.84 },
    ],
  },
  // VM87 HE: 텐키리스, F12 옆에 로고 키
  17: {
    width: 18.25,
    height: 6.25,
    minWidth: "md",
    keys: [
      ...placeRow(0, 0, [func("Esc", "Escape"), 0.25, ...fRow(1, 4), 0.25, ...fRow(5, 8, "modifier"), 0.25, ...fRow(9, 12), 0.25, blank("Blank1"), 0.25, ...SYSTEM_KEYS]),
      ...mainBlock(1.25),
      ...navBlock(15.25, 1.25),
    ],
    decorations: [...TENKEYLESS_F_WELLS, well(15.25, 0, 3, 1), ...mainWells(1.25)],
  },
  // GV8M-8K: 텐키리스, 오른쪽 위에 다이얼 3개
  18: {
    width: 18.25,
    height: 6.25,
    minWidth: "md",
    keys: [
      ...placeRow(0, 0, [func("Esc", "Escape"), 0.25, ...fRow(1, 4), 0.25, ...fRow(5, 8), 0.25, ...fRow(9, 12), 0.25, func("PrtSc", "PrintScreen")]),
      ...mainBlock(1.25),
      ...navBlock(15.25, 1.25),
    ],
    decorations: [
      ...TENKEYLESS_F_WELLS,
      ...mainWells(1.25),
      { type: "panel", x: 15.18, y: -0.07, width: 3.14, height: 1.14, color: "#AEB4B6" },
      { type: "knob", x: 15.5, y: 0.22, width: 0.6, height: 0.6 },
      { type: "knob", x: 16.35, y: 0.22, width: 0.6, height: 0.6 },
      { type: "knob", x: 17.2, y: 0.09, width: 0.86, height: 0.86 },
    ],
  },
  // F108: 풀배열, 숫자 패드 위에 계산기·음소거·볼륨 키
  19: {
    width: 22.5,
    height: 6.25,
    minWidth: "lg",
    keys: [
      ...placeRow(0, 0, [
        { ...func("Esc", "Escape"), kind: "accent" },
        1,
        ...fRow(1, 4),
        0.5,
        ...fRow(5, 8, "modifier"),
        0.5,
        ...fRow(9, 12),
        0.25,
        ...SYSTEM_KEYS,
        0.25,
        { label: "Calc", code: "LaunchApp2", kind: "letter" },
        { label: "Mute", code: "AudioVolumeMute", kind: "letter" },
        { label: "Vol-", code: "AudioVolumeDown", kind: "letter" },
        { label: "Vol+", code: "AudioVolumeUp", kind: "letter" },
      ]),
      // F108은 Menu 자리에 윈도우 키가 있음
      ...withKind(mainBlock(1.25), "accent", ["Enter"]).map((key) => (key.code === "ContextMenu" ? { ...key, label: "Win", code: "MetaRight" } : key)),
      ...navBlock(15.25, 1.25, "accent"),
      ...withKind(numpadBlock(18.5, 1.25), "accent", ["NumpadEnter"]),
    ],
    decorations: [well(0, 0, 1, 1), well(2, 0, 4, 1), well(6.5, 0, 4, 1), well(11, 0, 4, 1), well(15.25, 0, 3, 1), well(18.5, 0, 4, 1), ...mainWells(1.25), well(18.5, 1.25, 4, 5)],
  },
};
