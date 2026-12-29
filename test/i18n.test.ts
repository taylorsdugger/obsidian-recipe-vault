import { afterEach, describe, expect, it } from "vitest";
import {
  getLocale,
  LOCALES,
  localeName,
  resolveLocale,
  setLocale,
  SUPPORTED_LOCALES,
  t,
  type TranslationKey,
} from "../src/i18n";
import { en } from "../src/i18n/locales/en";
import { ptBR } from "../src/i18n/locales/pt-BR";

function placeholders(template: string): string[] {
  return [...template.matchAll(/\{(\w+)\}/g)]
    .map((m) => m[1])
    .sort();
}

describe("i18n", () => {
  afterEach(() => {
    setLocale("en");
  });

  it("resolves exact, normalized, primary-subtag, and fallback locales", () => {
    expect(resolveLocale("en")).toBe("en");
    expect(resolveLocale("en-US")).toBe("en");
    expect(resolveLocale("pt-BR")).toBe("pt-BR");
    expect(resolveLocale("pt-br")).toBe("pt-BR");
    expect(resolveLocale("pt_BR")).toBe("pt-BR");
    expect(resolveLocale("pt")).toBe("pt-BR");
    expect(resolveLocale("pt-PT")).toBe("pt-BR");
    expect(resolveLocale("ja")).toBe("en");
    expect(resolveLocale("")).toBe("en");
    expect(resolveLocale(undefined)).toBe("en");
  });

  it("switches active locale and interpolates placeholders", () => {
    expect(setLocale("pt-BR")).toBe("pt-BR");
    expect(getLocale()).toBe("pt-BR");
    expect(localeName("pt-BR")).toBe("Português (Brasil)");
    expect(t("recipe.exportPdf")).toBe("Exportar PDF");
    expect(t("cook.stepOfTotal", { current: 2, total: 5 })).toBe(
      "Passo 2 de 5",
    );

    expect(setLocale("en")).toBe("en");
    expect(t("recipe.exportPdf")).toBe("Export PDF");
    expect(t("cook.stepOfTotal", { current: 2, total: 5 })).toBe("Step 2 of 5");
  });

  it("supports explicit locale override without changing active locale", () => {
    setLocale("en");
    expect(t("recipe.ingredients", undefined, "pt-BR")).toBe("Ingredientes");
    expect(getLocale()).toBe("en");
  });

  it("keeps complete key and placeholder parity between en and pt-BR", () => {
    const enKeys = Object.keys(en).sort() as TranslationKey[];
    const ptKeys = Object.keys(ptBR).sort() as TranslationKey[];
    expect(ptKeys).toEqual(enKeys);

    for (const key of enKeys) {
      expect(ptBR[key].trim().length, `empty pt-BR key: ${key}`).toBeGreaterThan(
        0,
      );
      expect(
        placeholders(ptBR[key]),
        `placeholder mismatch for key: ${key}`,
      ).toEqual(placeholders(en[key]));
    }
  });

  it("registers every supported locale consistently", () => {
    expect(SUPPORTED_LOCALES.map((l) => l.code)).toEqual(Object.keys(LOCALES));
    for (const loc of SUPPORTED_LOCALES) {
      expect(loc.name.length).toBeGreaterThan(0);
    }
  });
});
