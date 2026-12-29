import {
  nutritionView,
  sourceHost,
  yieldLabel,
  type NutrientKey,
  type Nutrition,
} from "@recipe-vault/core";
import { t, type LocaleCode, type TranslationKey } from "../i18n";

export type PdfPageSize = "a4" | "letter";

export interface PdfImage {
  /** Baseline JPEG bytes (RGB or grayscale). */
  jpeg: Uint8Array;
  width: number;
  height: number;
  /** Number of color components (1 = grayscale, 3 = RGB). Defaults to 3. */
  components?: 1 | 3;
}

export interface RecipePdfData {
  title: string;
  description?: string;
  author?: string;
  mealType?: string;
  cuisine?: string;
  cookTime?: string;
  servings?: string;
  sourceUrl?: string;
  scale?: number;
  ingredients: string[];
  ingredientGroups?: string[];
  instructions: string[];
  instructionGroups?: string[];
  notes?: string[];
  nutrition?: Nutrition | null;
  servingSize?: string;
  photo?: PdfImage | null;
}

export interface RecipePdfOptions {
  pageSize?: PdfPageSize;
  includePhoto?: boolean;
  includeNotes?: boolean;
  includeNutrition?: boolean;
  locale?: LocaleCode;
}

const PAGE_DIMENSIONS: Record<PdfPageSize, { width: number; height: number }> =
  {
    a4: { width: 595.28, height: 841.89 },
    letter: { width: 612, height: 792 },
  };

/**
 * Windows-1252 codepoints above 0x7F that aren't identical to Unicode Latin-1
 * (0xA0..0xFF map 1:1 to their Unicode codepoint).
 */
const WIN1252_EXTRA: Record<number, number> = {
  0x20ac: 0x80, // €
  0x201a: 0x82, // ‚
  0x0192: 0x83, // ƒ
  0x201e: 0x84, // „
  0x2026: 0x85, // …
  0x2020: 0x86, // †
  0x2021: 0x87, // ‡
  0x02c6: 0x88, // ˆ
  0x2030: 0x89, // ‰
  0x0160: 0x8a, // Š
  0x2039: 0x8b, // ‹
  0x0152: 0x8c, // Œ
  0x017d: 0x8e, // Ž
  0x2018: 0x91, // ‘
  0x2019: 0x92, // ’
  0x201c: 0x93, // “
  0x201d: 0x94, // ”
  0x2022: 0x95, // •
  0x2013: 0x96, // –
  0x2014: 0x97, // —
  0x02dc: 0x98, // ˜
  0x2122: 0x99, // ™
  0x0161: 0x9a, // š
  0x203a: 0x9b, // ›
  0x0153: 0x9c, // œ
  0x017e: 0x9e, // ž
  0x0178: 0x9f, // Ÿ
};

/** Common culinary / typography glyphs outside WinAnsi → clean equivalents. */
const TRANSLITERATIONS: Record<string, string> = {
  "⅓": "1/3",
  "⅔": "2/3",
  "⅛": "1/8",
  "⅜": "3/8",
  "⅝": "5/8",
  "⅞": "7/8",
  "⅕": "1/5",
  "⅖": "2/5",
  "⅗": "3/5",
  "⅘": "4/5",
  "⅙": "1/6",
  "⅚": "5/6",
  "⁄": "/",
  "→": "->",
  "←": "<-",
  "−": "-",
  "‐": "-",
  "‑": "-",
  "′": "'",
  "″": '"',
};

/**
 * Standard Helvetica AFM character widths (1/1000 em) for ASCII 32..126.
 * Used for deterministic word-wrapping without external font files.
 */
const HELVETICA_WIDTHS: readonly number[] = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278,
  278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584,
  584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556,
  833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278,
  278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222,
  500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500,
  500, 334, 260, 334, 584,
];

