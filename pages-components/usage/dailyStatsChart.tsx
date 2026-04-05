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

export const options = {
  responsive: true,
  plugins: {
    legend: {
      position: "top" as const,
    },
  },
};

function formatPeriod(period: Period): string {
  return `From ${period.from} to ${period.to}`;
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
    borderColor: "black",
    borderDash: [6, 6],
    borderDashOffset: 0,
    borderWidth: 3,
    label: {
      display: true,
      content: () => "Average: " + average.toFixed(2),
      position: "end" as const,
    },
    scaleID: "y",
    value: average,
  };

  const peakDayAnnotation = {
    type: "label" as const,
    xValue: peakDay.date,
    yValue: peakDay.count,
    position: "start" as const,
    backgroundColor: "rgba(245,245,245)",
    content: [`Peak day!`, `${peakDay.count} events committed`],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top" as const,
      },
      annotation: {
        annotations: {
          averageAnnotation,
          peakDayAnnotation,
        },
      },
    },
  };

  const data = {
    labels,
    datasets: [
      {
        label: formatPeriod(period),
        data: values,
      },
    ],
  };

  return <Chart type="bar" options={options} data={data} />;
}
