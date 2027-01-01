// MainLayout

"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import BottomSheet from "./BottomSheet";
import ProductCarousel, {
  type ProductCarouselItem,
} from "../components/ProductCarousel";
import { useProductStore } from "@/store/useProductStore";
import { useBottomSheetStore } from "@/store/useBottomSheetStore";
import { showAlert } from "@/store/useDialogStore";
import { parseHashtags } from "@/utils/hashtags";
import {
  getCurrentUserId,
  likeProductClient,
  unlikeProductClient,
  updateLikedSwitchClient,
} from "@/lib/api/likesClient";

// mui
import { styled } from "@mui/material/styles";
import { recordPurchaseClickClient } from "@/lib/api/purchaseClicksClient";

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

interface MainProduct {
  product_id: number;
  product_name: string;
  hashtags?: string | null;
  image_url: string | null;
  brand_id?: number | null;
  brand_name?: string | null;
  purchase_url?: string | null;
  source_text?: string | null;
  switches: SwitchOption[];
}

// 제품 선택 후 바텀시트가 닫히기까지 기다리는 시간 (ms)
const SHEET_CLOSE_DELAY = 300;

type Props = {
  children: React.ReactNode;
  products?: MainProduct[];
  likedProductIds?: number[];
};

export default function MainLayout({
  children,
  products = [],
  likedProductIds = [],
}: Props) {
  const router = useRouter();
  const pathname = usePathname();

  // 바텀시트는 MainPage에서만 보여줌 (찜목록, 마이페이지 등에선 숨김)
  const isMainPage = pathname === "/MainPage";
  // 열림 상태는 메인 정보 아래 More 버튼에서도 열 수 있도록 store로 공유
  const isBottomSheetOpen = useBottomSheetStore((state) => state.isOpen);
  const setBottomSheetOpen = useBottomSheetStore((state) => state.setOpen);
  const toggleBottomSheet = useBottomSheetStore((state) => state.toggle);
  // 정보 아래 More가 보이지 않을 때만(false) 떠 있는 More 표시
  const inlineMoreVisible = useBottomSheetStore(
    (state) => state.inlineMoreVisible,
  );
  const { selectedProduct, selectedSwitchId, setSelectedProduct } =
    useProductStore();

  // 찜한 상품 id 목록 (서버에서 로그인 유저 기준으로 미리 받아옴, 클릭 시 로컬에서 갱신)
  const [likedIds, setLikedIds] = useState<Set<number>>(
    () => new Set(likedProductIds),
  );
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // 바텀시트 브랜드 필터 (null이면 전체 보기)
  const [selectedBrandId, setSelectedBrandId] = useState<number | null>(null);

  // 등록된 상품이 있는 브랜드만 이름순으로 (드롭다운 항목)
  const brandOptions = useMemo(() => {
    const brandMap = new Map<number, string>();
    products.forEach((product) => {
      if (product.brand_id != null && product.brand_name) {
        brandMap.set(product.brand_id, product.brand_name);
      }
    });
    return Array.from(brandMap, ([id, name]) => ({ id, name })).sort((a, b) =>
      a.name.localeCompare(b.name, "ko"),
    );
  }, [products]);

  // 선택했던 브랜드가 목록에서 사라졌으면 전체로 취급
  const activeBrandId = brandOptions.some(
    (brand) => brand.id === selectedBrandId,
  )
    ? selectedBrandId
    : null;

  // 필터는 캐러셀 목록만 거름 (선택한 상품/썸네일/타건음은 그대로 유지)
  const visibleProducts =
    activeBrandId === null
      ? products
      : products.filter((product) => product.brand_id === activeBrandId);

  useEffect(() => {
    getCurrentUserId().then(setCurrentUserId);
  }, []);

  // 첫 화면 브랜드 카드에서 들어오면(/MainPage?brand=ID) 그 브랜드를 선택하고 바텀시트를 열어줌
  // (등록된 상품이 없는 브랜드면 평소처럼 열림)
  const handleBrandParam = useCallback(
    (brandParam: string) => {
      const brandId = Number(brandParam);
      if (products.some((product) => product.brand_id === brandId)) {
        setSelectedBrandId(brandId);
        setBottomSheetOpen(true);
      }

      // 새로고침해도 다시 적용되지 않도록 주소에서 brand 값 제거
      window.history.replaceState(null, "", pathname);
    },
    [products, pathname, setBottomSheetOpen],
  );

  // 이전 선택 상태 (같은 상품 안에서 스위치만 바뀐 건지 구분하려고 저장)
  const prevSelectionRef = useRef<{
    productId: number | null;
    switchId: number | null;
  }>({ productId: null, switchId: null });

  // 이미 찜한 상품에서 스위치를 바꾸면 찜한 스위치도 같이 바꿔줌
  // (상품 자체를 새로 선택한 경우엔 찜 정보를 건드리지 않음)
  useEffect(() => {
    const prev = prevSelectionRef.current;
    const productId = selectedProduct?.product_id ?? null;
    prevSelectionRef.current = { productId, switchId: selectedSwitchId };

    if (!selectedProduct || !currentUserId) return;
    if (prev.productId !== productId || prev.switchId === selectedSwitchId) {
      return;
    }
    if (!likedIds.has(productId!)) return;

    const targetSwitch = selectedProduct.switches.find(
      (sw) => sw.switch_id === selectedSwitchId,
    );
    if (!targetSwitch?.product_switch_id) return;

    updateLikedSwitchClient(
      currentUserId,
      selectedProduct.product_id,
      targetSwitch.product_switch_id,
    ).catch(() => {
      void showAlert("찜한 스위치 변경 중 오류가 발생했습니다.");
    });
  }, [selectedProduct, selectedSwitchId, currentUserId, likedIds]);

  const handleToggleBottomSheet = () => {
    toggleBottomSheet();
  };

  const handleCloseBottomSheet = () => {
    setBottomSheetOpen(false);
  };

  // 제품을 고르면 선택 표시(체크)가 보이도록 잠깐 뒤에 바텀시트 닫기
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const closeBottomSheetAfterSelect = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setBottomSheetOpen(false), SHEET_CLOSE_DELAY);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  // 찜하기 토글: 로그인 안 되어있으면 로그인 페이지로 이동, 되어있으면 DB에 반영
  const handleLikeChange = async (product: MainProduct, liked: boolean) => {
    if (!currentUserId) {
      router.push("/LoginPage");
      return;
    }

    try {
      if (liked) {
        // 지금 선택된 상품이면 선택한 스위치(청축 등)로, 아니면 기본 스위치로 찜
        const targetSwitch =
          selectedProduct?.product_id === product.product_id
            ? product.switches.find((sw) => sw.switch_id === selectedSwitchId)
            : product.switches.find((sw) => sw.is_default);

        await likeProductClient(
          currentUserId,
          product.product_id,
          targetSwitch?.product_switch_id,
        );
        setLikedIds((prev) => new Set(prev).add(product.product_id));
      } else {
        await unlikeProductClient(currentUserId, product.product_id);
        setLikedIds((prev) => {
          const next = new Set(prev);
          next.delete(product.product_id);
          return next;
        });
      }
    } catch {
      await showAlert("찜하기 처리 중 오류가 발생했습니다.");
    }
  };

  // '구매하러 가기' 클릭 기록 (새 탭 열기는 링크가 처리, 기록 실패해도 이동엔 영향 없게 에러는 무시)
  const handlePurchaseClick = () => {
    if (!selectedProduct) return;

    const selectedSwitch = selectedProduct.switches.find((sw) => sw.switch_id === selectedSwitchId);

    recordPurchaseClickClient(selectedProduct.product_id, selectedSwitch?.product_switch_id ?? null).catch(() => {});
  };

  // 등록된 상품 → 캐러셀 아이템으로 매핑 (선택 시 타건음 재생용 상품으로 지정)
  const carouselItems: ProductCarouselItem[] = visibleProducts.map((product) => ({
    id: product.product_id,
    imageSrc: product.image_url ?? undefined,
    title: product.product_name,
    // 상품 등록 때 입력한 해시태그를 바텀시트 카드에 노출
    tags: parseHashtags(product.hashtags),
    showCheck: true,
    showLike: true,
    checked: selectedProduct?.product_id === product.product_id,
    defaultLiked: likedIds.has(product.product_id),
    onCheckChange: (checked: boolean) => {
      setSelectedProduct(product);
      // 새로 선택한 경우에만 닫음 (이미 선택된 제품을 다시 누르면 그대로)
      if (checked) closeBottomSheetAfterSelect();
    },
    onLikeChange: (liked: boolean) => handleLikeChange(product, liked),
  }));

  return (
    <>
      <MainWrap {...(PAGE_PADDING[pathname] ?? DEFAULT_PADDING)}>{children}</MainWrap>

      {isMainPage && (
        <Suspense fallback={null}>
          <BrandParamSync onBrandParam={handleBrandParam} />
        </Suspense>
      )}

      {isMainPage && (
        <BottomSheet
          open={isBottomSheetOpen}
          onToggle={handleToggleBottomSheet}
          onClose={handleCloseBottomSheet}
          showFloatingMore={inlineMoreVisible === false}
        >
          <ProductCarousel
            brandFilter={
              brandOptions.length > 0
                ? {
                    options: brandOptions,
                    selectedId: activeBrandId,
                    onChange: setSelectedBrandId,
                  }
                : undefined
            }
            items={carouselItems}
            purchaseUrl={selectedProduct?.purchase_url}
            onPurchaseClick={handlePurchaseClick}
          />
        </BottomSheet>
      )}
    </>
  );
}

