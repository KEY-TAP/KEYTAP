"use client";

import { styled } from "@mui/material/styles";

interface Product {
  name: string;
  brand: string;
  count: number;
}

interface Props {
  products: Product[];
}

export default function PopularProducts({ products }: Props) {
  return (
    <List>
      {products.map((p, i) => (
        <ListItem key={i}>
          <Rank>{i + 1}</Rank>
          <span>
            <Name>{p.name}</Name>
            <Detail>
              {p.brand}, 좋아요 {p.count}개
            </Detail>
          </span>
        </ListItem>
      ))}
    </List>
  );
}

const List = styled("ol")({ marginTop: "12px" });

const ListItem = styled("li")({
  display: "flex",
  alignItems: "center",
  gap: "16px",
  padding: "10px 0",
});

const Rank = styled("span")(({ theme }) => ({
  width: "20px",
  color: theme.palette.primary.main,
  fontSize: "16px",
  fontWeight: 700,
  textAlign: "center",
}));

const Name = styled("strong")(({ theme }) => ({
  display: "block",
  color: theme.palette.text.primary,
  fontSize: "15px",
  fontWeight: 600,
  lineHeight: 1.5,
}));

const Detail = styled("span")(({ theme }) => ({
  color: theme.palette.text.secondary,
  fontSize: "14px",
  lineHeight: 1.5,
}));
