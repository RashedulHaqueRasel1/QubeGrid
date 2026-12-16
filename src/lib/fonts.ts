import type { FontChoice } from "@/types/theme.types";

export const FONT_OPTIONS: FontChoice[] = ["Manrope", "Inter", "Poppins", "DM Sans", "Space Grotesk", "Playfair Display", "Lora", "Fraunces"];

export const fontStack = (font: FontChoice): string => `'${font}', ui-sans-serif, system-ui, sans-serif`;

export const FONTS_URL =
  "https://fonts.googleapis.com/css2?" +
  FONT_OPTIONS.map((f) => `family=${f.replace(/ /g, "+")}:wght@400;500;600;700`).join("&") +
  "&display=swap";
