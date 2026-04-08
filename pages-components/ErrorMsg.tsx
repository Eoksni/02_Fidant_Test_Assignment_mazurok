export function formatError(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "Something went wrong";
}

export default function ErrorMsg({ error }: { error: unknown }) {
  const errMsg = formatError(error);
  return (
    <div className="flex items-center gap-2.5 bg-red-950 border border-red-900 text-red-400 rounded-xl px-4 py-3 text-sm">
      <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      {errMsg}
    </div>
  );
}
