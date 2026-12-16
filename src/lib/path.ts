/** Reads a dot-separated path ("hero.heading", "products.2.name") from a nested object. */
export function getIn(source: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object") return (acc as Record<string, unknown>)[key];
    return undefined;
  }, source);
}

/** Immutable counterpart of getIn: returns a copy of `source` with the value at `path` replaced. Arrays stay arrays. */
export function setIn<T>(source: T, path: string, value: unknown): T {
  const [head, ...rest] = path.split(".");
  const current = source as Record<string, unknown>;
  const next = rest.length === 0 ? value : setIn(current[head], rest.join("."), value);
  if (Object.is(current[head], next)) return source;
  if (Array.isArray(source)) {
    const copy = source.slice();
    copy[Number(head)] = next;
    return copy as T;
  }
  return { ...current, [head]: next } as T;
}

export const uid = (): string => Math.random().toString(36).slice(2, 9);
