"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { deleteProductClient } from "@/lib/api/productsClients";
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
import { exportProducts } from "./exportProducts";

// mui
import { styled } from "@mui/material/styles";

interface ProductImage {
  image_url: string;
  is_primary: boolean;
}

// 스위치별 재생 기록 개수 (user_plays count 집계 결과)
interface ProductSwitchPlay {
  id: number;
  switches?: { switch_name: string } | { switch_name: string }[] | null;
  user_plays: { count: number }[] | null;
}

interface Product {
  product_id: number;
  product_name: string;
  product_type: string | null;
  description: string | null;
  created_at: string;
  // 상품 → 브랜드는 하나만 연결돼 실제로는 객체로 오지만, 조회 함수 타입은 배열로 추론돼 둘 다 받음
  brands: { brand_name: string } | { brand_name: string }[] | null;
  product_images: ProductImage[] | null;
  product_switches?: ProductSwitchPlay[] | null;
}

interface Props {
  products: Product[];
}

const TABLE_COLUMNS = "44px minmax(0, 2.2fr) minmax(0, 1fr) minmax(0, 0.8fr) minmax(0, 1.4fr) 44px";

const getThumbnailUrl = (images: Product["product_images"]) => {
  if (!images || images.length === 0) return null;
  return images.find((img) => img.is_primary)?.image_url ?? images[0].image_url;
};

// 브랜드명 (객체·배열 어느 형태로 와도 처리)
const getBrandName = (brands: Product["brands"]) => (Array.isArray(brands) ? brands[0] : brands)?.brand_name ?? "-";

// 상품에 연결된 모든 스위치의 재생 횟수를 합산
const getPlayCount = (switches: Product["product_switches"]) => {
  if (!switches) return 0;
  return switches.reduce((total, sw) => total + (sw.user_plays?.[0]?.count ?? 0), 0);
};

// 스위치별 재생 횟수 (스위치 이름 + 횟수)
const getSwitchPlayCounts = (switches: Product["product_switches"]) => {
  if (!switches) return [];

  return switches.map((sw) => {
    const switchInfo = Array.isArray(sw.switches) ? sw.switches[0] : sw.switches;

    return {
      id: sw.id,
      name: switchInfo?.switch_name ?? "-",
      count: sw.user_plays?.[0]?.count ?? 0,
    };
  });
};

export default function ProductTable({ products }: Props) {
  const router = useRouter();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [keyword, setKeyword] = useState("");

  // 전체 목록 엑셀 내려받기 (연속 클릭 시 중복 실행 방지)
  const isExportingRef = useRef(false);
  const [exportError, setExportError] = useState("");

  const handleExport = async () => {
    if (isExportingRef.current) return;
    isExportingRef.current = true;

    try {
      await exportProducts(products);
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
    const target = products.find((product) => product.product_id === selectedId);

    handleMenuClose();
    if (!target) return;

    if (!(await confirmDelete("상품", target.product_name, "이미지와 찜·재생·구매 클릭 기록도 함께 삭제됩니다."))) return;

    try {
      await deleteProductClient(target.product_id);
      router.refresh(); // 삭제 후 목록 새로고침
    } catch {
      await showAlert("상품을 삭제하지 못했습니다. 잠시 후 다시 시도해주세요.", "삭제 실패");
    }
  };

  const handleEdit = () => {
    if (!selectedId) return;

    router.push(`/admin/products/${selectedId}/edit`);
    handleMenuClose();
  };

  const filterProducts = products.filter((products) => {
    if (!keyword) return true;

    return products.product_name.toLowerCase().includes(keyword.toLowerCase());
  });

  return (
    <>
      <TopBar>
        <TotalCount>
          전체<strong>{products.length}</strong>
        </TotalCount>

        <SearchField placeholder="상품명 검색" value={keyword} onChange={setKeyword} />
      </TopBar>

      <TableArea>
        <div>
          <TableHeader columns={TABLE_COLUMNS}>
            <span>No.</span>
            <span>상품명</span>
            <span>브랜드</span>
            <span>등록일</span>
            <span>재생 횟수</span>
            <span />
          </TableHeader>

          {filterProducts.map((product, index) => {
            const thumbnailUrl = getThumbnailUrl(product.product_images);
            const brandName = getBrandName(product.brands);

            return (
              <TableRow key={product.product_id} columns={TABLE_COLUMNS}>
                <span>{index + 1}</span>

                <ProductCell>
                  <Thumbnail>{thumbnailUrl && <ThumbnailImage src={thumbnailUrl} alt="" />}</Thumbnail>

                  <Stack>
                    <NameText title={product.product_name}>{product.product_name}</NameText>

                    {product.description && <SubText title={product.description}>{product.description}</SubText>}
                  </Stack>
                </ProductCell>

                <DataText title={brandName}>{brandName}</DataText>

                <DataText>{product.created_at.slice(0, 10)}</DataText>

                <Stack>
                  <PlayTotal>{getPlayCount(product.product_switches).toLocaleString()}</PlayTotal>

                  {/* 합계 아래에 스위치별 재생 횟수 노출 */}
                  {getSwitchPlayCounts(product.product_switches).map((sw) => (
                    <SubText key={sw.id} title={`${sw.name} ${sw.count.toLocaleString()}`}>
                      {sw.name} {sw.count.toLocaleString()}
                    </SubText>
                  ))}
                </Stack>

                <RowMenuButton
                  label={`${product.product_name} 관리 메뉴`}
                  open={selectedId === product.product_id}
                  onClick={(e) => handleMenuOpen(e, product.product_id)}
                />
              </TableRow>
            );
          })}

          {keyword && filterProducts.length === 0 && <EmptyText>검색 결과가 없습니다</EmptyText>}
        </div>
      </TableArea>

      <TableActions>
        <OutlineButton onClick={handleExport}>전체 목록 내보내기</OutlineButton>

        <PrimaryButton onClick={() => router.push("/admin/products/register")}>상품 등록</PrimaryButton>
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

const ProductCell = styled("div")({
  minWidth: 0,
  padding: "12px 0",
  display: "flex",
  alignItems: "center",
  gap: "14px",
});

const Thumbnail = styled("span")(({ theme }) => ({
  flexShrink: 0,
  width: "52px",
  height: "52px",
  borderRadius: "8px",
  overflow: "hidden",
  backgroundColor: theme.palette.secondary.main,
}));

const ThumbnailImage = styled("img")({
  width: "100%",
  height: "100%",
  display: "block",
  objectFit: "cover",
});

const Stack = styled("div")({
  minWidth: 0,
  display: "flex",
  flexDirection: "column",
});

const SubText = styled(DataText)({ fontSize: "14px" });

const PlayTotal = styled("span")(({ theme }) => ({ color: theme.palette.text.primary }));
