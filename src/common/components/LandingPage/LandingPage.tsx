"use client";

import Link from "next/link";
import Image from "next/image";
import Button from "@mui/material/Button";
import HeroSlider, { type HeroImage } from "./HeroSlider";

// mui
import { styled } from "@mui/material/styles";

export interface LandingBrand {
  brand_id: number;
  brand_name: string;
  // 카드 사진 (없으면 옅은 회색 칸으로 자리만 채움)
  image_url: string | null;
  product_count: number;
}

interface Props {
  // 히어로 사진 (접속할 때마다 순서가 바뀜)
  heroImages: HeroImage[];
  // 브랜드 영역에 보여줄 브랜드 (등록 제품이 많은 순 최대 4개)
  brands: LandingBrand[];
}

const LandingPage = ({ heroImages, brands }: Props) => {
  return (
    <LandingWrap>
      {/* 히어로 */}
      <HeroSection>
        <HeroText>
          <HeroTitle>
            사기 전에,
            <br />
            먼저 들어보세요.
          </HeroTitle>
          <HeroDescription>
            스위치마다 다른 타건음을 직접 눌러 비교하고
            <br />
            내 손에 맞는 키보드를 찾아보세요.
          </HeroDescription>
          <StartButton
            component={Link}
            href="/MainPage"
            variant="contained"
            disableElevation
          >
            키보드 소리 들으러 가기
          </StartButton>
        </HeroText>

        <HeroMedia>
          <HeroSlider images={heroImages} />
        </HeroMedia>
      </HeroSection>

      {/* 브랜드 */}
      {brands.length > 0 && (
        <BrandSection aria-labelledby="brand-section-title">
          <BrandHeading>
            <BrandTitle id="brand-section-title">브랜드별로 들어보기</BrandTitle>
            <BrandDescription>브랜드를 고르면 그 브랜드 키보드만 모아서 보여드려요.</BrandDescription>
          </BrandHeading>

          <BrandGrid>
            {brands.map((brand) => (
              <li key={brand.brand_id}>
                {/* 해당 브랜드가 선택된 상태로 MainPage 열기 */}
                <BrandCard href={`/MainPage?brand=${brand.brand_id}`}>
                  {/* 장식용 사진이라 화면 낭독기에서는 읽지 않음 (카드 이름은 브랜드명) */}
                  <BrandImage aria-hidden="true">
                    {brand.image_url && (
                      <Image
                        src={brand.image_url}
                        alt=""
                        fill
                        sizes="(max-width: 679px) 90vw, (max-width: 979px) 45vw, 20vw"
                      />
                    )}
                  </BrandImage>
                  <BrandName className="brand-name">{brand.brand_name}</BrandName>
                  <BrandCount>등록 제품 {brand.product_count}개</BrandCount>
                </BrandCard>
              </li>
            ))}
          </BrandGrid>
        </BrandSection>
      )}
    </LandingWrap>
  );
};

export default LandingPage;

// 스타일드 컴포넌트
// 좌우 여백은 MainPage(MainLayout)·푸터와 같은 10% / 5%로 맞춰 왼쪽 시작점을 통일함
const LandingWrap = styled("main")(({ theme }) => ({
  width: "100%",
  background: theme.palette.background.default,
  wordBreak: "keep-all",
}));

// 히어로: 왼쪽 글, 오른쪽 사진을 반반으로 나누고 사진은 화면 오른쪽 끝까지 채움
const HeroSection = styled("section")(({ theme }) => ({
  width: "100%",
  minHeight: "560px",
  display: "grid",
  gridTemplateColumns: "50% 50%",
  background: theme.palette.background.subtle,

  [theme.breakpoints.down("md")]: {
    gridTemplateColumns: "minmax(0, 1fr)",
  },
}));

