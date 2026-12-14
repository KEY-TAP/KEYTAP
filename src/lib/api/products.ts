import { createClient } from "@/lib/supabaseServer";
import { Brand, EditableProduct, ProductPayload } from "@/types/product";
import { STORAGE_CACHE_CONTROL, createStorageFileName } from "@/lib/api/storageUpload";
import { fetchExcludeAdminCondition } from "@/lib/api/adminRecordFilter";

// 상품 목록 조회 (브랜드명 포함)
// 스위치별 재생 수(user_plays count)는 대시보드와 같은 기준으로 관리자 계정 재생을 빼고 셈
export async function getProducts() {
  const supabase = await createClient();
  const excludeAdmin = await fetchExcludeAdminCondition(supabase);

  const query = supabase
    .from("products")
    .select(
      `
      product_id,
      product_name,
      product_type,
      description,
      hashtags,
      created_at,
      brands (
        brand_name
      ),
      product_images (
        image_url,
        is_primary
      ),
      product_switches (
        id,
        switches (
          switch_name
        ),
        user_plays (
          count
        )
      )
    `,
    )
    .order("created_at", { ascending: false });

  const { data, error } = excludeAdmin ? await query.or(excludeAdmin, { referencedTable: "product_switches.user_plays" }) : await query;

  if (error) throw new Error(error.message);
  return data ?? [];
}

// 상품 등록
export async function createProduct(payload: ProductPayload) {
  const supabase = await createClient();

  const { data, error } = await supabase.from("products").insert(payload).select().single();

  if (error) throw new Error(error.message);
  return data;
}

// 상품 삭제
export async function deleteProduct(productId: number) {
  const supabase = await createClient();

  const { error } = await supabase.from("products").delete().eq("product_id", productId);

  if (error) throw new Error(error.message);
}

// 이미지 Storage 업로드 후 DB에 URL 저장
export async function uploadProductImage(file: File, productId: number) {
  const supabase = await createClient();

  const fileExt = file.name.split(".").pop();
  const filePath = `${productId}/${createStorageFileName(fileExt ?? "jpg")}`;

  const { error: uploadError } = await supabase.storage.from("product-images").upload(filePath, file, {
    cacheControl: STORAGE_CACHE_CONTROL,
  });

  if (uploadError) throw new Error(uploadError.message);

  const {
    data: { publicUrl },
  } = supabase.storage.from("product-images").getPublicUrl(filePath);

  const { error: dbError } = await supabase.from("product_images").insert({
    fk_product_id: productId,
    image_url: publicUrl,
    is_primary: false,
  });

  if (dbError) throw new Error(dbError.message);
  return publicUrl;
}

// Storage 파일 + DB 이미지 레코드 삭제
export async function deleteProductImage(imageId: number, imageUrl: string) {
  const supabase = await createClient();

  const filePath = imageUrl.split("/product-images/")[1];

  if (!filePath) throw new Error("상품 이미지의 Storage 경로를 찾을 수 없습니다.");

  const { error: storageError } = await supabase.storage.from("product-images").remove([filePath]);

  if (storageError) throw new Error(storageError.message);

  const { error: dbError } = await supabase.from("product_images").delete().eq("image_id", imageId);

  if (dbError) throw new Error(dbError.message);
}

// 브랜드 목록 조회
export async function getBrands(): Promise<Brand[]> {
  const supabase = await createClient();

  const { data, error } = await supabase.from("brands").select("brand_id, brand_name").order("brand_name", { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}

// 특정 상품 1개 조회 (수정 페이지용)
export async function getProductById(productId: number): Promise<EditableProduct> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      product_id,
      product_name,
      product_type,
      description,
      hashtags,
      purchase_url,
      source_text,
      fk_brand_id,
      brands (
        brand_name
      ),
      product_images (
        image_id,
        image_url,
        is_primary
      ),
      product_switches (
        fk_switch_id
      )
    `,
    )
    .eq("product_id", productId)
    .single();

  if (error) throw new Error(error.message);

  return {
    ...data,
    switch_ids: (data.product_switches ?? []).map((ps) => ps.fk_switch_id),
  } as EditableProduct;
}

// 스위치 목록 조회 (상품 등록/수정 폼 셀렉트박스용)
export async function getSwitchesForProduct() {
  const supabase = await createClient();

  const { data, error } = await supabase.from("switches").select("switch_id, switch_name, switch_type").order("switch_name");

  if (error) throw new Error(error.message);
  return data;
}
