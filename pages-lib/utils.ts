export function assert(
  value: unknown,
  message?: string | Error,
): asserts value {
  if (value == null) {
    if (message instanceof Error) throw message;
    throw new Error(message);
  }
}

export function assertString(
  value: unknown,
  message?: string | Error,
): asserts value is string {
  if (typeof value !== "string") {
    if (message instanceof Error) throw message;
    throw new Error(message);
  }
}
