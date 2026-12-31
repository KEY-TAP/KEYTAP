"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { deleteBrandClient } from "@/lib/api/brandsClient";
import BrandRegisterModal from "./BrandRegisterModal";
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
import { exportBrands } from "./exportBrands";

// brands/page.tsx에서 넘겨주는 데이터 타입
// products가 배열인 이유: Supabase JOIN 결과는 항상 배열로 반환됨
interface Brand {
  brand_id: number;
  brand_name: string;
  created_at: string;
  products: { product_id: number }[] | null;
}

interface Props {
  brands: Brand[];
}

const TABLE_COLUMNS = "44px minmax(0, 2fr) minmax(0, 1.4fr) 44px";

export default function BrandTable({ brands }: Props) {
  const router = useRouter();

  // 점 3개 메뉴 상태
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // 브랜드 등록 모달 열림/닫힘 상태
  const [modalOpen, setModalOpen] = useState(false);

  // 수정할 브랜드 (있으면 수정 모달 열림)
  const [editBrand, setEditBrand] = useState<{ brandId: number; brandName: string } | null>(null);
  const [editError, setEditError] = useState("");

  // 검색어 상태
  const [keyword, setKeyword] = useState("");

  // 전체 목록 엑셀 내려받기 (연속 클릭 시 중복 실행 방지)
  const isExportingRef = useRef(false);
  const [exportError, setExportError] = useState("");

  const handleExport = async () => {
    if (isExportingRef.current) return;
    isExportingRef.current = true;

    try {
      await exportBrands(brands);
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

  // 메뉴에서 "수정" 클릭: 선택한 브랜드로 수정 모달 열기
  const handleEditOpen = () => {
    const target = brands.find((brand) => brand.brand_id === selectedId);
    if (target) setEditBrand({ brandId: target.brand_id, brandName: target.brand_name });

    handleMenuClose();
  };

  const handleDelete = async () => {
    const target = brands.find((brand) => brand.brand_id === selectedId);

    handleMenuClose();
    if (!target) return;

    // 상품에는 브랜드가 꼭 있어야 해서, 상품이 있는 브랜드는 DB에서 삭제가 거부됨
    const productCount = target.products?.length ?? 0;
    if (productCount > 0) {
      await showAlert(
        `${target.brand_name}에 등록된 상품이 ${productCount}개 있어 삭제할 수 없습니다.\n상품의 브랜드를 바꾸거나 상품을 먼저 삭제해주세요.`,
        "브랜드 삭제",
      );
      return;
    }

    if (!(await confirmDelete("브랜드", target.brand_name, "등록된 상품이 없는 브랜드입니다."))) return;

    try {
      await deleteBrandClient(target.brand_id);
      router.refresh(); // 삭제 후 목록 새로고침
    } catch {
      await showAlert("브랜드를 삭제하지 못했습니다. 잠시 후 다시 시도해주세요.", "삭제 실패");
    }
  };

  // 모달에서 등록 완료 후 호출되는 콜백
  const handleRegisterSuccess = () => {
    setModalOpen(false);
    router.refresh(); // 등록 후 목록 새로고침
  };

  // 모달에서 수정 완료 후 호출되는 콜백
  const handleEditSuccess = () => {
    setEditBrand(null);
    router.refresh(); // 수정 후 목록 새로고침
  };

  const handleEditError = () => {
    setEditError("브랜드를 수정하지 못했습니다. 잠시 후 다시 시도해주세요.");
  };

  // 검색어가 있으면 브랜드명에 검색어가 포함된 브랜드만 표시
  const filterBrands = brands.filter((brand) => {
    if (!keyword) return true;

    return brand.brand_name.toLowerCase().includes(keyword.toLowerCase());
  });

  return (
    <>
      <TopBar>
        <TotalCount>
          전체<strong>{brands.length}</strong>
        </TotalCount>

        <SearchField placeholder="브랜드명 검색" value={keyword} onChange={setKeyword} />
      </TopBar>

      <TableArea>
        <div>
          <TableHeader columns={TABLE_COLUMNS}>
            <span>No.</span>
            <span>브랜드명</span>
            <span>등록된 제품 수</span>
            <span />
          </TableHeader>

          {filterBrands.map((brand, index) => (
            <TableRow key={brand.brand_id} columns={TABLE_COLUMNS}>
              <span>{index + 1}</span>

              <NameText title={brand.brand_name}>{brand.brand_name}</NameText>

              {/* products 배열 길이 = 해당 브랜드에 등록된 제품 수 */}
              <DataText>{brand.products?.length ?? 0}</DataText>

              <RowMenuButton
                label={`${brand.brand_name} 관리 메뉴`}
                open={selectedId === brand.brand_id}
                onClick={(e) => handleMenuOpen(e, brand.brand_id)}
              />
            </TableRow>
          ))}

          {keyword && filterBrands.length === 0 && <EmptyText>검색 결과가 없습니다</EmptyText>}
        </div>
      </TableArea>

      <TableActions>
        <OutlineButton onClick={handleExport}>전체 목록 내보내기</OutlineButton>

        <PrimaryButton onClick={() => setModalOpen(true)}>브랜드 등록</PrimaryButton>
      </TableActions>

      <RowMenu anchorEl={anchorEl} onClose={handleMenuClose}>
        <RowMenuItem onClick={handleEditOpen}>수정</RowMenuItem>
        <RowMenuItem danger onClick={handleDelete}>
          삭제
        </RowMenuItem>
      </RowMenu>

      {/*
        modalOpen이 true일 때만 모달 렌더링
        onClose: 모달 닫기
        onSuccess: 등록 완료 후 목록 새로고침
      */}
      <BrandRegisterModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={handleRegisterSuccess}
      />

      {/* 수정 모달: 열 때마다 새로 그려서 선택한 브랜드 이름으로 채움 */}
      {editBrand && (
        <BrandRegisterModal
          key={editBrand.brandId}
          open
          editBrand={editBrand}
          onClose={() => setEditBrand(null)}
          onSuccess={handleEditSuccess}
          onEditError={handleEditError}
        />
      )}

      <AlertDialog open={editError !== ""} title="수정 실패" message={editError} onClose={() => setEditError("")} />

      <AlertDialog open={exportError !== ""} title="내보내기 실패" message={exportError} onClose={() => setExportError("")} />
    </>
  );
}
