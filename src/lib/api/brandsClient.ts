import { supabase } from "@/lib/supabaseClient";

//브랜드 등록
export async function createBrandClient(brandName: string) {
  const { data, error } = await supabase.from("brands").insert({ brand_name: brandName }).select().single();

  if (error) throw new Error(error.message);
  return data;
}

// 브랜드 삭제
export async function deleteBrandClient(brandId: number) {
  const { error } = await supabase.from("brands").delete().eq("brand_id", brandId);

  if (error) throw new Error(error.message);
}

// 브랜드 수정
export async function updateBrandClient(brandId: number, brandName: string) {
  // 권한 규칙(RLS)에 막히면 에러 없이 0건 수정으로 끝나므로, 수정된 행을 받아서 확인
  const { data, error } = await supabase.from("brands").update({ brand_name: brandName }).eq("brand_id", brandId).select("brand_id");

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("수정된 브랜드가 없습니다.");
}
