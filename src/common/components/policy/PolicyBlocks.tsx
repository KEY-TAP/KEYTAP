// 처리방침·이용약관·동의 본문 블록(문단, 번호 목록, 점 목록, 표) 렌더링
// variant: page = 처리방침·약관 페이지, dialog = 가입·동의 화면 '보기' 팝업 (글자 조금 작게)
"use client";

import { styled, type Theme } from "@mui/material/styles";
import type { PolicyBlock } from "@/constants/policies";

type Variant = "page" | "dialog";

type PolicyBlocksProps = {
  blocks: PolicyBlock[];
  variant?: Variant;
};

export default function PolicyBlocks({ blocks, variant = "page" }: PolicyBlocksProps) {
  return (
    <>
      {blocks.map((block, index) => {
        switch (block.type) {
          case "paragraph":
            return (
              <Paragraph key={index} variant={variant}>
                {block.text}
              </Paragraph>
            );
          case "orderedList":
            return (
              <OrderedList key={index} variant={variant}>
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </OrderedList>
            );
          case "bulletList":
            return (
              <BulletList key={index} variant={variant}>
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </BulletList>
            );
          case "table":
            return (
              // 표가 화면보다 넓으면 옆으로 밀어서 보기
              <TableScroll key={index}>
                <Table variant={variant}>
                  <thead>
                    <tr>
                      {block.headers.map((header) => (
                        <th key={header} scope="col">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </TableScroll>
            );
          default:
            return null;
        }
      })}
    </>
  );
}

const shouldForwardProp = (prop: PropertyKey) => prop !== "variant";

// 본문 글자색: 페이지는 기존 회색, 팝업은 흰 배경에 진한 글자로 깔끔하게
const textColor = (theme: Theme, variant: Variant) =>
  variant === "page" ? theme.palette.grey[700] : theme.palette.grey[800];

const Paragraph = styled("p", { shouldForwardProp })<{ variant: Variant }>(({ theme, variant }) => ({
  margin: "0 0 12px",
  fontSize: variant === "page" ? "15px" : "14px",
  lineHeight: 1.7,
  color: textColor(theme, variant),

  [theme.breakpoints.down("sm")]: {
    fontSize: "13px",
  },
}));

const listItemBase = (variant: Variant) => ({
  position: "relative" as const,
  paddingLeft: "22px",
  marginBottom: "6px",
  fontSize: variant === "page" ? "15px" : "14px",
  lineHeight: 1.7,
});

const OrderedList = styled("ol", { shouldForwardProp })<{ variant: Variant }>(({ theme, variant }) => ({
  margin: "0 0 12px",
  counterReset: "policy-item",

  "& li": {
    ...listItemBase(variant),
    counterIncrement: "policy-item",
    color: textColor(theme, variant),

    "&::before": {
      content: 'counter(policy-item) "."',
      position: "absolute",
      left: 0,
      color: theme.palette.grey[600],
    },
  },

  [theme.breakpoints.down("sm")]: {
    "& li": { fontSize: "13px" },
  },
}));

const BulletList = styled("ul", { shouldForwardProp })<{ variant: Variant }>(({ theme, variant }) => ({
  margin: "0 0 12px",

  "& li": {
    ...listItemBase(variant),
    paddingLeft: "14px",
    color: textColor(theme, variant),

    "&::before": {
      content: '""',
      position: "absolute",
      left: "2px",
      top: "0.8em",
      width: "4px",
      height: "4px",
      borderRadius: "50%",
      backgroundColor: theme.palette.grey[500],
    },
  },

  [theme.breakpoints.down("sm")]: {
    "& li": { fontSize: "13px" },
  },
}));

const TableScroll = styled("div")(() => ({
  overflowX: "auto",
  margin: "4px 0 12px",
}));

const Table = styled("table", { shouldForwardProp })<{ variant: Variant }>(({ theme, variant }) => ({
  width: "100%",
  minWidth: variant === "page" ? "520px" : "480px",
  borderCollapse: "collapse",
  borderTop: `2px solid ${theme.palette.grey[800]}`,
  fontSize: variant === "page" ? "14px" : "13px",

  "& th": {
    padding: variant === "page" ? "12px 14px" : "10px 12px",
    backgroundColor: variant === "page" ? theme.palette.background.subtle : theme.palette.background.default,
    borderBottom: `1px solid ${theme.palette.grey[200]}`,
    fontWeight: 600,
    color: variant === "page" ? theme.palette.grey[800] : theme.palette.grey[900],
    textAlign: "left",
    whiteSpace: "nowrap",
  },

  "& td": {
    padding: variant === "page" ? "12px 14px" : "10px 12px",
    borderBottom: `1px solid ${theme.palette.grey[200]}`,
    color: textColor(theme, variant),
    verticalAlign: "top",
    lineHeight: 1.6,
  },

  [theme.breakpoints.down("sm")]: {
    fontSize: "12px",
  },
}));
