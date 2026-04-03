export function formatError(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "Something went wrong";
}

export default function ErrorMsg({ error }: { error: unknown }) {
  const errMsg = formatError(error);
  return <div className="text-danger">{errMsg}</div>;
}
