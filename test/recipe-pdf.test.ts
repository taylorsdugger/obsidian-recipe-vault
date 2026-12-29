import type { TFile } from "obsidian";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { setLocale } from "../src/i18n";
import {
  buildRecipePdf,
  encodePdfString,
  parseJpegInfo,
  stripMarkdownForPdf,
  wrapText,
  type RecipePdfData,
} from "../src/utils/recipePdf";
import { FakeVault, makeFakeApp } from "./helpers/fake-vault";
import { makePlugin, resetObsidianStub } from "./helpers/plugin";

/** Decode a PDF Uint8Array as Latin-1 so we can inspect structure & streams. */
function pdfText(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("latin1");
}

/** Build a tiny valid JPEG byte sequence with an SOF0 header (width x height). */
function makeMinimalJpeg(width: number, height: number, components = 3): Uint8Array {
  return new Uint8Array([
    0xff, 0xd8, // SOI
    0xff, 0xc0, // SOF0
    0x00, 0x0b, // length = 11
    0x08, // 8-bit precision
    (height >> 8) & 0xff, height & 0xff,
    (width >> 8) & 0xff, width & 0xff,
    components,
    0x01, 0x11, 0x00, // dummy component spec
    0xff, 0xd9, // EOI
  ]);
}

/** Verify the PDF xref table offsets match every object's exact byte position. */
function assertValidXref(bytes: Uint8Array): void {
  const text = pdfText(bytes);
  expect(text.startsWith("%PDF-1.4\n")).toBe(true);
  expect(text.trimEnd().endsWith("%%EOF")).toBe(true);

  const startXrefMatch = /startxref\n(\d+)\n%%EOF/.exec(text);
  expect(startXrefMatch).not.toBeNull();
  const xrefOffset = Number(startXrefMatch![1]);
  expect(text.slice(xrefOffset, xrefOffset + 4)).toBe("xref");

  const xrefSection = text.slice(xrefOffset, text.indexOf("trailer", xrefOffset));
  const entries = [...xrefSection.matchAll(/^(\d{10}) (\d{5}) ([nf]) /gm)];
  expect(entries.length).toBeGreaterThan(5);
  expect(entries[0][3]).toBe("f");

  for (let id = 1; id < entries.length; id++) {
    expect(entries[id][3]).toBe("n");
    const offset = Number(entries[id][1]);
    expect(text.slice(offset, offset + `${id} 0 obj`.length)).toBe(`${id} 0 obj`);
  }
}

const SAMPLE_RECIPE: RecipePdfData = {
  title: "Bolo de Cenoura",
  description: "Um bolo **fofinho** com cobertura de [chocolate](https://example.com).",
  author: "Vovó Maria",
  mealType: "Sobremesa",
  cookTime: "50 min",
  servings: "12",
  sourceUrl: "https://example.com/bolo-de-cenoura",
  ingredients: [
    "3 cenouras médias picadas",
    "2 xícaras de açúcar",
    "1/2 xícara de óleo",
    "3 ovos",
    "2½ xícaras de farinha de trigo",
    "1 colher de sopa de fermento em pó",
  ],
  ingredientGroups: ["Massa", "Massa", "Massa", "Massa", "Massa", "Massa"],
  instructions: [
    "Pré-aqueça o forno a 180°C e unte uma forma.",
    "Bata no liquidificador as cenouras, o açúcar, o óleo e os ovos.",
    "Misture a farinha e o fermento delicadamente e asse por 40 minutos.",
  ],
  instructionGroups: ["Preparo", "Preparo", "Preparo"],
  notes: ["Sirva com calda quente de chocolate meio amargo."],
  nutrition: {
    calories: 320,
    protein: 5,
    carbs: 48,
    fat: 12,
  },
};

