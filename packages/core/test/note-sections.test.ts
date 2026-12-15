import { describe, expect, it } from "vitest";

import {
  ensureRecipeNotesSection,
  ensureRequiredRecipeFrontmatter,
  findMarkdownSection,
  formatIsoDuration,
  formatPhotoValue,
  ingredientsFromBody,
  isRecipeNotesSectionEmpty,
  parseRecipeSections,
  parseSectionItems,
  parseSectionList,
  replaceRecipeSections,
} from "../src";

const NOTE = [
  "---",
  "cssclasses: recipe-note",
  "---",
  "",
  "# Soup",
  "",
  "### Ingredients",
  "",
  "- [ ] 2 cups stock",
  "- [x] 1 onion, diced",
  "",
  "### Instructions",
  "",
  "- Simmer.",
  "2. Serve.",
  "",
  "## Notes",
  "",
].join("\n");

describe("parseSectionList", () => {
  it("drops the horizontal rule the default template puts before Notes", () => {
    const body = ["- Simmer.", "", "-----", ""].join("\n");
    expect(parseSectionList(body, false)).toEqual(["Simmer."]);
  });

  it("drops every thematic break form", () => {
    const body = ["---", "***", "___", "- - -", "- Real step."].join("\n");
    expect(parseSectionList(body, false)).toEqual(["Real step."]);
  });

  it("keeps a list item that only looks like a rule", () => {
    // Mixed characters are a list item in CommonMark, not a break.
    expect(parseSectionList("- * -", false)).toEqual(["* -"]);
  });
});

describe("parseSectionItems", () => {
  it("puts each line under the sub-heading above it", () => {
    const body = [
      "- Wash.",
      "#### Preparation",
      "- Chop.",
      "#### Cook ##",
      "1. Fry.",
      "2. Serve.",
    ].join("\n");
    expect(parseSectionItems(body, false)).toEqual({
      items: ["Wash.", "Chop.", "Fry.", "Serve."],
      groups: ["", "Preparation", "Cook", "Cook"],
    });
  });

  it("keeps a # that's part of the heading's name", () => {
    expect(parseSectionItems("#### C#\n- Play.", false).groups).toEqual(["C#"]);
  });

  it("reads a heading made to backtrack quickly", () => {
    // An imported section name lands in a #### line. The regex this replaced
    // took 11 seconds on this shape at 4,000 of each.
    const run = 4_000;
    const name = `${" ".repeat(run)}${"#".repeat(run)}${" ".repeat(run)}x`;
    const body = `#### ${name}\n- Step.`;
    const started = Date.now();
    expect(parseSectionItems(body, false).groups).toEqual([name.trim()]);
    expect(Date.now() - started).toBeLessThan(500);
  });

  it("leaves sub-headings out of the plain list", () => {
    const body = "#### For the sauce\n- [ ] 1 tomato";
    expect(parseSectionList(body, true)).toEqual(["1 tomato"]);
  });
});