// 주소의 brand 값을 읽어서 전달 (useSearchParams는 Suspense 안에서 써야 정적 페이지 빌드가 깨지지 않음)
function BrandParamSync({
  onBrandParam,
}: {
  onBrandParam: (brandParam: string) => void;
}) {
  const searchParams = useSearchParams();
  const brandParam = searchParams.get("brand");

  useEffect(() => {
    if (brandParam) onBrandParam(brandParam);
  }, [brandParam, onBrandParam]);

  return null;
}

// 화면별 위아래 여백 (clamp: 화면 폭에 맞춰 최솟값~최댓값 사이에서 커짐)
type PagePadding = { paddingTop: string; paddingBottom: string };

const DEFAULT_PADDING: PagePadding = { paddingTop: "clamp(40px, 4.5vw, 64px)", paddingBottom: "104px" };
const FORM_PADDING_TOP = "clamp(40px, 5vw, 72px)";

const PAGE_PADDING: Record<string, PagePadding> = {
  // 메인은 입력창부터 More 버튼까지 첫 화면에 들어오도록 위 여백을 줄임
  "/MainPage": { paddingTop: "36px", paddingBottom: "72px" },
  "/LoginPage": { paddingTop: FORM_PADDING_TOP, paddingBottom: "112px" },
  "/SignUpPage": { paddingTop: FORM_PADDING_TOP, paddingBottom: "112px" },
  "/ConsentPage": { paddingTop: FORM_PADDING_TOP, paddingBottom: "104px" },
  "/MyPage": { paddingTop: FORM_PADDING_TOP, paddingBottom: "96px" },
};

const MainWrap = styled("main", {
  shouldForwardProp: (prop) => prop !== "paddingTop" && prop !== "paddingBottom",
})<PagePadding>(({ theme, paddingTop, paddingBottom }) => ({
  width: "100%",
  margin: "0 auto",
  padding: `${paddingTop} 10% ${paddingBottom}`,
  boxSizing: "border-box",

  [theme.breakpoints.down("md")]: {
    padding: `${paddingTop} 5% ${paddingBottom}`,
  },
}));