const HeroText = styled("div")(({ theme }) => ({
  minWidth: 0,
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  justifyContent: "center",
  // 왼쪽 20%는 이 칸(화면의 절반) 기준 → 화면 전체로는 10%라 본문 시작점과 같음
  padding: "64px 32px 64px 20%",
  boxSizing: "border-box",

  [theme.breakpoints.down("md")]: {
    padding: "48px 5%",
  },
}));

const HeroTitle = styled("h1")(({ theme }) => ({
  margin: 0,
  // 화면 폭에 맞춰 36~64px 사이에서 커짐
  fontSize: "clamp(36px, 3.9vw, 64px)",
  fontWeight: theme.typography.h1.fontWeight,
  letterSpacing: theme.typography.h1.letterSpacing,
  lineHeight: 1.2,
  color: theme.palette.primary.main,
}));

const HeroDescription = styled("p")(({ theme }) => ({
  margin: "24px 0 0",
  fontSize: "20px",
  lineHeight: 1.6,
  color: theme.palette.text.primary,
}));

const StartButton = styled(Button)(({ theme }) => ({
  marginTop: "40px",
  height: "56px",
  padding: "0 32px",
  fontSize: "18px",
  letterSpacing: "-0.02em",

  // 키보드로 이동했을 때 포커스 위치가 잘 보이도록 테두리 표시
  "&.Mui-focusVisible": {
    outline: `3px solid ${theme.palette.primary.main}`,
    outlineOffset: "2px",
  },

  [theme.breakpoints.down("sm")]: {
    width: "100%",
  },
})) as typeof Button;

const HeroMedia = styled("div")(() => ({
  position: "relative",
  minWidth: 0,
  minHeight: "320px",
}));

// 브랜드
const BrandSection = styled("section")(({ theme }) => ({
  width: "100%",
  padding: "88px 10% 104px",
  boxSizing: "border-box",
  background: theme.palette.background.default,

  [theme.breakpoints.down("md")]: {
    padding: "88px 5% 104px",
  },
}));

const BrandHeading = styled("div")(() => ({
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  marginBottom: "40px",
}));

const BrandTitle = styled("h2")(({ theme }) => ({
  margin: 0,
  fontSize: "36px",
  fontWeight: theme.typography.h2.fontWeight,
  letterSpacing: theme.typography.h2.letterSpacing,
  lineHeight: 1.25,
  color: theme.palette.primary.main,
}));

const BrandDescription = styled("p")(({ theme }) => ({
  margin: 0,
  fontSize: "18px",
  lineHeight: 1.6,
  color: theme.palette.text.primary,
}));

const BrandGrid = styled("ul")(({ theme }) => ({
  margin: 0,
  padding: 0,
  listStyle: "none",
  display: "grid",
  gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
  gap: "40px 32px",

  [theme.breakpoints.down("md")]: {
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  },

  [theme.breakpoints.down("sm")]: {
    gridTemplateColumns: "minmax(0, 1fr)",
  },
}));

const BrandCard = styled(Link)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  textDecoration: "none",
  color: theme.palette.text.primary,

  "&:hover .brand-name": {
    color: theme.palette.primary.main,
    textDecoration: "underline",
    textUnderlineOffset: "5px",
  },
}));

const BrandImage = styled("span")(({ theme }) => ({
  position: "relative",
  display: "block",
  width: "100%",
  aspectRatio: "4 / 3",
  borderRadius: "12px",
  overflow: "hidden",
  background: theme.palette.background.subtle,

  "& img": {
    objectFit: "cover",
    objectPosition: "60% 60%",
  },
}));

const BrandName = styled("span")(() => ({
  marginTop: "18px",
  fontSize: "22px",
  fontWeight: 700,
  // 굵기는 그대로 두고 기울기만 추가
  fontStyle: "italic",
  lineHeight: 1.3,
  overflowWrap: "anywhere",
}));

const BrandCount = styled("span")(({ theme }) => ({
  marginTop: "4px",
  fontSize: "15px",
  lineHeight: 1.5,
  color: theme.palette.text.secondary,
}));