describe("findMarkdownSection", () => {
  it("finds a heading at any level, case-insensitively", () => {
    const range = findMarkdownSection(NOTE, "ingredients");
    expect(range).not.toBeNull();
    expect(NOTE.slice(range!.bodyStart, range!.bodyEnd)).toContain(
      "2 cups stock",
    );
  });

  it("stops the body at the next heading at the same level", () => {
    const range = findMarkdownSection(NOTE, "Ingredients")!;
    expect(NOTE.slice(range.bodyStart, range.bodyEnd)).not.toContain(
      "Instructions",
    );
  });

  it("keeps a deeper heading in the body", () => {
    const note = "### Instructions\n#### Prep\n- Chop.\n## Notes\n- Good.";
    const range = findMarkdownSection(note, "Instructions")!;
    expect(note.slice(range.bodyStart, range.bodyEnd)).toBe(
      "\n#### Prep\n- Chop.",
    );
  });

  it("still ends at a deeper heading named like a recipe section", () => {
    const note = "## Ingredients\n- [ ] 1 egg\n### Instructions\n- Fry.";
    const range = findMarkdownSection(note, "Ingredients")!;
    expect(note.slice(range.bodyStart, range.bodyEnd)).toBe("\n- [ ] 1 egg");
  });

  it("finds the end of a section in a CRLF note", () => {
    const note = "### Instructions\r\n- Fry.\r\n### Notes\r\n- Good.";
    const range = findMarkdownSection(note, "Instructions")!;
    expect(note.slice(range.bodyStart, range.bodyEnd)).not.toContain("Good");
  });

  it("returns null when the heading is missing", () => {
    expect(findMarkdownSection(NOTE, "Equipment")).toBeNull();
  });

  it("escapes regex characters in the title", () => {
    expect(
      findMarkdownSection("## What (else)?\nbody", "What (else)?"),
    ).not.toBeNull();
  });
});

describe("parseSectionList", () => {
  it("strips checkboxes from ingredient lines", () => {
    expect(
      parseSectionList("- [ ] flour\n- [x] sugar\n- salt\n\n", true),
    ).toEqual(["flour", "sugar", "salt"]);
  });

  it("strips bullets and numbers from instruction lines", () => {
    expect(parseSectionList("- Mix.\n* Bake.\n3. Cool.", false)).toEqual([
      "Mix.",
      "Bake.",
      "Cool.",
    ]);
  });
});

describe("parseRecipeSections / replaceRecipeSections", () => {
  it("reads both sections", () => {
    const parsed = parseRecipeSections(NOTE)!;
    expect(parsed.recipeIngredient).toEqual(["2 cups stock", "1 onion, diced"]);
    expect(parsed.recipeInstructions).toEqual(["Simmer.", "Serve."]);
  });

  it("returns null when a section is missing", () => {
    expect(parseRecipeSections("### Ingredients\n- x")).toBeNull();
  });

  it("rewrites both bodies and leaves the rest alone", () => {
    const next = replaceRecipeSections(NOTE, ["3 cups stock"], ["Boil."]);
    expect(next).toContain("- [ ] 3 cups stock");
    expect(next).toContain("- Boil.");
    expect(next).not.toContain("onion");
    expect(next).toContain("# Soup");
    expect(next).toContain("## Notes");
    expect(parseRecipeSections(next)).toMatchObject({
      recipeIngredient: ["3 cups stock"],
      recipeInstructions: ["Boil."],
    });
  });

  it("throws when a section is missing", () => {
    expect(() => replaceRecipeSections("# Nope", [], [])).toThrow(
      /Ingredients and Instructions/,
    );
  });
});

describe("ingredientsFromBody", () => {
  it("returns the ingredient lines, or nothing without the section", () => {
    expect(ingredientsFromBody(NOTE)).toEqual([
      "2 cups stock",
      "1 onion, diced",
    ]);
    expect(ingredientsFromBody("# Soup")).toEqual([]);
  });
});

describe("formatPhotoValue / formatIsoDuration", () => {
  it("wikilinks local paths and passes URLs through", () => {
    expect(formatPhotoValue("img/soup.jpg")).toBe("[[img/soup.jpg]]");
    expect(formatPhotoValue("https://x.test/a.jpg")).toBe(
      "https://x.test/a.jpg",
    );
  });

  it("formats ISO durations and leaves other strings alone", () => {
    expect(formatIsoDuration("PT1H30M")).toBe("1h 30m ");
    expect(formatIsoDuration("45 minutes")).toBe("45 minutes");
  });
});