/** Strip markdown formatting so recipe prose reads cleanly in a PDF. */
export function stripMarkdownForPdf(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/** Normalize text to WinAnsi-safe characters. */
function normalizeForWinAnsi(input: string): string {
  const nfc = input.normalize("NFC");
  let out = "";
  for (const ch of nfc) {
    if (TRANSLITERATIONS[ch]) {
      out += TRANSLITERATIONS[ch];
      continue;
    }
    const code = ch.charCodeAt(0);
    if (
      (code >= 0x20 && code <= 0x7e) ||
      (code >= 0xa0 && code <= 0xff) ||
      WIN1252_EXTRA[code] !== undefined
    ) {
      out += ch;
    } else if (code === 0x09 || code === 0x0a || code === 0x0d) {
      out += " ";
    }
  }
  return out;
}

/** Encode a WinAnsi-safe string as a PDF literal string `(...)`. */
export function encodePdfString(input: string): string {
  const clean = normalizeForWinAnsi(input);
  let out = "(";
  for (let i = 0; i < clean.length; i++) {
    const code = clean.charCodeAt(i);
    if (code === 0x28 || code === 0x29 || code === 0x5c) {
      out += "\\" + clean[i];
    } else if (code >= 0x20 && code <= 0x7e) {
      out += clean[i];
    } else {
      const byte =
        code >= 0xa0 && code <= 0xff ? code : WIN1252_EXTRA[code] ?? 0x3f;
      out += "\\" + byte.toString(8).padStart(3, "0");
    }
  }
  return out + ")";
}

/** Approximate rendered width of `text` in points for Helvetica / Bold. */
function measureText(text: string, fontSize: number, bold = false): number {
  const clean = normalizeForWinAnsi(text);
  let units = 0;
  for (const ch of clean) {
    const code = ch.charCodeAt(0);
    let w = 556;
    if (code >= 32 && code <= 126) {
      w = HELVETICA_WIDTHS[code - 32];
    } else if (code === 0x2013 || code === 0x2014) {
      w = code === 0x2014 ? 1000 : 556;
    } else if (code === 0x2022 || code === 0x00b7) {
      w = 350;
    } else if (code === 0x00bc || code === 0x00bd || code === 0x00be) {
      w = 834;
    } else {
      // Strip diacritic to match base Latin letter width (e.g. ã → a, Ç → C).
      const base = ch.normalize("NFD").charCodeAt(0);
      if (base >= 32 && base <= 126) {
        w = HELVETICA_WIDTHS[base - 32];
      }
    }
    units += w;
  }
  // Helvetica-Bold is roughly 5% wider than Helvetica Regular.
  return (units * fontSize * (bold ? 1.06 : 1)) / 1000;
}

/** Wrap a paragraph into lines that fit within `maxWidth` points. */
export function wrapText(
  text: string,
  maxWidth: number,
  fontSize: number,
  bold = false,
): string[] {
  const clean = normalizeForWinAnsi(text).replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measureText(candidate, fontSize, bold) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) lines.push(current);
    // Break a single overly long word (like a long URL) across lines.
    if (measureText(word, fontSize, bold) > maxWidth) {
      let piece = "";
      for (const ch of word) {
        if (measureText(piece + ch, fontSize, bold) > maxWidth && piece) {
          lines.push(piece);
          piece = ch;
        } else {
          piece += ch;
        }
      }
      current = piece;
    } else {
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Extract pixel dimensions and color components from a baseline or progressive
 * JPEG buffer. Returns null if the bytes aren't a valid JPEG or use CMYK (4
 * components), which PDF `/DeviceRGB` cannot display cleanly.
 */
export function parseJpegInfo(
  bytes: Uint8Array,
): { width: number; height: number; components: 1 | 3 } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return null;
  }
  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset++;
      continue;
    }
    while (offset < bytes.length && bytes[offset] === 0xff) offset++;
    if (offset >= bytes.length) break;
    const marker = bytes[offset++];

    // Standalone markers with no payload length.
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) continue;
    if (offset + 2 > bytes.length) break;

    const length = (bytes[offset] << 8) | bytes[offset + 1];
    if (length < 2 || offset + length > bytes.length) break;

    // SOF0..SOF3 (baseline/extended/progressive/lossless)
    if (
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf)
    ) {
      if (length < 8) return null;
      const height = (bytes[offset + 3] << 8) | bytes[offset + 4];
      const width = (bytes[offset + 5] << 8) | bytes[offset + 6];
      const components = bytes[offset + 7];
      if (width <= 0 || height <= 0) return null;
      if (components !== 1 && components !== 3) return null;
      return { width, height, components };
    }
    offset += length;
  }
  return null;
}

interface LinkAnnotation {
  rect: [number, number, number, number];
  url: string;
}

