import { defaultDays, useStats } from "@/pages-lib/usage/stats";
import { parseInt } from "@/shared/utils";
import { useState } from "react";
import ErrorMsg from "../ErrorMsg";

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
        placeholder={`${defaultDays}`}
        className="border"
      />
      {isLoading && <div>Loading...</div>}
      {Boolean(error) && <ErrorMsg error={error} />}
      {data && (
        <pre>
          <code>{JSON.stringify(data, undefined, 2)}</code>
        </pre>
      )}
    </div>
  );
}
