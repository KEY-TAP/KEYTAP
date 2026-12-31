"use client";

import { useTheme } from "@mui/material/styles";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";

interface Props {
  data: { date: string; count: number }[];
}

export default function PlayChart({ data }: Props) {
  // theme 값을 런타임에 가져옴
  const theme = useTheme();

  const tick = { fontSize: 13, fill: theme.palette.text.secondary };

  return (
    <ResponsiveContainer width="100%" height={222} style={{ marginTop: "24px" }}>
      <BarChart data={data} barCategoryGap={7} margin={{ top: 6, right: 0, bottom: 0, left: 0 }}>
        <XAxis dataKey="date" tick={tick} tickLine={false} axisLine={{ stroke: theme.palette.grey[300] }} />
        <YAxis tick={tick} tickLine={false} axisLine={false} width={40} allowDecimals={false} />
        <Tooltip />
        <Bar
          dataKey="count"
          name="재생 수"
          fill={theme.palette.primary.main}
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
