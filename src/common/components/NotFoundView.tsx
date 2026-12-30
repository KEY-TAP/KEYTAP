// 없는 주소로 들어왔을 때 보여주는 화면
"use client";

import Link from "next/link";

// mui
import { styled } from "@mui/material/styles";
import Button from "@mui/material/Button";

// 404 숫자를 키캡 모양으로 그림 (가운데 0만 포인트 색)
const PLATE_COLOR = "#3A3432";
const KEYCAPS = [
  { label: "4", face: "#F6F2EF", side: "#CFC7C2" },
  { label: "0", face: "#EFA190", side: "#C97A69" },
  { label: "4", face: "#F6F2EF", side: "#CFC7C2" },
];

export default function NotFoundView() {
  return (
    <Main>
      <Plate role="img" aria-label="404">
        {KEYCAPS.map((keycap, index) => (
          <Keycap key={index} style={{ background: keycap.side }}>
            <KeycapFace style={{ background: keycap.face }}>{keycap.label}</KeycapFace>
          </Keycap>
        ))}
      </Plate>

      <Title>찾는 페이지가 없어요.</Title>
      <Description>주소가 바뀌었거나 삭제된 페이지예요.</Description>

      <HomeButton component={Link} href="/MainPage" variant="contained" disableElevation>
        메인으로 가기
      </HomeButton>
    </Main>
  );
}

const Main = styled("main")(({ theme }) => ({
  minHeight: "560px",
  padding: "clamp(40px, 5vw, 72px) 10% 96px",
  boxSizing: "border-box",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",

  [theme.breakpoints.down("md")]: {
    padding: "clamp(40px, 5vw, 72px) 5% 96px",
  },
}));

const Plate = styled("div")(() => ({
  maxWidth: "100%",
  padding: "10px",
  borderRadius: "20px",
  background: PLATE_COLOR,
  display: "flex",
  gap: "6px",
}));

const Keycap = styled("span")(() => ({
  position: "relative",
  width: "104px",
  aspectRatio: "1 / 1",
  borderRadius: "14px",
}));

const KeycapFace = styled("span")(() => ({
  position: "absolute",
  inset: "4px 9px 18px",
  borderRadius: "10px",
  display: "grid",
  placeItems: "center",
  color: "#26211F",
  fontSize: "38px",
  fontWeight: 700,
}));

const Title = styled("h1")(({ theme }) => ({
  margin: "36px 0 0",
  fontSize: "28px",
  fontWeight: 700,
  lineHeight: 1.4,
  color: theme.palette.primary.main,
}));

const Description = styled("p")(({ theme }) => ({
  margin: "8px 0 0",
  fontSize: "17px",
  lineHeight: 1.6,
  color: theme.palette.text.secondary,
}));

const HomeButton = styled(Button)(() => ({
  marginTop: "28px",
  height: "52px",
  padding: "0 24px",
  fontSize: "16px",
  letterSpacing: "normal",
})) as typeof Button;
