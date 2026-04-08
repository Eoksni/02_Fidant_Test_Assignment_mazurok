import type { Period, UsageStatsDayData } from "@/pages/api/usage/stats";
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import annotationPlugin from "chartjs-plugin-annotation";
import { useMemo } from "react";
import { Chart } from "react-chartjs-2";

ChartJS.register(
  LinearScale,
  CategoryScale,
  BarElement,
  PointElement,
  LineElement,
  Legend,
  Tooltip,
  LineController,
  BarController,
  annotationPlugin,
);

function formatPeriod(period: Period): string {
  return `${period.from} – ${period.to}`;
}

export default function DailyStatsChart({
  dataset,
  average,
  period,
  peakDay,
}: {
  dataset: UsageStatsDayData[];
  average: number;
  period: Period;
  peakDay: {
    date: string;
    count: number;
  };
}) {
  const labels = useMemo(() => dataset.map((e) => e.date), [dataset]);
  const values = useMemo(() => dataset.map((e) => e.committed), [dataset]);

  const averageAnnotation = {
    type: "line" as const,
    borderColor: "rgba(148, 163, 184, 0.6)",
    borderDash: [6, 6],
    borderWidth: 2,
    label: {
      display: true,
      content: () => "Avg: " + average.toFixed(2),
      position: "end" as const,
      backgroundColor: "rgba(15, 23, 42, 0.9)",
      color: "#94a3b8",
      font: { size: 11 },
      padding: 4,
    },
    scaleID: "y",
    value: average,
  };

  const peakDayAnnotation = {
    type: "label" as const,
    xValue: peakDay.date,
    yValue: peakDay.count,
    position: "start" as const,
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    color: "#f59e0b",
    content: ["Peak!", `${peakDay.count}`],
    font: { size: 11 },
    padding: 4,
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top" as const,
        labels: {
          color: "#94a3b8",
          font: { size: 12 },
          boxWidth: 12,
          boxHeight: 12,
        },
      },
      tooltip: {
        backgroundColor: "#1e293b",
        titleColor: "#e2e8f0",
        bodyColor: "#94a3b8",
        borderColor: "#334155",
        borderWidth: 1,
        padding: 10,
      },
      annotation: {
        annotations: {
          averageAnnotation,
          peakDayAnnotation,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: "#64748b", font: { size: 11 } },
        grid: { color: "rgba(51, 65, 85, 0.4)" },
        border: { color: "rgba(51, 65, 85, 0.4)" },
      },
      y: {
        ticks: { color: "#64748b", font: { size: 11 } },
        grid: { color: "rgba(51, 65, 85, 0.4)" },
        border: { color: "rgba(51, 65, 85, 0.4)" },
      },
    },
  };

  const data = {
    labels,
    datasets: [
      {
        type: "bar" as const,
        label: formatPeriod(period),
        data: values,
        backgroundColor: "rgba(99, 102, 241, 0.7)",
        hoverBackgroundColor: "rgba(129, 140, 248, 0.9)",
        borderColor: "rgba(99, 102, 241, 0)",
        borderRadius: 4,
      },
    ],
  };

  return <Chart type="bar" options={options} data={data} />;
}
