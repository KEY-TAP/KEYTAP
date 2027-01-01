export type KeyItem = {
  label: string;
  shiftLabel?: string; // Shift와 같이 누를 때 나오는 기호 (키 위쪽에 표시)
  hangul?: string; // 한글 자모 (키 오른쪽 아래에 표시)
  code?: string;
  value?: string;
  width?: number;
};