interface PdfPage {
  commands: string[];
  links: LinkAnnotation[];
  usesPhoto: boolean;
}

const NUTRIENT_LABEL_KEYS: Record<NutrientKey, TranslationKey> = {
  calories: "nutrition.calories",
  protein: "nutrition.protein",
  carbs: "nutrition.carbs",
  fat: "nutrition.fat",
  fiber: "nutrition.fiber",
  sugar: "nutrition.sugar",
  sodium: "nutrition.sodium",
};

function fmt(n: number): string {
  return Number(n.toFixed(2)).toString();
}

/**
 * Generate a clean, shareable, multi-page PDF 1.4 document for a recipe.
 *
 * Pure function with zero external dependencies so it runs identically on
 * Obsidian Desktop, Obsidian Mobile, and Node/Vitest.
 */
export function buildRecipePdf(
  recipe: RecipePdfData,
  options: RecipePdfOptions = {},
): Uint8Array {
  const pageSize = options.pageSize ?? "a4";
  const { width: pageW, height: pageH } = PAGE_DIMENSIONS[pageSize];
  const marginX = 48;
  const marginTop = 48;
  const marginBottom = 52;
  const contentW = pageW - marginX * 2;
  const locale = options.locale;
  const tr = (key: TranslationKey, params?: Record<string, string | number>) =>
    t(key, params, locale);

  const includePhoto = (options.includePhoto ?? true) && !!recipe.photo;
  const includeNotes = options.includeNotes ?? true;
  const includeNutrition = options.includeNutrition ?? false;

  const pages: PdfPage[] = [];
  let currentPage: PdfPage = { commands: [], links: [], usesPhoto: false };
  let y = 0;

  const newPage = () => {
    currentPage = { commands: [], links: [], usesPhoto: false };
    pages.push(currentPage);
    y = pageH - marginTop;
  };

  const ensureSpace = (needed: number) => {
    if (y - needed < marginBottom) {
      newPage();
    }
  };

  const drawText = (
    text: string,
    x: number,
    baselineY: number,
    font: "F1" | "F2" | "F3",
    size: number,
    rgb: [number, number, number] = [0.14, 0.14, 0.16],
  ) => {
    currentPage.commands.push(
      `BT /${font} ${fmt(size)} Tf ${fmt(rgb[0])} ${fmt(rgb[1])} ${fmt(rgb[2])} rg 1 0 0 1 ${fmt(x)} ${fmt(baselineY)} Tm ${encodePdfString(text)} Tj ET`,
    );
  };

  const drawLine = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    width: number,
    rgb: [number, number, number],
  ) => {
    currentPage.commands.push(
      `q ${fmt(width)} w ${fmt(rgb[0])} ${fmt(rgb[1])} ${fmt(rgb[2])} RG ${fmt(x1)} ${fmt(y1)} m ${fmt(x2)} ${fmt(y2)} l S Q`,
    );
  };

  const drawRect = (
    x: number,
    rectY: number,
    w: number,
    h: number,
    opts: {
      fill?: [number, number, number];
      stroke?: [number, number, number];
      lineWidth?: number;
    },
  ) => {
    const parts: string[] = ["q"];
    if (opts.fill) {
      parts.push(
        `${fmt(opts.fill[0])} ${fmt(opts.fill[1])} ${fmt(opts.fill[2])} rg`,
      );
    }
    if (opts.stroke) {
      parts.push(
        `${fmt(opts.lineWidth ?? 0.75)} w ${fmt(opts.stroke[0])} ${fmt(opts.stroke[1])} ${fmt(opts.stroke[2])} RG`,
      );
    }
    parts.push(`${fmt(x)} ${fmt(rectY)} ${fmt(w)} ${fmt(h)} re`);
    parts.push(opts.fill && opts.stroke ? "B" : opts.fill ? "f" : "S");
    parts.push("Q");
    currentPage.commands.push(parts.join(" "));
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(46);
    y -= 10;
    drawText(title, marginX, y - 14, "F2", 13.5, [0.12, 0.12, 0.14]);
    drawLine(
      marginX,
      y - 20,
      marginX + contentW,
      y - 20,
      1.0,
      [0.85, 0.55, 0.18],
    );
    y -= 30;
  };

  // Start page 1
  newPage();

  // Subtle warm accent rule along the top of page 1
  drawRect(marginX, y + 10, contentW, 3, { fill: [0.85, 0.52, 0.15] });

  // Title
  const titleText =
    stripMarkdownForPdf(recipe.title) || tr("recipe.defaultTitle");
  const titleLines = wrapText(titleText, contentW, 21, true);
  for (const line of titleLines) {
    ensureSpace(26);
    drawText(line, marginX, y - 20, "F2", 21, [0.1, 0.1, 0.12]);
    y -= 26;
  }

  // Optional scale subtitle (when recipe is scaled away from 1x)
  const scale = recipe.scale ?? 1;
  if (scale !== 1) {
    const scaleText =
      yieldLabel(recipe.servings, scale) || `${Number(scale.toFixed(2))}x`;
    const badge = `${tr("pdf.scaledNote", { scale: `${Number(scale.toFixed(2))}×` })} · ${scaleText}`;
    drawText(badge, marginX, y - 11, "F2", 9.5, [0.76, 0.42, 0.08]);
    y -= 16;
  }

  // Description
  const description = recipe.description
    ? stripMarkdownForPdf(recipe.description)
    : "";
  if (description) {
    y -= 4;
    const descLines = wrapText(description, contentW, 10, false);
    for (const line of descLines) {
      ensureSpace(15);
      drawText(line, marginX, y - 10, "F3", 10, [0.35, 0.35, 0.38]);
      y -= 14.5;
    }
  }

  y -= 8;

  // Embedded photo (aspect-ratio preserving, max 210pt tall)
  if (includePhoto && recipe.photo) {
    const maxImgH = 210;
    const ratio = recipe.photo.width / recipe.photo.height;
    let drawW = contentW;
    let drawH = drawW / ratio;
    if (drawH > maxImgH) {
      drawH = maxImgH;
      drawW = drawH * ratio;
    }
    const drawX = marginX + (contentW - drawW) / 2;
    ensureSpace(drawH + 14);
    const imgY = y - drawH;
    currentPage.usesPhoto = true;
    currentPage.commands.push(
      `q ${fmt(drawW)} 0 0 ${fmt(drawH)} ${fmt(drawX)} ${fmt(imgY)} cm /Im1 Do Q`,
    );
    drawRect(drawX, imgY, drawW, drawH, {
      stroke: [0.88, 0.87, 0.85],
      lineWidth: 0.5,
    });
    y = imgY - 14;
  }

  // Metadata card ("At a Glance")
  const scaledServings = recipe.servings
    ? scale !== 1
      ? yieldLabel(recipe.servings, scale) || recipe.servings
      : recipe.servings
    : "";
  const sourceUrl = recipe.sourceUrl?.trim() ?? "";
  const host = sourceUrl ? sourceHost(sourceUrl) : "";

  const facts: Array<{ label: string; value: string; url?: string }> = [
    { label: tr("recipe.mealType"), value: recipe.mealType?.trim() ?? "" },
    { label: tr("recipe.cuisine"), value: recipe.cuisine?.trim() ?? "" },
    { label: tr("recipe.cookTime"), value: recipe.cookTime?.trim() ?? "" },
    { label: tr("recipe.servings"), value: scaledServings.trim() },
    { label: tr("recipe.author"), value: recipe.author?.trim() ?? "" },
    {
      label: tr("recipe.source"),
      value: host || sourceUrl,
      url: /^https?:\/\//i.test(sourceUrl) ? sourceUrl : undefined,
    },
  ].filter((f) => f.value.length > 0);

  if (facts.length > 0) {
    const colGap = 16;
    const colW = (contentW - 24 - colGap) / 2;
    const rows = Math.ceil(facts.length / 2);
    const rowH = 16;
    const boxH = 16 + rows * rowH + 8;
    ensureSpace(boxH + 10);

    const boxBottom = y - boxH;
    drawRect(marginX, boxBottom, contentW, boxH, {
      fill: [0.97, 0.96, 0.94],
      stroke: [0.89, 0.87, 0.83],
      lineWidth: 0.6,
    });
    drawText(
      tr("recipe.atAGlance"),
      marginX + 12,
      y - 14,
      "F2",
      9,
      [0.65, 0.38, 0.1],
    );

    facts.forEach((fact, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cellX = marginX + 12 + col * (colW + colGap);
      const cellY = y - 28 - row * rowH;
      const labelText = `${fact.label}: `;
      const labelW = measureText(labelText, 9, true);
      drawText(labelText, cellX, cellY, "F2", 9, [0.22, 0.22, 0.25]);

      const availW = Math.max(40, colW - labelW);
      const valueLine = wrapText(fact.value, availW, 9, false)[0] ?? fact.value;
      const valueColor: [number, number, number] = fact.url
        ? [0.12, 0.38, 0.68]
        : [0.25, 0.25, 0.28];
      drawText(valueLine, cellX + labelW, cellY, "F1", 9, valueColor);
      if (fact.url) {
        const valW = measureText(valueLine, 9, false);
        currentPage.links.push({
          rect: [cellX + labelW, cellY - 2, cellX + labelW + valW, cellY + 9],
          url: fact.url,
        });
      }
    });

    y = boxBottom - 12;
  }

  // Optional Nutrition strip
  if (includeNutrition && recipe.nutrition) {
    const view = nutritionView(
      recipe.nutrition,
      recipe.servings ?? "",
      1,
      false,
      recipe.servingSize ?? "",
    );
    const pieces: string[] = [];
    if (view.calories) {
      pieces.push(`${view.calories} ${tr("nutrition.calUnit")}`);
    }
    for (const row of view.rows) {
      pieces.push(
        `${row.amount} ${tr(NUTRIENT_LABEL_KEYS[row.key]).toLowerCase()}`,
      );
    }
    if (pieces.length > 0) {
      const label = `${tr("nutrition.title")} (${tr("nutrition.perServingLower")}): `;
      const lineText = label + pieces.join(" · ");
      const wrapped = wrapText(lineText, contentW - 16, 8.8, false);
      const boxH = wrapped.length * 13 + 12;
      ensureSpace(boxH + 10);
      const boxBottom = y - boxH;
      drawRect(marginX, boxBottom, contentW, boxH, {
        fill: [0.95, 0.97, 0.98],
        stroke: [0.85, 0.9, 0.93],
        lineWidth: 0.5,
      });
      wrapped.forEach((line, i) => {
        drawText(
          line,
          marginX + 8,
          y - 14 - i * 13,
          i === 0 ? "F1" : "F1",
          8.8,
          [0.24, 0.3, 0.35],
        );
      });
      y = boxBottom - 12;
    }
  }

  // Ingredients
  if (recipe.ingredients.length > 0) {
    drawSectionHeading(tr("recipe.ingredients"));
    let lastGroup = "";
    recipe.ingredients.forEach((raw, idx) => {
      const group = (recipe.ingredientGroups?.[idx] ?? "").trim();
      if (group && group !== lastGroup) {
        lastGroup = group;
        ensureSpace(22);
        y -= 4;
        drawText(
          stripMarkdownForPdf(group),
          marginX,
          y - 10,
          "F2",
          10.5,
          [0.28, 0.28, 0.32],
        );
        y -= 16;
      }

      const itemText = stripMarkdownForPdf(raw);
      if (!itemText) return;
      const indent = 16;
      const lines = wrapText(itemText, contentW - indent, 10, false);
      const itemH = lines.length * 14 + 4;
      ensureSpace(itemH);

      // Draw a crisp vector checkbox square
      drawRect(marginX + 1, y - 9.5, 7.5, 7.5, {
        stroke: [0.55, 0.55, 0.58],
        lineWidth: 0.75,
      });

      lines.forEach((line, lineIdx) => {
        drawText(
          line,
          marginX + indent,
          y - 10 - lineIdx * 14,
          "F1",
          10,
          [0.16, 0.16, 0.18],
        );
      });
      y -= itemH;
    });
    y -= 6;
  }

  // Instructions
  if (recipe.instructions.length > 0) {
    drawSectionHeading(tr("recipe.instructions"));
    let lastGroup = "";
    let stepNum = 0;
    recipe.instructions.forEach((raw, idx) => {
      const group = (recipe.instructionGroups?.[idx] ?? "").trim();
      if (group && group !== lastGroup) {
        lastGroup = group;
        ensureSpace(24);
        y -= 4;
        drawText(
          stripMarkdownForPdf(group),
          marginX,
          y - 10,
          "F2",
          10.5,
          [0.28, 0.28, 0.32],
        );
        y -= 16;
      }

      const stepText = stripMarkdownForPdf(raw);
      if (!stepText) return;
      stepNum += 1;
      const numText = `${stepNum}.`;
      const indent = 22;
      const lines = wrapText(stepText, contentW - indent, 10, false);
      const blockH = lines.length * 14.5 + 7;
      ensureSpace(blockH);

      drawText(numText, marginX, y - 10, "F2", 10, [0.76, 0.42, 0.08]);
      lines.forEach((line, lineIdx) => {
        drawText(
          line,
          marginX + indent,
          y - 10 - lineIdx * 14.5,
          "F1",
          10,
          [0.16, 0.16, 0.18],
        );
      });
      y -= blockH;
    });
    y -= 6;
  }

  // Notes
  const cleanNotes = (recipe.notes ?? [])
    .map(stripMarkdownForPdf)
    .filter(Boolean);
  if (includeNotes && cleanNotes.length > 0) {
    drawSectionHeading(tr("recipe.notes"));
    for (const note of cleanNotes) {
      const lines = wrapText(note, contentW - 14, 9.5, false);
      const blockH = lines.length * 13.5 + 6;
      ensureSpace(blockH);
      drawLine(
        marginX + 2,
        y - 2,
        marginX + 2,
        y - blockH + 4,
        2,
        [0.85, 0.72, 0.55],
      );
      lines.forEach((line, lineIdx) => {
        drawText(
          line,
          marginX + 12,
          y - 10 - lineIdx * 13.5,
          "F3",
          9.5,
          [0.32, 0.32, 0.36],
        );
      });
      y -= blockH;
    }
  }

  // Add footer to every page
  const totalPages = pages.length;
  const footerLeft = host
    ? `${tr("pdf.generatedBy")} · ${host}`
    : tr("pdf.generatedBy");
  pages.forEach((page, i) => {
    const footerY = 26;
    page.commands.push(
      `q 0.5 w 0.85 0.85 0.87 RG ${fmt(marginX)} ${fmt(footerY + 12)} m ${fmt(marginX + contentW)} ${fmt(footerY + 12)} l S Q`,
    );
    page.commands.push(
      `BT /F1 8 Tf 0.5 0.5 0.54 rg 1 0 0 1 ${fmt(marginX)} ${fmt(footerY)} Tm ${encodePdfString(footerLeft)} Tj ET`,
    );
    const pageLabel = tr("pdf.pageOf", { page: i + 1, total: totalPages });
    const labelW = measureText(pageLabel, 8, false);
    page.commands.push(
      `BT /F1 8 Tf 0.5 0.5 0.54 rg 1 0 0 1 ${fmt(marginX + contentW - labelW)} ${fmt(footerY)} Tm ${encodePdfString(pageLabel)} Tj ET`,
    );
  });

  // Assemble PDF 1.4 objects
  // Object IDs:
  // 1: Catalog
  // 2: Pages
  // 3: Font F1 (Helvetica)
  // 4: Font F2 (Helvetica-Bold)
  // 5: Font F3 (Helvetica-Oblique)
  // 6 (optional): Image XObject Im1
  // Then per page: Page object, Content stream object, and any Link annotation objects.
  const objects: Array<{ id: number; bytes: Uint8Array }> = [];
  const encoder = new TextEncoder();
  const strBytes = (s: string) => encoder.encode(s);

  const hasPhotoObj = includePhoto && !!recipe.photo;
  const photoObjId = hasPhotoObj ? 6 : null;
  let nextId = hasPhotoObj ? 7 : 6;

  const pageObjIds: number[] = [];
  const pageBlocks: Array<{
    pageId: number;
    contentId: number;
    annotIds: number[];
    page: PdfPage;
  }> = [];

  for (const page of pages) {
    const pageId = nextId++;
    const contentId = nextId++;
    const annotIds = page.links.map(() => nextId++);
    pageObjIds.push(pageId);
    pageBlocks.push({ pageId, contentId, annotIds, page });
  }

  // 1: Catalog
  objects.push({
    id: 1,
    bytes: strBytes("<< /Type /Catalog /Pages 2 0 R >>"),
  });

  // 2: Pages
  objects.push({
    id: 2,
    bytes: strBytes(
      `<< /Type /Pages /Count ${pageObjIds.length} /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(" ")}] >>`,
    ),
  });

  // 3..5: Standard Type1 fonts with WinAnsiEncoding
  objects.push({
    id: 3,
    bytes: strBytes(
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    ),
  });
  objects.push({
    id: 4,
    bytes: strBytes(
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    ),
  });
  objects.push({
    id: 5,
    bytes: strBytes(
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>",
    ),
  });

  // 6: Optional JPEG photo XObject
  if (photoObjId !== null && recipe.photo) {
    const colorSpace =
      recipe.photo.components === 1 ? "/DeviceGray" : "/DeviceRGB";
    const header = strBytes(
      `<< /Type /XObject /Subtype /Image /Width ${recipe.photo.width} /Height ${recipe.photo.height} /ColorSpace ${colorSpace} /BitsPerComponent 8 /Filter /DCTDecode /Length ${recipe.photo.jpeg.length} >>\nstream\n`,
    );
    const footer = strBytes("\nendstream");
    const combined = new Uint8Array(
      header.length + recipe.photo.jpeg.length + footer.length,
    );
    combined.set(header, 0);
    combined.set(recipe.photo.jpeg, header.length);
    combined.set(footer, header.length + recipe.photo.jpeg.length);
    objects.push({ id: photoObjId, bytes: combined });
  }

  // Pages, content streams, and link annotations
  for (const block of pageBlocks) {
    const xObjectRef =
      block.page.usesPhoto && photoObjId !== null
        ? ` /XObject << /Im1 ${photoObjId} 0 R >>`
        : "";
    const annotsRef =
      block.annotIds.length > 0
        ? ` /Annots [${block.annotIds.map((id) => `${id} 0 R`).join(" ")}]`
        : "";
    objects.push({
      id: block.pageId,
      bytes: strBytes(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${fmt(pageW)} ${fmt(pageH)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >>${xObjectRef} >> /Contents ${block.contentId} 0 R${annotsRef} >>`,
      ),
    });

    const streamText = block.page.commands.join("\n");
    const streamBytes = strBytes(streamText);
    objects.push({
      id: block.contentId,
      bytes: strBytes(
        `<< /Length ${streamBytes.length} >>\nstream\n${streamText}\nendstream`,
      ),
    });

    block.page.links.forEach((link, i) => {
      const [x1, y1, x2, y2] = link.rect;
      objects.push({
        id: block.annotIds[i],
        bytes: strBytes(
          `<< /Type /Annot /Subtype /Link /Rect [${fmt(x1)} ${fmt(y1)} ${fmt(x2)} ${fmt(y2)}] /Border [0 0 0] /A << /Type /Action /S /URI /URI ${encodePdfString(link.url)} >> >>`,
        ),
      });
    });
  }

  // Sort objects by ID and emit binary PDF with exact byte offsets in xref.
  objects.sort((a, b) => a.id - b.id);

  const chunks: Uint8Array[] = [];
  let offset = 0;
  const push = (bytes: Uint8Array) => {
    chunks.push(bytes);
    offset += bytes.length;
  };

  // PDF 1.4 header + binary comment marker
  push(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a]));
  push(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  const offsets = new Map<number, number>();
  for (const obj of objects) {
    offsets.set(obj.id, offset);
    push(strBytes(`${obj.id} 0 obj\n`));
    push(obj.bytes);
    push(strBytes("\nendobj\n"));
  }

  const xrefOffset = offset;
  const maxId = objects[objects.length - 1]?.id ?? 0;
  push(strBytes(`xref\n0 ${maxId + 1}\n`));
  push(strBytes("0000000000 65535 f \r\n"));
  for (let id = 1; id <= maxId; id++) {
    const pos = offsets.get(id) ?? 0;
    push(strBytes(`${String(pos).padStart(10, "0")} 00000 n \r\n`));
  }

  push(
    strBytes(
      `trailer\n<< /Size ${maxId + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`,
    ),
  );

  const totalLen = chunks.reduce((sum, c) => sum + c.length, 0);
  const out = new Uint8Array(totalLen);
  let cursor = 0;
  for (const chunk of chunks) {
    out.set(chunk, cursor);
    cursor += chunk.length;
  }
  return out;
}
