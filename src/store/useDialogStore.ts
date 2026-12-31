// 사이트 공용 알림 창·확인 창 (화면은 common/components/DialogHost.tsx에서 한 번만 그림)
// 브라우저 기본 alert()처럼 어디서든 부를 수 있고, 닫을 때까지 기다리려면 await를 붙임
//   await showAlert("저장되었습니다.");
//   if (await showConfirm({ title: "상품 삭제", message: "삭제하시겠습니까?" })) { ... }

import { create } from "zustand";

interface DialogRequest {
  title?: string;
  message: string;
  // 확인 창이면 실행 버튼 이름 (알림 창이면 없음)
  confirmLabel?: string;
  danger?: boolean;
  // 실행 버튼을 누르면 true, 그 밖의 방법으로 닫으면 false
  resolve: (confirmed: boolean) => void;
}

interface DialogStore {
  isOpen: boolean;
  current: DialogRequest | null;
  // 창이 떠 있을 때 들어온 요청은 앞의 창이 닫힌 뒤 차례로 보여줌
  queue: DialogRequest[];
  request: (request: DialogRequest) => void;
  close: (confirmed: boolean) => void;
  showNext: () => void;
}

export const useDialogStore = create<DialogStore>((set, get) => ({
  isOpen: false,
  current: null,
  queue: [],
  request: (request) =>
    set((state) =>
      state.current ? { queue: [...state.queue, request] } : { current: request, isOpen: true },
    ),
  close: (confirmed) => {
    const { isOpen, current } = get();
    if (!isOpen) return;

    set({ isOpen: false });
    current?.resolve(confirmed);
  },
  showNext: () =>
    set(({ queue: [next, ...rest] }) => ({ current: next ?? null, isOpen: next !== undefined, queue: rest })),
}));

export function showAlert(message: string, title?: string) {
  return new Promise<void>((resolve) => {
    useDialogStore.getState().request({ title, message, resolve: () => resolve() });
  });
}

export function showConfirm(options: { title: string; message: string; confirmLabel?: string; danger?: boolean }) {
  return new Promise<boolean>((resolve) => {
    useDialogStore.getState().request({ confirmLabel: "확인", ...options, resolve });
  });
}