describe("ensureRequiredRecipeFrontmatter", () => {
  it("adds missing keys to existing frontmatter", () => {
    const md = "---\ntags:\n- recipe\n---\n\n# Soup\n";
    const out = ensureRequiredRecipeFrontmatter(md, {
      cookTime: "PT20M",
      image: "https://x.test/a.jpg",
    });
    expect(out).toBe(
      '---\ntags:\n- recipe\ncssclasses: recipe-note\ncook_time: 20m \nphoto: "https://x.test/a.jpg"\n---\n\n# Soup\n',
    );
  });

  it("returns the note unchanged when every key is present", () => {
    const md =
      '---\ncssclasses: recipe-note\ncook_time: 5m\nphoto: ""\n---\n# Soup\n';
    expect(ensureRequiredRecipeFrontmatter(md, {})).toBe(md);
  });

  it("prepends a frontmatter block when there is none", () => {
    expect(ensureRequiredRecipeFrontmatter("# Soup\n", {})).toBe(
      '---\ncssclasses: recipe-note\ncook_time: \nphoto: ""\n---\n\n# Soup\n',
    );
  });

  it("uses the injected photo formatter and escapes quotes", () => {
    const out = ensureRequiredRecipeFrontmatter(
      "# Soup\n",
      { image: 'a"b.jpg' },
      { formatPhoto: (p) => `url:${p}` },
    );
    expect(out).toContain('photo: "url:a\\"b.jpg"');
  });

  // #24: a template that keeps its photo under its own key shouldn't also
  // get a `photo:` line.
  it("uses the configured photo property instead of adding photo", () => {
    const md =
      '---\ncssclasses: recipe-note\ncook_time: 5m\nimage_url: "https://x.test/a.jpg"\n---\n# Soup\n';
    expect(
      ensureRequiredRecipeFrontmatter(
        md,
        { image: "https://x.test/a.jpg" },
        { photoProperty: "image_url" },
      ),
    ).toBe(md);

    const out = ensureRequiredRecipeFrontmatter(
      "# Soup\n",
      { image: "https://x.test/a.jpg" },
      { photoProperty: "image_url" },
    );
    expect(out).toContain('image_url: "https://x.test/a.jpg"');
    expect(out).not.toMatch(/^photo:/m);
  });

  it("falls back to photo for a blank or unusable property name", () => {
    for (const photoProperty of ["", "  ", "my photo", "a:b"]) {
      expect(
        ensureRequiredRecipeFrontmatter("# Soup\n", {}, { photoProperty }),
      ).toContain('photo: ""');
    }
  });
});

describe("notes section", () => {
  it("reports an empty or missing Notes section", () => {
    expect(isRecipeNotesSectionEmpty(NOTE)).toBe(true);
    expect(isRecipeNotesSectionEmpty("# Soup")).toBe(true);
    expect(isRecipeNotesSectionEmpty("## Notes\n\n- tip\n")).toBe(false);
  });

  // The heading match consumes the newline after `## Notes`, so filling adds
  // two more and an extra blank line lands above the notes. Pinned as the
  // behaviour the plugin has always had; fix on both sides if it changes.
  it("fills an empty Notes section", () => {
    const out = ensureRecipeNotesSection(NOTE, ["Freeze well."]);
    expect(out.endsWith("## Notes\n\n\n- Freeze well.\n")).toBe(true);
  });

  it("appends a Notes section when the heading is missing", () => {
    expect(ensureRecipeNotesSection("# Soup\n", ["a", "b"])).toBe(
      "# Soup\n\n## Notes\n\n- a\n- b\n",
    );
  });

  it("leaves a non-empty section and empty input alone", () => {
    const md = "## Notes\n\n- keep\n";
    expect(ensureRecipeNotesSection(md, ["new"])).toBe(md);
    expect(ensureRecipeNotesSection(NOTE, [])).toBe(NOTE);
  });

  it("keeps a following section when filling", () => {
    const md = "## Notes\n\n## Source\n\nx\n";
    expect(ensureRecipeNotesSection(md, ["tip"])).toBe(
      "## Notes\n\n\n- tip\n\n## Source\n\nx\n",
    );
  });
});
