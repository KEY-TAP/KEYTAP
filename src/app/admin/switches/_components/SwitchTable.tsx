"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { deleteSwitchClient } from "@/lib/api/switchesClient";
import SearchField from "../../_common/_components/SearchField";
import { confirmDelete } from "../../_common/confirmDelete";
import { showAlert } from "@/store/useDialogStore";
import AlertDialog from "@/common/components/AlertDialog";
import {
  TopBar,
  TotalCount,
  TableArea,
  TableHeader,
  TableRow,
  NameText,
  DataText,
  EmptyText,
  RowMenuButton,
  RowMenu,
  RowMenuItem,
  TableActions,
  OutlineButton,
  PrimaryButton,
} from "../../_common/_components/tableStyles";
import { exportSwitches } from "./exportSwitches";

interface Sound {
  sound_id: number;
  sound_url: string;
  sound_type: string;
}

interface Switch {
  switch_id: number;
  switch_name: string;
  switch_type: string;
  manufacture: string | null;
  created_at: string;
  sounds: Sound[] | null;
}

interface Props {
  switches: Switch[];
}

const TABLE_COLUMNS = "44px minmax(0, 1.8fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.2fr) 44px";

export default function SwitchTable({ switches }: Props) {
  const router = useRouter();

  // 점 3개 메뉴 상태
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // 검색어 상태
  const [keyword, setKeyword] = useState("");

  // 전체 목록 엑셀 내려받기 (연속 클릭 시 중복 실행 방지)
  const isExportingRef = useRef(false);
  const [exportError, setExportError] = useState("");

  const handleExport = async () => {
    if (isExportingRef.current) return;
    isExportingRef.current = true;

    try {
      await exportSwitches(switches);
    } catch {
      setExportError("목록을 내보내지 못했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      isExportingRef.current = false;
    }
  };

  const handleMenuOpen = (e: React.MouseEvent<HTMLElement>, id: number) => {
    setAnchorEl(e.currentTarget);
    setSelectedId(id);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedId(null);
  };

  const handleDelete = async () => {
    const target = switches.find((sw) => sw.switch_id === selectedId);

    handleMenuClose();
    if (!target) return;

    if (!(await confirmDelete("스위치", target.switch_name, "등록된 사운드와 이 스위치의 재생 기록도 함께 삭제되고, 연결된 상품에서도 빠집니다."))) return;

    try {
      await deleteSwitchClient(target.switch_id);
      router.refresh(); // 삭제 후 목록 새로고침
    } catch {
      await showAlert("스위치를 삭제하지 못했습니다. 잠시 후 다시 시도해주세요.", "삭제 실패");
    }
  };

  const handleEdit = () => {
    if (!selectedId) return;

    router.push(`/admin/switches/${selectedId}/edit`);
    handleMenuClose();
  };

  // 스위치명 검색
  const filterSwitches = switches.filter((sw) => {
    if (!keyword) return true;

    return sw.switch_name.toLowerCase().includes(keyword.toLowerCase());
  });

  return (
    <>
      <TopBar>
        <TotalCount>
          전체<strong>{switches.length}</strong>
        </TotalCount>

        <SearchField placeholder="스위치명 검색" value={keyword} onChange={setKeyword} />
      </TopBar>

      <TableArea>
        <div>
          <TableHeader columns={TABLE_COLUMNS}>
            <span>No.</span>
            <span>스위치명</span>
            <span>스위치 타입</span>
            <span>제조사</span>
            <span>사운드</span>
            <span />
          </TableHeader>

          {filterSwitches.map((sw, index) => (
            <TableRow key={sw.switch_id} columns={TABLE_COLUMNS}>
              <span>{index + 1}</span>

              <NameText title={sw.switch_name}>{sw.switch_name}</NameText>

              <DataText>{sw.switch_type}</DataText>

              <DataText>{sw.manufacture ?? "-"}</DataText>

              {/* 사운드 파일명만 표시 */}
              <DataText>{sw.sounds?.[0] ? sw.sounds[0].sound_url.split("/").pop() : "-"}</DataText>

              <RowMenuButton
                label={`${sw.switch_name} 관리 메뉴`}
                open={selectedId === sw.switch_id}
                onClick={(e) => handleMenuOpen(e, sw.switch_id)}
              />
            </TableRow>
          ))}

          {keyword && filterSwitches.length === 0 && <EmptyText>검색 결과가 없습니다</EmptyText>}
        </div>
      </TableArea>

      <TableActions>
        <OutlineButton onClick={handleExport}>전체 목록 내보내기</OutlineButton>

        <PrimaryButton onClick={() => router.push("/admin/switches/register")}>스위치 등록</PrimaryButton>
      </TableActions>

      <RowMenu anchorEl={anchorEl} onClose={handleMenuClose}>
        <RowMenuItem onClick={handleEdit}>수정</RowMenuItem>
        <RowMenuItem danger onClick={handleDelete}>
          삭제
        </RowMenuItem>
      </RowMenu>

      <AlertDialog open={exportError !== ""} title="내보내기 실패" message={exportError} onClose={() => setExportError("")} />
    </>
  );
}
