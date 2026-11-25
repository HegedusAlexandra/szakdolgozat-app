"use client";

import {
  ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend,
  LinearScale, LineElement, PointElement, Tooltip,
} from "chart.js";
import { Bar, Line, Pie } from "react-chartjs-2";
import type { ChartType, ResultTable } from "@/lib/types";

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Tooltip, Legend);

const COLORS = ["#2563eb", "#16a34a", "#f59e0b"];
const MAX_POINTS = 24;
const PIE_COLORS = [
  "#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed",
  "#0891b2", "#db2777", "#65a30d", "#ea580c", "#475569",
];

export default function ResultChart({ table, type }: { table: ResultTable; type: ChartType }) {
  // az első oszlop a felirat; a tisztán számokat tartalmazó oszlopokból legfeljebb 3-at rajzolunk
  const numericIdx = table.columns
    .map((_, i) => i)
    .slice(1)
    .filter((i) => table.rows.every((r) => r[i] === null || typeof r[i] === "number"))
    .slice(0, 3);

  if (table.rows.length < 2 || !numericIdx.length) return null;

  const rows = table.rows.slice(0, MAX_POINTS);

  if (type === "pie") {
    const i = numericIdx[0];
    const values = rows.map((r) => (r[i] as number | null) ?? 0);
    const sum = values.reduce((a, b) => a + b, 0) || 1;
    const pieData = {
      labels: rows.map((r) => String(r[0] ?? "")),
      datasets: [
        {
          label: table.columns[i].replaceAll("_", " "),
          data: values,
          backgroundColor: rows.map((_, k) => PIE_COLORS[k % PIE_COLORS.length]),
          borderColor: "#fff",
          borderWidth: 2,
        },
      ],
    };
    const pieOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "right" as const },
        tooltip: {
          callbacks: {
            label: (ctx: { label: string; parsed: number }) =>
              `${ctx.label}: ${ctx.parsed.toLocaleString("hu-HU")} (${((ctx.parsed / sum) * 100).toFixed(1)}%)`,
          },
        },
      },
    };
    return (
      <div className="mt-4 h-72 w-full">
        <Pie data={pieData} options={pieOptions} />
      </div>
    );
  }
  const data = {
    labels: rows.map((r) => String(r[0] ?? "")),
    datasets: numericIdx.map((i, k) => ({
      label: table.columns[i].replaceAll("_", " "),
      data: rows.map((r) => r[i] as number | null),
      backgroundColor: COLORS[k],
      borderColor: COLORS[k],
      borderWidth: type === "line" ? 2 : 0,
      pointRadius: 0,
      tension: 0.25,
      borderRadius: type === "bar" ? 4 : 0,
    })),
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: numericIdx.length > 1 } },
    scales: {
      y: {
        ticks: { callback: (v: string | number) => Number(v).toLocaleString("hu-HU") },
      },
    },
  };

  return (
    <div className="mt-4 h-72 w-full">
      {type === "line" ? <Line data={data} options={options} /> : <Bar data={data} options={options} />}
    </div>
  );
}