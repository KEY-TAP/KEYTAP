// 처리방침·이용약관·동의 본문 블록(문단, 번호 목록, 점 목록, 표) 렌더링
// variant: page = 처리방침·약관 페이지, dialog = 가입·동의 화면 '보기' 팝업 (글자 조금 작게, 표는 상자로)
"use client";

import { styled } from "@mui/material/styles";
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
            // 팝업은 폭이 좁아 표 대신 "항목 이름 → 내용"으로 쌓아서 보여줌
            if (variant === "dialog") {
              return (
                <DefinitionBox key={index}>
                  {block.rows.flatMap((row, rowIndex) =>
                    row.map((cell, cellIndex) => (
                      <div key={`${rowIndex}-${cellIndex}`}>
                        <dt>{block.headers[cellIndex]}</dt>
                        <dd>{cell}</dd>
                      </div>
                    )),
                  )}
                </DefinitionBox>
              );
            }

            return (
              // 표가 화면보다 넓으면 옆으로 밀어서 보기
              <TableScroll key={index}>
                <Table>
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

const Paragraph = styled("p", { shouldForwardProp })<{ variant: Variant }>(({ theme, variant }) => ({
  margin: "0 0 12px",
  fontSize: variant === "page" ? "16px" : "15px",
  lineHeight: variant === "page" ? 1.75 : 1.7,
  color: theme.palette.text.secondary,
}));

const listItemBase = (variant: Variant) => ({
  position: "relative" as const,
  paddingLeft: "22px",
  fontSize: variant === "page" ? "16px" : "15px",
  lineHeight: variant === "page" ? 1.85 : 1.7,
});

const OrderedList = styled("ol", { shouldForwardProp })<{ variant: Variant }>(({ theme, variant }) => ({
  margin: "0 0 12px",
  counterReset: "policy-item",

  "& li": {
    ...listItemBase(variant),
    counterIncrement: "policy-item",
    color: theme.palette.text.secondary,

    "&::before": {
      content: 'counter(policy-item) "."',
      position: "absolute",
      left: 0,
    },
  },
}));

const BulletList = styled("ul", { shouldForwardProp })<{ variant: Variant }>(({ theme, variant }) => ({
  margin: "0 0 12px",

  "& li": {
    ...listItemBase(variant),
    paddingLeft: "14px",
    color: theme.palette.text.secondary,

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
}));

const DefinitionBox = styled("dl")(({ theme }) => ({
  margin: "0 0 14px",
  padding: "16px 18px",
  borderRadius: "12px",
  background: theme.palette.background.subtle,
  display: "flex",
  flexDirection: "column",
  gap: "12px",

  "& dt": {
    fontSize: "14px",
    fontWeight: 600,
    color: theme.palette.text.primary,
  },
  "& dd": {
    margin: "2px 0 0",
    fontSize: "15px",
    lineHeight: 1.7,
    color: theme.palette.text.secondary,
  },
}));

const TableScroll = styled("div")(() => ({
  overflowX: "auto",
  margin: "16px 0 12px",
}));

const Table = styled("table")(({ theme }) => ({
  width: "100%",
  minWidth: "600px",
  borderCollapse: "collapse",
  fontSize: "15px",

  "& th": {
    padding: "12px 16px",
    background: theme.palette.background.subtle,
    fontWeight: 600,
    color: theme.palette.text.primary,
    textAlign: "left",
    whiteSpace: "nowrap",
  },

  "& td": {
    padding: "14px 16px",
    borderBottom: `1px solid ${theme.palette.grey[100]}`,
    color: theme.palette.text.secondary,
    verticalAlign: "top",
    lineHeight: 1.6,
  },
}));
