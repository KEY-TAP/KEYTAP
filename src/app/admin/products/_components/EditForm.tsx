"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  updateProductClient,
  deleteProductImageClient,
  setPrimaryProductImageClient,
  uploadProductImageClient,
  syncProductSwitchesClient,
} from "@/lib/api/productsClients";
import ImageUpload, { type ImageItem } from "./ImageUpload";
import AlertDialog from "@/app/admin/_common/_components/AlertDialog";
import {
  FormWrap,
  Section,
  SectionTitle,
  FieldGrid,
  FieldLabel,
  AdminInput,
  AdminTextarea,
  StickyActions,
} from "@/app/admin/_common/_components/adminFormStyles";
import { PlainButton, PrimaryButton } from "@/app/admin/_common/_components/tableStyles";
import OptionSelect from "@/common/components/OptionSelect";

// mui
import { styled } from "@mui/material/styles";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import { isValidPurchaseUrl, toPurchaseUrlValue } from "@/lib/purchaseUrl";

interface Brand {
  brand_id: number;
  brand_name: string;
}

interface Switch {
  switch_id: number;
  switch_name: string;
  switch_type: string;
}

interface ExistingImage {
  image_id: number;
  image_url: string;
  is_primary: boolean;
}

interface Product {
  product_id: number;
  product_name: string;
  product_type: string | null;
  description: string | null;
  hashtags: string | null;
  purchase_url: string | null;
  source_text: string | null;
  fk_brand_id: number;
  product_images: ExistingImage[] | null;
  switch_ids: number[];
}

interface Props {
  product: Product;
  brands: Brand[];
  switches: Switch[];
}

// 등록된 이미지 → 이미지 목록 한 줄
const toImageItem = (image: ExistingImage): ImageItem => ({
  key: `image-${image.image_id}`,
  url: image.image_url,
  name: "등록된 이미지",
  imageId: image.image_id,
});

