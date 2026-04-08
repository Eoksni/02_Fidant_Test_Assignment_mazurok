import { useStats } from "@/pages-lib/usage/stats";
import { parseInt } from "@/shared/utils";
import { type ReactNode, useState } from "react";
import ErrorMsg from "../ErrorMsg";
import DailyStatsChart from "./dailyStatsChart";

function MetricCard({
  label,
  value,
  sub,
  icon,
  iconClass,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: ReactNode;
  iconClass: string;
}) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">
          {label}
        </span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconClass}`}>
          {icon}
        </div>
      </div>
      <div>
        <div className="text-2xl font-bold text-white">{value}</div>
        {sub && <div className="text-slate-500 text-xs mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}

export default function UsageStats() {
  const [daysInput, setDaysInput] = useState<string>("");
  const { data, error, isLoading } = useStats({
    days: parseInt(daysInput) ?? undefined,
  });

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Usage Overview</h1>
          <p className="text-slate-500 text-sm mt-1">
            Monitor your API usage across time
          </p>
        </div>
        <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5">
          <label
            htmlFor="days-input"
            className="text-slate-400 text-sm font-medium whitespace-nowrap"
          >
            Period (days)
          </label>
          <input
            id="days-input"
            type="number"
            value={daysInput}
            onChange={(e) => setDaysInput(e.target.value)}
            min={1}
            max={90}
            step={1}
            placeholder="7"
            className="w-20 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-white text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Error */}
      {Boolean(error) && <ErrorMsg error={error} />}

      {data && (
        <>
          {/* Metric cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              label="Total committed"
              value={data.summary.total_committed.toLocaleString()}
              iconClass="bg-indigo-950 text-indigo-400"
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              }
            />
            <MetricCard
              label="Daily average"
              value={data.summary.avg_daily.toFixed(2)}
              iconClass="bg-blue-950 text-blue-400"
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              }
            />
            <MetricCard
              label="Peak day"
              value={data.summary.peak_day.count.toLocaleString()}
              sub={data.summary.peak_day.date}
              iconClass="bg-amber-950 text-amber-400"
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              }
            />
            <MetricCard
              label="Current streak"
              value={`${data.summary.current_streak} days`}
              iconClass="bg-emerald-950 text-emerald-400"
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                </svg>
              }
            />
          </div>

          {/* Chart */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <DailyStatsChart
              average={data.summary.avg_daily}
              period={data.period}
              dataset={data.days}
              peakDay={data.summary.peak_day}
            />
          </div>
        </>
      )}
    </div>
  );
}
