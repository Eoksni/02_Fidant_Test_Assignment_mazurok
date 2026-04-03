export function parseInt(input: string | null | undefined): number | null | undefined {
  if (input == null) return input;
  const result = Number.parseInt(input);
  if (Number.isNaN(result)) return undefined;
  return result;
}

/**
 * Adds query params to a url, preserving existing query params.
 * Filters out undefined and NaN values of added query params.
 * Only works with relative urls.
 */
export function withQueryParams(
  url: string,
  params: Record<string, string | number | undefined>,
) {
  const filteredParams = Object.entries(params).filter(([, value]) => {
    if (value === undefined) return false;
    if (typeof value === "number" && Number.isNaN(value)) return false;
    return true;
  });

  if (filteredParams.length === 0) return url;

  const obj = new URL(url, "http://a"); // unused base, we just need a pathname portion
  for (const [key, value] of filteredParams) {
    // URLSearchParams actually can accept numbers as values, but typings don't allow that, so here we are forcing the type
    obj.searchParams.append(key, value as string);
  }

  return obj.pathname + obj.search;
}
