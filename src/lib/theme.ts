export const colorTokens = [
  { id: "paper", label: "Page", hint: "The background" },
  { id: "card", label: "Cards", hint: "Panels and trip cards" },
  { id: "ink", label: "Text", hint: "Body copy" },
  { id: "muted", label: "Secondary text", hint: "Hints and captions" },
  { id: "forest", label: "Headings", hint: "Titles, buttons, and the header" },
  { id: "pine", label: "Links", hint: "Links and focus" },
  { id: "moss", label: "Labels", hint: "Small section labels" },
  { id: "sage", label: "Soft green", hint: "Highlights and notices" },
  { id: "gold", label: "Gold", hint: "The accent" },
  { id: "gold-deep", label: "Deep gold", hint: "Gold text on a light background" },
  { id: "line", label: "Lines", hint: "Borders and dividers" },
] as const;

export type ColorId = (typeof colorTokens)[number]["id"];

export const bodyFonts = [
  { id: "figtree", label: "Figtree", variable: "--font-figtree" },
  { id: "source-sans", label: "Source Sans", variable: "--font-source-sans" },
  { id: "nunito", label: "Nunito Sans", variable: "--font-nunito" },
  { id: "outfit", label: "Outfit", variable: "--font-outfit" },
  { id: "dm-sans", label: "DM Sans", variable: "--font-dm-sans" },
] as const;

export const headingFonts = [
  { id: "kumbh", label: "Kumbh Sans", variable: "--font-kumbh" },
  { id: "fraunces", label: "Fraunces", variable: "--font-fraunces" },
  { id: "newsreader", label: "Newsreader", variable: "--font-newsreader" },
  { id: "libre", label: "Libre Baskerville", variable: "--font-libre" },
  { id: "source-serif", label: "Source Serif", variable: "--font-source-serif" },
] as const;

export type BodyFontId = (typeof bodyFonts)[number]["id"];
export type HeadingFontId = (typeof headingFonts)[number]["id"];

export const bodySizes = [
  { id: 15, label: "Compact" },
  { id: 16, label: "Default" },
  { id: 17, label: "Comfortable" },
  { id: 18, label: "Large" },
] as const;

export const headingScales = [
  { id: 0.92, label: "Compact" },
  { id: 1, label: "Default" },
  { id: 1.08, label: "Large" },
  { id: 1.16, label: "Display" },
] as const;

export type BodySize = (typeof bodySizes)[number]["id"];
export type HeadingScale = (typeof headingScales)[number]["id"];

export type ThemeColors = Record<ColorId, string>;

export type Theme = {
  colors: ThemeColors;
  bodyFont: BodyFontId;
  headingFont: HeadingFontId;
  bodySize: BodySize;
  headingScale: HeadingScale;
};

const hex = /^#[0-9a-fA-F]{6}$/;

export const defaultTheme: Theme = {
  colors: {
    paper: "#f3f0e8",
    card: "#fffcf8",
    ink: "#1c241f",
    muted: "#5c665f",
    forest: "#17352a",
    pine: "#24543f",
    moss: "#3f6d54",
    sage: "#e4f0e4",
    gold: "#e2a423",
    "gold-deep": "#8a6412",
    line: "#e3dcd0",
  },
  bodyFont: "figtree",
  headingFont: "kumbh",
  bodySize: 16,
  headingScale: 1,
};

function fontStack(variable: string) {
  return `var(${variable}), ui-sans-serif, system-ui, sans-serif`;
}

const headingSteps: [string, number][] = [
  ["xl", 1.25],
  ["2xl", 1.5],
  ["3xl", 1.875],
  ["4xl", 2.25],
  ["5xl", 3],
  ["6xl", 3.75],
];

export function themeVars(theme: Theme) {
  const body = bodyFonts.find((font) => font.id === theme.bodyFont) ?? bodyFonts[0];
  const heading = headingFonts.find((font) => font.id === theme.headingFont) ?? headingFonts[0];
  const vars: Record<string, string> = {
    "--font-sans": fontStack(body.variable),
    "--font-serif": fontStack(heading.variable),
    "--heading-scale": String(theme.headingScale),
  };
  for (const token of colorTokens) vars[`--color-${token.id}`] = theme.colors[token.id];
  for (const [step, size] of headingSteps) vars[`--text-${step}`] = `calc(${size}rem * var(--heading-scale))`;
  return vars;
}

export function themeCss(theme: Theme) {
  const declarations = Object.entries(themeVars(theme))
    .map(([name, value]) => `${name}:${value}`)
    .join(";");
  return `html:root{${declarations};font-size:${theme.bodySize}px}`;
}

export function parseTheme(value: unknown): Theme | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Partial<Theme> & { colors?: Partial<ThemeColors> };
  const colors = {} as ThemeColors;
  for (const token of colorTokens) {
    const color = record.colors?.[token.id];
    if (typeof color !== "string" || !hex.test(color)) return null;
    colors[token.id] = color.toLowerCase();
  }
  const bodyFont = bodyFonts.find((font) => font.id === record.bodyFont)?.id;
  const headingFont = headingFonts.find((font) => font.id === record.headingFont)?.id;
  const bodySize = bodySizes.find((size) => size.id === record.bodySize)?.id;
  const headingScale = headingScales.find((scale) => scale.id === record.headingScale)?.id;
  if (!bodyFont || !headingFont || bodySize == null || headingScale == null) return null;
  return { colors, bodyFont, headingFont, bodySize, headingScale };
}
