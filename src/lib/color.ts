const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export const isHex = (value: string): boolean => HEX.test(value.trim());

/** "#abc" -> "#aabbcc", lower-cased. Returns null when the value is not a hex color. */
export function normalizeHex(value: string): string | null {
  const v = value.trim();
  if (!HEX.test(v)) return null;
  const body = v.slice(1).toLowerCase();
  return "#" + (body.length === 3 ? body.split("").map((c) => c + c).join("") : body);
}

function luminance(hex: string): number {
  const n = normalizeHex(hex) ?? "#000000";
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(n.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Picks black or white text, whichever has the higher WCAG contrast on the given background. */
export function readableOn(background: string): "#ffffff" | "#111827" {
  const l = luminance(background);
  const white = 1.05 / (l + 0.05);
  const black = (l + 0.05) / (luminance("#111827") + 0.05);
  return white >= black ? "#ffffff" : "#111827";
}