export default function EditForm({ product, brands, switches }: Props) {
  const router = useRouter();

  const [productName, setProductName] = useState(product.product_name);
  const [brandId, setBrandId] = useState<number | "">(product.fk_brand_id);
  const [productType, setProductType] = useState(product.product_type ?? "");
  const [description, setDescription] = useState(product.description ?? "");
  const [hashtags, setHashtags] = useState(product.hashtags ?? "");
  const [purchaseUrl, setPurchaseUrl] = useState(product.purchase_url ?? "");
  const [sourceText, setSourceText] = useState(product.source_text ?? "");

  const [selectedSwitchIds, setSelectedSwitchIds] = useState<number[]>(
    product.switch_ids ?? [],
  );

  // 이미 등록된 이미지 (등록한 순서대로)
  const existingImages = [...(product.product_images ?? [])].sort((a, b) => a.image_id - b.image_id);
  const existingPrimaryId = existingImages.find((image) => image.is_primary)?.image_id ?? null;

  // 화면에 보이는 이미지 목록 (등록된 이미지 + 새로 고른 파일). '수정 완료'를 눌러야 실제로 반영됨
  const [images, setImages] = useState<ImageItem[]>(() => existingImages.map(toImageItem));
  const [primaryImageKey, setPrimaryImageKey] = useState<string | null>(
    existingPrimaryId === null ? null : `image-${existingPrimaryId}`,
  );
  const [loading, setLoading] = useState(false);
  const [imageErrorMessage, setImageErrorMessage] = useState<string | null>(
    null,
  );

  const handleSwitchToggle = (switchId: number) => {
    setSelectedSwitchIds((prev) =>
      prev.includes(switchId)
        ? prev.filter((id) => id !== switchId)
        : [...prev, switchId],
    );
  };

  // 이미지 변경 내용을 저장하고, 실패한 항목의 안내 문구를 돌려줌
  const saveImages = async () => {
    const errors: string[] = [];

    // 1. 목록에서 뺀 등록 이미지 삭제
    const removedImages = existingImages.filter((image) => !images.some((item) => item.imageId === image.image_id));
    const deleteResults = await Promise.allSettled(
      removedImages.map((image) => deleteProductImageClient(image.image_id, image.image_url)),
    );
    const failedDeleteCount = deleteResults.filter((result) => result.status === "rejected").length;

    if (failedDeleteCount > 0) {
      errors.push(`이미지 ${failedDeleteCount}개를 삭제하지 못했습니다. 잠시 후 다시 시도해주세요.`);
    }

    // 2. 새로 고른 이미지 업로드 (대표로 고른 이미지면 기존 대표는 해제됨)
    const newImages = images.filter((item): item is ImageItem & { file: File } => item.file !== undefined);
    const uploadResults = await Promise.allSettled(
      newImages.map(({ key, file }) => uploadProductImageClient(file, product.product_id, key === primaryImageKey)),
    );
    const failedNames = newImages.filter((_, index) => uploadResults[index].status === "rejected").map((item) => item.name);

    if (failedNames.length > 0) {
      errors.push(`다음 이미지를 업로드하지 못했습니다. 이미지 용량(최대 100KB)이나 파일 형식을 확인해주세요.\n${failedNames.join("\n")}`);
    }

    // 3. 등록된 이미지 중에서 대표를 바꿨거나 해제한 경우
    const primaryItem = images.find((item) => item.key === primaryImageKey);
    const primaryImageId = primaryItem?.imageId ?? null;

    if (!primaryItem?.file && primaryImageId !== existingPrimaryId) {
      try {
        await setPrimaryProductImageClient(product.product_id, primaryImageId);
      } catch {
        errors.push("대표 이미지를 바꾸지 못했습니다. 잠시 후 다시 시도해주세요.");
      }
    }

    return errors;
  };

  const handleSubmit = async () => {
    if (!productName.trim() || !brandId) return;
    // 구매 링크 형식이 잘못되면 저장하지 않음 (입력칸 아래 안내 표시 중)
    if (!isValidPurchaseUrl(purchaseUrl)) return;

    setLoading(true);
    try {
      await updateProductClient(product.product_id, {
        product_name: productName.trim(),
        fk_brand_id: Number(brandId),
        product_type: productType.trim(),
        description: description.trim(),
        hashtags: hashtags.trim(),
        purchase_url: toPurchaseUrlValue(purchaseUrl),
        // 출처는 비워 두면 null (출처 줄 미표시)
        source_text: sourceText.trim() || null,
      });

      // 스위치는 전부 지우고 다시 만들지 않고 바뀐 것만 반영 (재생 기록·찜 스위치 유지)
      await syncProductSwitchesClient(product.product_id, selectedSwitchIds);

      const imageErrors = await saveImages();

      if (imageErrors.length > 0) {
        setImageErrorMessage(`다른 수정 내용은 저장되었지만, 일부 이미지를 반영하지 못했습니다.\n\n${imageErrors.join("\n\n")}`);
        return;
      }

      router.push("/admin/products");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <FormWrap>
        <Section>
          <SectionTitle>상품 정보</SectionTitle>

          <FieldGrid>
            <FieldLabel htmlFor="product-code">상품코드</FieldLabel>
            <AdminInput id="product-code" value={product.product_id} slotProps={{ input: { readOnly: true } }} />

            <FieldLabel htmlFor="product-name">상품명</FieldLabel>
            <AdminInput
              id="product-name"
              placeholder="상품명을 입력해주세요"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
            />

            <FieldLabel htmlFor="product-brand">브랜드</FieldLabel>
            <SelectWrap>
              <OptionSelect
                InputComponent={AdminInput}
                id="product-brand"
                name="brand"
                value={String(brandId)}
                options={brands.map((brand) => ({ value: String(brand.brand_id), label: brand.brand_name }))}
                onChange={(value) => setBrandId(Number(value))}
                placeholder="브랜드 불러오기"
                allowEmpty={false}
              />
            </SelectWrap>

            <FieldLabel htmlFor="product-source">출처</FieldLabel>
            <AdminInput
              id="product-source"
              placeholder="예) YouTube 판교 뚜벅쵸 (없으면 비워두세요)"
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              helperText="사진·타건음을 외부에서 받은 경우 입력하면 메인·비교 화면에 '출처 | 입력한 내용'으로 표시됩니다"
            />

            <FieldLabel htmlFor="product-url">구매 링크</FieldLabel>
            <AdminInput
              id="product-url"
              placeholder="https://로 시작하는 공식몰 상품 주소"
              value={purchaseUrl}
              onChange={(e) => setPurchaseUrl(e.target.value)}
              error={!isValidPurchaseUrl(purchaseUrl)}
              helperText={isValidPurchaseUrl(purchaseUrl) ? undefined : "https://로 시작하는 주소를 입력해주세요"}
            />

            <FieldLabel as="span" id="product-switches">
              스위치
            </FieldLabel>
            <SwitchList role="group" aria-labelledby="product-switches">
              {switches.length === 0 && <EmptySwitch>등록된 스위치가 없습니다</EmptySwitch>}

              {switches.map((sw) => (
                <SwitchControl
                  key={sw.switch_id}
                  control={
                    <Checkbox
                      size="small"
                      checked={selectedSwitchIds.includes(sw.switch_id)}
                      onChange={() => handleSwitchToggle(sw.switch_id)}
                    />
                  }
                  label={`${sw.switch_name} (${sw.switch_type})`}
                />
              ))}
            </SwitchList>

            <FieldLabel htmlFor="product-type">상품 유형</FieldLabel>
            <AdminInput
              id="product-type"
              placeholder="상품 유형을 입력해주세요"
              value={productType}
              onChange={(e) => setProductType(e.target.value)}
            />

            <FieldLabel htmlFor="product-description">주요 특징</FieldLabel>
            <AdminTextarea
              id="product-description"
              placeholder="로우&하이 프로파일 교체, 텐키리스, ..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              slotProps={{ input: { inputComponent: "textarea" } }}
            />

            <FieldLabel htmlFor="product-hashtags">해시태그</FieldLabel>
            <AdminTextarea
              id="product-hashtags"
              placeholder="콤마(,)로 구분해주세요."
              value={hashtags}
              onChange={(e) => setHashtags(e.target.value)}
              slotProps={{ input: { inputComponent: "textarea" } }}
            />
          </FieldGrid>
        </Section>

        <Section>
          <SectionTitle>상품 이미지</SectionTitle>

          <ImageUpload
            items={images}
            onChange={setImages}
            primaryKey={primaryImageKey}
            onPrimaryChange={setPrimaryImageKey}
          />
        </Section>

        <StickyActions>
          <PlainButton onClick={() => router.push("/admin/products")}>취소</PlainButton>

          <PrimaryButton onClick={handleSubmit} disabled={loading}>
            {loading ? "수정 중..." : "수정 완료"}
          </PrimaryButton>
        </StickyActions>
      </FormWrap>

      <AlertDialog
        open={imageErrorMessage !== null}
        title="이미지 저장 실패"
        message={imageErrorMessage ?? ""}
        onClose={() => {
          setImageErrorMessage(null);
          router.push("/admin/products");
          router.refresh();
        }}
      />
    </>
  );
}

const SelectWrap = styled("div")({ maxWidth: "320px" });

const SwitchList = styled("div")({
  display: "flex",
  flexWrap: "wrap",
  gap: "0 24px",
});

const SwitchControl = styled(FormControlLabel)({
  minHeight: "48px",
  margin: 0,
  gap: "8px",

  "& .MuiCheckbox-root": { padding: 0 },
  "& .MuiFormControlLabel-label": {
    fontSize: "15px",
    letterSpacing: "-0.02em",
  },
});

const EmptySwitch = styled("p")(({ theme }) => ({
  margin: 0,
  padding: "13px 0",
  color: theme.palette.text.secondary,
  fontSize: "15px",
  lineHeight: 1.5,
}));
