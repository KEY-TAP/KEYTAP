"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

// mui
import { styled } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Snackbar from "@mui/material/Snackbar";

// components
import CompareModal, { type CompareProduct } from "./CompareModal";
import ProductCard from "@/common/components/ProductCard";

// api
import { getCurrentUserId, unlikeProductClient } from "@/lib/api/likesClient";
import { showAlert } from "@/store/useDialogStore";

interface Sound {
  sound_id: number;
  sound_url: string;
  sound_type: string;
}

interface SwitchOption {
  product_switch_id?: number;
  switch_id: number;
  switch_name: string;
  switch_type: string;
  is_default: boolean;
  sounds: Sound[];
}

interface LikedProduct {
  product_id: number;
  product_name: string;
  description: string | null;
  image_url: string | null;
  source_text?: string | null;
  switches: SwitchOption[];
  liked_product_switch_id?: number | null;
}

interface Props {
  products: LikedProduct[];
}

// 찜할 때 선택한 스위치 (없으면 기본 스위치, 그것도 없으면 첫 번째 스위치)
function getLikedSwitch(product: LikedProduct) {
  return (
    product.switches.find(
      (sw) => sw.product_switch_id === product.liked_product_switch_id,
    ) ??
    product.switches.find((sw) => sw.is_default) ??
    product.switches[0] ??
    null
  );
}

export default function FavoriteList({ products }: Props) {
  const router = useRouter();
  const [items, setItems] = useState<LikedProduct[]>(products);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isToastOpen, setIsToastOpen] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    getCurrentUserId().then(setCurrentUserId);
  }, []);

  const hasItems = items.length > 0;

  // 비교 모달 셀렉트박스에 노출할 전체 옵션 (찜할 때 선택한 스위치 기준)
  const compareOptions = useMemo<CompareProduct[]>(
    () =>
      items.map((product) => {
        const likedSwitch = getLikedSwitch(product);
        const longSound = likedSwitch?.sounds.find(
          (s) => s.sound_type === "long",
        );

        return {
          id: product.product_id,
          title: likedSwitch
            ? `${product.product_name} (${likedSwitch.switch_name})`
            : product.product_name,
          imageSrc: product.image_url ?? undefined,
          description: product.description,
          sourceText: product.source_text ?? null,
          soundLabel: likedSwitch
            ? `${likedSwitch.switch_name} 타건음 듣기`
            : "등록된 타건음 없음",
          soundUrl: longSound?.sound_url,
        };
      }),
    [items],
  );

  const compareItems = useMemo(() => {
    const matchedItems = compareOptions.filter((item) =>
      selectedIds.includes(item.id),
    );
    const fallbackItems = compareOptions.filter(
      (item) => !selectedIds.includes(item.id),
    );

    return [...matchedItems, ...fallbackItems].slice(0, 3);
  }, [compareOptions, selectedIds]);

  const compareModalKey = useMemo(
    () => compareItems.map((item) => item.id).join("-"),
    [compareItems],
  );

  const handleCheckChange = (itemId: number, checked: boolean) => {
    if (checked) {
      if (selectedIds.length >= 3) {
        setIsToastOpen(true);
        return false;
      }

      setSelectedIds((prev) => [...prev, itemId]);
      return true;
    }

    setSelectedIds((prev) => prev.filter((id) => id !== itemId));
    return true;
  };

  // 찜목록에서 하트를 다시 눌러 찜 해제 → 목록에서 제거
  const handleUnlike = async (productId: number) => {
    if (!currentUserId) return;

    try {
      await unlikeProductClient(currentUserId, productId);
      setItems((prev) => prev.filter((item) => item.product_id !== productId));
      setSelectedIds((prev) => prev.filter((id) => id !== productId));
    } catch {
      await showAlert("찜 해제 중 오류가 발생했습니다.");
    }
  };

  const handleOpenCompare = () => {
    setIsCompareOpen(true);
  };

  const handleCloseCompare = () => {
    setIsCompareOpen(false);
  };

  const handleCloseToast = () => {
    setIsToastOpen(false);
  };

  return (
    <PageWrap>
      <TopBar>
        <TitleText>찜 목록</TitleText>

        <ButtonRow>
          {/* 찜목록에서 메인페이지로 돌아가는 버튼 */}
          <HomeButton type="button" variant="outlined" onClick={() => router.push("/MainPage")}>
            메인으로
          </HomeButton>

          {/* 찜한 제품이 없으면 비교할 것이 없으므로 비활성 */}
          <CompareButton
            type="button"
            variant="contained"
            disableElevation
            disabled={!hasItems}
            onClick={handleOpenCompare}
          >
            한눈에 비교하기
          </CompareButton>
        </ButtonRow>
      </TopBar>

      {hasItems ? (
        <GridList>
          {items.map((item) => (
            <ProductCard
              key={item.product_id}
              imageSrc={item.image_url ?? undefined}
              title={item.product_name}
              showCheck
              showLike
              defaultChecked={false}
              defaultLiked
              onCheckChange={(checked) =>
                handleCheckChange(item.product_id, checked)
              }
              onLikeChange={(liked) => {
                if (!liked) handleUnlike(item.product_id);
              }}
            />
          ))}
        </GridList>
      ) : (
        <EmptyText>담겨 있는 상품이 없습니다</EmptyText>
      )}

      <CompareModal
        key={compareModalKey}
        open={isCompareOpen}
        onClose={handleCloseCompare}
        items={compareItems}
        options={compareOptions}
      />

      <ToastBar
        open={isToastOpen}
        autoHideDuration={2500}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        message="최대 3개까지만 선택할 수 있습니다."
      />
    </PageWrap>
  );
}