describe("recipePdf utilities", () => {
  it("strips markdown links, wikilinks, and formatting", () => {
    expect(
      stripMarkdownForPdf(
        "Use **fresh** [[Herbs/Basil|basil]] and [olive oil](https://example.com) with `salt`.",
      ),
    ).toBe("Use fresh basil and olive oil with salt.");
  });

  it("encodes Portuguese accented characters and punctuation in WinAnsi octal", () => {
    const encoded = encodePdfString("Açúcar, porções (1½ xícara) – 180°C");
    expect(encoded).toContain("\\347"); // ç
    expect(encoded).toContain("\\372"); // ú
    expect(encoded).toContain("\\365"); // õ
    expect(encoded).toContain("\\275"); // ½
    expect(encoded).toContain("\\226"); // –
    expect(encoded).toContain("\\260"); // °
    expect(encoded).toContain("\\(1"); // escaped paren
    // Pure 7-bit ASCII output in PDF stream
    for (let i = 0; i < encoded.length; i++) {
      expect(encoded.charCodeAt(i)).toBeLessThan(128);
    }
  });

  it("transliterates non-WinAnsi kitchen fractions cleanly", () => {
    expect(encodePdfString("⅓ cup + ⅔ cup")).toBe("(1/3 cup + 2/3 cup)");
  });

  it("wraps long paragraphs to fit the column width", () => {
    const lines = wrapText(
      "Misturar todos os ingredientes secos em uma tigela grande antes de adicionar os líquidos lentamente.",
      180,
      10,
    );
    expect(lines.length).toBeGreaterThan(2);
    expect(lines.join(" ")).toContain("ingredientes secos");
  });

  it("parses dimensions and components from JPEG bytes", () => {
    const jpeg = makeMinimalJpeg(640, 480, 3);
    expect(parseJpegInfo(jpeg)).toEqual({ width: 640, height: 480, components: 3 });
    expect(parseJpegInfo(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBeNull();
    // CMYK (4 components) is rejected
    expect(parseJpegInfo(makeMinimalJpeg(100, 100, 4))).toBeNull();
  });
});

describe("buildRecipePdf", () => {
  afterEach(() => setLocale("en"));

  it("builds a spec-valid PDF 1.4 with localized PT-BR labels and clickable source link", () => {
    const bytes = buildRecipePdf(SAMPLE_RECIPE, {
      locale: "pt-BR",
      includeNotes: true,
      includeNutrition: true,
    });
    assertValidXref(bytes);

    const text = pdfText(bytes);
    expect(text).toContain("Bolo de Cenoura");
    expect(text).toContain(encodePdfString("Visão geral"));
    expect(text).toContain("(Ingredientes)");
    expect(text).toContain("(Modo de preparo)");
    expect(text).toContain("(Notas)");
    expect(text).toContain(encodePdfString("Página 1 de 1"));
    expect(text).toContain("/Subtype /Link");
    expect(text).toContain("/URI (https://example.com/bolo-de-cenoura)");
    expect(text).toContain("320 kcal");
  });

  it("builds an English PDF with US Letter dimensions and omits optional sections when disabled", () => {
    const bytes = buildRecipePdf(SAMPLE_RECIPE, {
      locale: "en",
      pageSize: "letter",
      includeNotes: false,
      includeNutrition: false,
    });
    assertValidXref(bytes);

    const text = pdfText(bytes);
    expect(text).toContain("/MediaBox [0 0 612 792]");
    expect(text).toContain("(At a Glance)");
    expect(text).toContain("(Ingredients)");
    expect(text).toContain("(Instructions)");
    expect(text).toContain("(Page 1 of 1)");
    expect(text).not.toContain("(Notes)");
    expect(text).not.toContain("320 cal");
  });

  it("embeds a JPEG photo XObject when includePhoto is true", () => {
    const jpeg = makeMinimalJpeg(800, 600, 3);
    const withPhoto = buildRecipePdf(
      { ...SAMPLE_RECIPE, photo: { jpeg, width: 800, height: 600, components: 3 } },
      { includePhoto: true },
    );
    assertValidXref(withPhoto);
    const withText = pdfText(withPhoto);
    expect(withText).toContain("/Subtype /Image");
    expect(withText).toContain("/Filter /DCTDecode");
    expect(withText).toContain("/Width 800 /Height 600");
    expect(withText).toContain("/Im1 Do");

    const withoutPhoto = buildRecipePdf(
      { ...SAMPLE_RECIPE, photo: { jpeg, width: 800, height: 600, components: 3 } },
      { includePhoto: false },
    );
    assertValidXref(withoutPhoto);
    expect(pdfText(withoutPhoto)).not.toContain("/Subtype /Image");
  });

  it("paginates long recipes cleanly across multiple pages", () => {
    const longRecipe: RecipePdfData = {
      title: "Multi-Page Feast",
      ingredients: Array.from({ length: 35 }, (_, i) => `${i + 1} cup ingredient number ${i + 1}`),
      instructions: Array.from(
        { length: 25 },
        (_, i) =>
          `Step ${i + 1}: Prepare the mixture carefully, stirring continuously for several minutes until smooth and fragrant.`,
      ),
    };
    const bytes = buildRecipePdf(longRecipe, { locale: "en" });
    assertValidXref(bytes);

    const text = pdfText(bytes);
    expect(text).toMatch(/\/Type \/Pages \/Count [2-9]/);
    expect(text).toContain("(Page 1 of ");
    expect(text).toContain("(Page 2 of ");
  });
});

describe("plugin PDF export integration", () => {
  beforeEach(() => {
    resetObsidianStub();
    setLocale("pt-BR");
  });

  afterEach(() => setLocale("en"));

  it("prepares scaled PDF data from a Portuguese markdown note and saves PDF to vault", async () => {
    const vault = new FakeVault();
    const plugin = makePlugin({ folder: "Receitas" });
    const app = makeFakeApp(vault);
    plugin.app = app as any;

    const note = [
      "---",
      "cssclasses: recipe-note",
      "tags:",
      "- recipe",
      "cook_time: 40 min",
      "servings: 4",
      "author: Chef Ana",
      "---",
      "",
      "# Pão de Queijo",
      "",
      "Receita mineira tradicional.",
      "",
      "### Ingredientes",
      "",
      "- [ ] 2 cups polvilho azedo",
      "- [ ] 1 cup queijo minas ralado",
      "",
      "### Modo de preparo",
      "",
      "- Misture tudo e asse até dourar.",
      "",
      "## Notas",
      "- Fica ótimo quentinho.",
      "",
    ].join("\n");

    const file = (await vault.seed(
      "Receitas/Pão de Queijo.md",
      note,
    )) as unknown as TFile;
    plugin.setRecipeScale(file, 2);

    const prepared = await plugin.prepareRecipePdfData(file);
    expect(prepared).not.toBeNull();
    expect(prepared!.data.title).toBe("Pão de Queijo");
    expect(prepared!.data.description).toBe("Receita mineira tradicional.");
    expect(prepared!.data.scale).toBe(2);
    expect(prepared!.data.ingredients).toEqual([
      "4 cups polvilho azedo",
      "2 cups queijo minas ralado",
    ]);
    expect(prepared!.data.instructions).toEqual([
      "Misture tudo e asse até dourar.",
    ]);
    expect(prepared!.data.notes).toEqual(["Fica ótimo quentinho."]);

    const pdf = buildRecipePdf(prepared!.data, { locale: "pt-BR" });
    assertValidXref(pdf);

    const savedPath = await plugin.savePdfToVault(file, pdf);
    expect(savedPath).toBe("Receitas/Pão de Queijo.pdf");
    const stored = vault.binary("Receitas/Pão de Queijo.pdf");
    expect(stored).toBeDefined();
    expect(new Uint8Array(stored!).slice(0, 8)).toEqual(pdf.slice(0, 8));
    expect(app.workspace.openedFiles.map((f) => f.path)).toEqual([
      "Receitas/Pão de Queijo.pdf",
    ]);
  });

  it("prepares PDF data from a Cooklang file", async () => {
    const vault = new FakeVault();
    const plugin = makePlugin({ folder: "Recipes" });
    plugin.app = makeFakeApp(vault) as any;

    const cook = [
      "---",
      "title: Quick Pasta",
      "servings: 2",
      "time required: 15 min",
      "---",
      "",
      "Boil @pasta{200%g} in salted water.",
      "",
      "Toss with @olive oil{2%tbsp} and serve.",
    ].join("\n");

    const file = (await vault.seed(
      "Recipes/Quick Pasta.cook",
      cook,
    )) as unknown as TFile;
    const prepared = await plugin.prepareRecipePdfData(file);
    expect(prepared).not.toBeNull();
    expect(prepared!.data.title).toBe("Quick Pasta");
    expect(prepared!.data.ingredients).toHaveLength(2);
    expect(prepared!.data.instructions).toHaveLength(2);
  });
});
