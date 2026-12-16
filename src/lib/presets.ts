import type { GeneralSettings } from "@/types/theme.types";

/** One-click looks. Each one sets the colors, fonts and corners together; every value can still be changed afterwards. */
export interface ThemePreset {
  id: string;
  name: string;
  values: Pick<GeneralSettings, "primaryColor" | "secondaryColor" | "backgroundColor" | "textColor" | "headingFont" | "font" | "corners">;
}

export const PRESETS: ThemePreset[] = [
  { id: "evergreen", name: "Evergreen", values: { primaryColor: "#1f4d3f", secondaryColor: "#e3a72f", backgroundColor: "#ffffff", textColor: "#16201c", headingFont: "Manrope", font: "Manrope", corners: "soft" } },
  { id: "gallery", name: "Gallery", values: { primaryColor: "#111111", secondaryColor: "#d6402b", backgroundColor: "#ffffff", textColor: "#111111", headingFont: "Inter", font: "Inter", corners: "sharp" } },
  { id: "harbour", name: "Harbour", values: { primaryColor: "#1d4ed8", secondaryColor: "#f2b705", backgroundColor: "#f6f9fc", textColor: "#0f1c2e", headingFont: "DM Sans", font: "DM Sans", corners: "round" } },
  { id: "rosewood", name: "Rosewood", values: { primaryColor: "#8c2f39", secondaryColor: "#2f6f73", backgroundColor: "#fffafa", textColor: "#2a1518", headingFont: "Playfair Display", font: "DM Sans", corners: "sharp" } },
  { id: "citrus", name: "Citrus", values: { primaryColor: "#e4572e", secondaryColor: "#17695c", backgroundColor: "#ffffff", textColor: "#1f1a17", headingFont: "Poppins", font: "Poppins", corners: "round" } },
  { id: "midnight", name: "Midnight", values: { primaryColor: "#7dd3b0", secondaryColor: "#f4c152", backgroundColor: "#10161a", textColor: "#eef3f1", headingFont: "Space Grotesk", font: "Inter", corners: "soft" } },
];