// 위아래·좌우 여백은 MainLayout의 MainWrap에서 줌
const PageWrap = styled(Box)(() => ({
  width: "100%",
}));

const TopBar = styled(Box)(() => ({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "16px 24px",
  marginBottom: "36px",
}));

const TitleText = styled("h1")(({ theme }) => ({
  margin: 0,
  fontSize: "clamp(30px, 2.5vw, 36px)",
  fontWeight: 700,
  lineHeight: 1.3,
  letterSpacing: "-0.02em",
  color: theme.palette.primary.main,
}));

// 상단 버튼들 (메인으로 / 한눈에 비교하기)
const ButtonRow = styled(Box)(() => ({
  display: "flex",
  alignItems: "center",
  gap: "10px",
}));

const TopButton = styled(Button)(() => ({
  height: "48px",
  padding: "0 24px",
  fontSize: "16px",
  letterSpacing: "normal",
  whiteSpace: "nowrap",
}));

const HomeButton = styled(TopButton)(({ theme }) => ({
  borderColor: theme.palette.input.border,
  color: theme.palette.text.primary,

  "&:hover": {
    borderColor: theme.palette.primary.main,
    backgroundColor: theme.palette.background.subtle,
  },
}));

const CompareButton = styled(TopButton)(({ theme }) => ({
  "&.Mui-disabled": {
    backgroundColor: theme.palette.grey[100],
    color: theme.palette.grey[600],
  },
}));

const GridList = styled(Box)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
  gap: "40px 28px",

  [theme.breakpoints.down("md")]: {
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "28px 16px",
  },
}));

const EmptyText = styled("p")(({ theme }) => ({
  margin: "120px 0",
  textAlign: "center",
  fontSize: "17px",
  color: theme.palette.text.secondary,
}));

// 화면 아래 가운데에 잠깐 떴다 사라지는 안내
const ToastBar = styled(Snackbar)(({ theme }) => ({
  // MUI 기본값(화면 폭별 위치, 모바일에서 양옆으로 늘어남)보다 우선하도록 &&로 지정
  "&&": { bottom: "32px" },

  "& .MuiSnackbarContent-root": {
    minWidth: 0,
    flexGrow: 0,
    padding: "14px 22px",
    borderRadius: "12px",
    backgroundColor: theme.palette.grey[800],
    boxShadow: "none",
    color: theme.palette.common.white,
    fontSize: "15px",
    fontWeight: 500,
    letterSpacing: "-0.02em",
  },

  "& .MuiSnackbarContent-message": {
    padding: 0,
  },
}));
