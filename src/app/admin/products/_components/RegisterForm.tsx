"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// mui
import { styled } from "@mui/material/styles";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import {
  createProductClient,
  uploadProductImageClient,
  linkSwitchToProductClient,
} from "@/lib/api/productsClients";
import ImageUpload, { type ImageItem } from "@/app/admin/products/_components/ImageUpload";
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

interface Props {
  brands: Brand[];
  switches: Switch[];
}

export default function RegisterForm({ brands, switches }: Props) {
  const router = useRouter();

  const [productName, setProductName] = useState("");
  const [brandId, setBrandId] = useState<number | "">("");
  const [purchaseUrl, setPurchaseUrl] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [description, setDescription] = useState("");
  const [selectedSwitchIds, setSelectedSwitchIds] = useState<number[]>([]);
  const [hashTags, setHashTags] = useState("");
  const [images, setImages] = useState<ImageItem[]>([]);
  const [primaryImageKey, setPrimaryImageKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadErrorMessage, setUploadErrorMessage] = useState<string | null>(
    null,
  );

  const handleSwitchToggle = (switchId: number) => {
    setSelectedSwitchIds((prev) =>
      prev.includes(switchId)
        ? prev.filter((id) => id !== switchId)
        : [...prev, switchId],
    );
  };

  const handleSubmit = async () => {
    if (!productName || !brandId) return;
    // 구매 링크 형식이 잘못되면 저장하지 않음 (입력칸 아래 안내 표시 중)
    if (!isValidPurchaseUrl(purchaseUrl)) return;

    setLoading(true);

    try {
      const product = await createProductClient({
        product_name: productName.trim(),
        fk_brand_id: Number(brandId),
        // 등록 화면에는 상품 유형 입력칸이 없어 빈 값으로 저장 (수정 화면에서 입력 가능)
        product_type: "",
        description: description.trim(),
        hashtags: hashTags.trim(),
        purchase_url: toPurchaseUrlValue(purchaseUrl),
        // 출처는 비워 두면 null (출처 줄 미표시)
        source_text: sourceText.trim() || null,
      });

      if (selectedSwitchIds.length > 0) {
        await Promise.allSettled(
          selectedSwitchIds.map((switchId, index) =>
            linkSwitchToProductClient(
              product.product_id,
              switchId,
              undefined,
              index === 0,
            ),
          ),
        );
      }

      const newImages = images.filter((image): image is ImageItem & { file: File } => image.file !== undefined);

      if (newImages.length > 0) {
        const results = await Promise.allSettled(
          newImages.map(({ key, file }) =>
            uploadProductImageClient(file, product.product_id, key === primaryImageKey),
          ),
        );

        const failedFiles = newImages
          .filter((_, index) => results[index].status === "rejected")
          .map((image) => image.name);

        if (failedFiles.length > 0) {
          setUploadErrorMessage(
            `상품은 등록되었지만, 다음 이미지 업로드에 실패했습니다.\n\n${failedFiles.join("\n")}\n\n이미지 용량(최대 100KB)이나 파일 형식을 확인 후 상품 수정 화면에서 다시 시도해주세요.`,
          );
          return;
        }
      }

      router.push("/admin/products");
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
            <AdminInput
              id="product-code"
              placeholder="상품 등록 후 자동 생성됩니다"
              slotProps={{ input: { readOnly: true } }}
            />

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
              value={hashTags}
              onChange={(e) => setHashTags(e.target.value)}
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
            {loading ? "등록 중..." : "상품 등록"}
          </PrimaryButton>
        </StickyActions>
      </FormWrap>

      <AlertDialog
        open={uploadErrorMessage !== null}
        title="이미지 업로드 실패"
        message={uploadErrorMessage ?? ""}
        onClose={() => {
          setUploadErrorMessage(null);
          router.push("/admin/products");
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
