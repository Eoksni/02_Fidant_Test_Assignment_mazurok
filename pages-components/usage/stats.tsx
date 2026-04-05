import { useStats } from "@/pages-lib/usage/stats";
import { parseInt } from "@/shared/utils";
import { useState } from "react";
import ErrorMsg from "../ErrorMsg";
import DailyStatsChart from "./dailyStatsChart";

export default function UsageStats() {
  // We are not using defaultDays as default value because we need to distinguish between
  // when days are specified and not for preload to work correctly.
  const [daysInput, setDaysInput] = useState<string>("");
  const { data, error, isLoading } = useStats({
    days: parseInt(daysInput) ?? undefined,
  });

  return (
    <div>
      <div>Days:</div>
      <input
        type="number"
        value={daysInput}
        onChange={(e) => setDaysInput(e.target.value)}
        min={1}
        max={90}
        step={1}
        className="border"
      />
      {isLoading && <div>Loading...</div>}
      {Boolean(error) && <ErrorMsg error={error} />}
      {data && (
        <div>
          <div>
            <div className="font-bold">Summary:</div>
            <div>
              <div>
                Total committed:{" "}
                <span className="font-bold">
                  {data.summary.total_committed}
                </span>
              </div>
              <div>
                Average committed per day:{" "}
                <span className="font-bold">{data.summary.avg_daily.toFixed(2)}</span>
              </div>
              <div>
                Peak day:{" "}
                <span className="font-bold">
                  {data.summary.peak_day.date}, {data.summary.peak_day.count}{" "}
                  committed
                </span>
              </div>
              <div>
                Streak:{" "}
                <span className="font-bold">{data.summary.current_streak}</span>
              </div>
            </div>
          </div>
          <div className="max-w-7xl m-5">
            <DailyStatsChart
              average={data.summary.avg_daily}
              period={data.period}
              dataset={data.days}
              peakDay={data.summary.peak_day}
            />
          </div>
        </div>
      )}
    </div>
  );
}
