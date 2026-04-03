/**
 * This gives better error messages than z.coerce.number for parsing query parameters.
 */
export function queryIntPreprocess(val: string | string[] | undefined) {
  if (typeof val !== "string") return val;
  const result = Number.parseInt(val);
  if (Number.isNaN(result)) return val;
  return result;
}
