// 관리자 목록에서 '삭제'를 눌렀을 때 한 번 더 묻는 창
import { showConfirm } from "@/store/useDialogStore";

// kind: 상품·브랜드·스위치·회원·사운드, name: 지울 대상 이름
// detail: 함께 지워지는 것 (DB 외래키 규칙과 같게 쓸 것 — 규칙을 바꾸면 문구도 같이 바꾸기)
export const confirmDelete = (kind: string, name: string, detail: string) =>
  showConfirm({
    title: `${kind} 삭제`,
    message: `${name}\n\n${detail}\n삭제하면 되돌릴 수 없습니다.`,
    confirmLabel: "삭제",
    danger: true,
  });
