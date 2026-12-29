/** Character offsets of one `# Heading` section inside a markdown note. */
export interface MarkdownSectionRange {
  headingEnd: number;
  bodyStart: number;
  bodyEnd: number;
}

export interface ParsedRecipeSections {
  recipeIngredient: string[];
  recipeInstructions: string[];
  /**
   * The sub-heading each ingredient sits under ("For the sauce"), or "" for
   * none. Same length and order as `recipeIngredient`.
   */
  ingredientGroups: string[];
  /**
   * The sub-heading each step sits under ("Preparation"), or "" for none.
   * Same length and order as `recipeInstructions`.
   */
  instructionGroups: string[];
  ingredientRange: MarkdownSectionRange;
  instructionRange: MarkdownSectionRange;
}

/**
 * The recipe's own section names. A heading with one of these names always
 * starts a new section, even when it's nested deeper than the one before it.
 */
const RECIPE_SECTION_NAME =
  /^(ingredients?|ingredientes?|instructions|instru[çc][õo]es|modo\s+de\s+preparo|notes?|notas?|observa[çc][õo]es)$/i;

/**
 * A heading line's level and text: `#### Preparation ##` is 4, "Preparation".
 *
 * Scanned by hand rather than with one regex. The obvious regex has
 * overlapping quantifiers around the optional closing `#`s and backtracks
 * badly on a long run of spaces, and heading text can come from an imported
 * page's section name.
 */
function headingOf(line: string): { level: number; text: string } | null {
  let level = 0;
  while (line[level] === "#") level++;
  if (level < 1 || level > 6) return null;
  if (line[level] !== " " && line[level] !== "\t") return null;

  let text = line.slice(level).trim();
  // A closing run of `#`s only counts when a space comes before it, so
  // `#### C#` keeps its name.
  let end = text.length;
  while (end > 0 && text[end - 1] === "#") end--;
  if (end === 0 || text[end - 1] === " " || text[end - 1] === "\t") {
    text = text.slice(0, end).trim();
  }
  return { level, text };
}

/**
 * Locate a section by heading text at any level (`#` to `######`). The body
 * runs from the end of the heading line to the next heading at the same level
 * or higher, or the end of the note. A deeper heading is a sub-heading and
 * stays in the body, so `#### Preparation` under `### Instructions` groups
 * steps instead of ending them. The one exception is a deeper heading named
 * like a recipe section, which still ends it.
 */
export function findMarkdownSection(
  markdown: string,
  sectionTitle: string,
): MarkdownSectionRange | null {
  const escapedTitle = sectionTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const headingRegex = new RegExp(`^(#{1,6})\\s+${escapedTitle}\\s*$`, "im");
  const headingMatch = headingRegex.exec(markdown);
  if (!headingMatch || headingMatch.index === undefined) {
    return null;
  }

  const level = headingMatch[1].length;
  const headingStart = headingMatch.index;
  const headingEnd = headingStart + headingMatch[0].length;

  let bodyEnd = markdown.length;
  let lineStart = markdown.indexOf("\n", headingEnd);
  while (lineStart !== -1) {
    const next = markdown.indexOf("\n", lineStart + 1);
    const line = markdown.slice(lineStart + 1, next === -1 ? undefined : next);
    const heading = headingOf(line.trimEnd());
    if (
      heading &&
      (heading.level <= level || RECIPE_SECTION_NAME.test(heading.text))
    ) {
      bodyEnd = lineStart;
      break;
    }
    lineStart = next;
  }

  return {
    headingEnd,
    bodyStart: headingEnd,
    bodyEnd,
  };
}

/** A markdown thematic break: `---`, `***`, `___`, and their longer forms. */
function isThematicBreak(line: string): boolean {
  return /^([-*_])(\s*\1){2,}$/.test(line);
}

/** A section's lines, and the sub-heading each one sits under. */
export interface SectionItems {
  items: string[];
  /** Same length and order as `items`. "" before any sub-heading. */
  groups: string[];
}

/**
 * Turn a section body into clean lines. Ingredient lines drop the `- [ ]`
 * checkbox; instruction lines drop `-`, `*`, or `1.` list markers.
 *
 * Sub-headings (`#### Preparation`) aren't lines. Each line carries the last
 * one above it in `groups` instead.
 *
 * Horizontal rules are dropped rather than parsed. The default template puts a
 * `-----` between the instructions and `## Notes`, and a section body runs to
 * the next heading, so without this the rule loses its first dash to the
 * list-marker strip and shows up as a final `----` step.
 */
export function parseSectionItems(
  sectionBody: string,
  isIngredients: boolean,
): SectionItems {
  const items: string[] = [];
  const groups: string[] = [];
  let group = "";
  for (const raw of sectionBody.split("\n")) {
    const line = raw.trim();
    if (!line || isThematicBreak(line)) continue;
    const heading = headingOf(line);
    if (heading) {
      group = heading.text;
      continue;
    }
    const item = isIngredients
      ? line
          .replace(/^-\s*\[(?: |x|X)\]\s*/, "")
          .replace(/^-\s*/, "")
          .trim()
      : line
          .replace(/^[-*]\s*/, "")
          .replace(/^\d+\.\s*/, "")
          .trim();
    if (!item) continue;
    items.push(item);
    groups.push(group);
  }
  return { items, groups };
}

/** {@link parseSectionItems} without the groups. */
export function parseSectionList(
  sectionBody: string,
  isIngredients: boolean,
): string[] {
  return parseSectionItems(sectionBody, isIngredients).items;
}

/** Both recipe sections, or null when either heading is missing. */
export function parseRecipeSections(
  markdown: string,
): ParsedRecipeSections | null {
  const ingredientRange = findMarkdownSection(markdown, "Ingredients");
  const instructionRange = findMarkdownSection(markdown, "Instructions");
  if (!ingredientRange || !instructionRange) {
    return null;
  }

  const ingredients = parseSectionItems(
    markdown.slice(ingredientRange.bodyStart, ingredientRange.bodyEnd),
    true,
  );
  const instructions = parseSectionItems(
    markdown.slice(instructionRange.bodyStart, instructionRange.bodyEnd),
    false,
  );

  return {
    recipeIngredient: ingredients.items,
    recipeInstructions: instructions.items,
    ingredientGroups: ingredients.groups,
    instructionGroups: instructions.groups,
    ingredientRange,
    instructionRange,
  };
}

/**
 * Rewrite the Ingredients and Instructions bodies in place, leaving every
 * other part of the note as it was. Throws when either section is missing.
 */
export function replaceRecipeSections(
  markdown: string,
  recipeIngredient: string[],
  recipeInstructions: string[],
): string {
  const parsed = parseRecipeSections(markdown);
  if (!parsed) {
    throw new Error(
      "Could not find both Ingredients and Instructions sections in this note.",
    );
  }

  const ingredientBody = recipeIngredient
    .map((line) => `- [ ] ${line}`)
    .join("\n");
  const instructionBody = recipeInstructions
    .map((line) => `- ${line}`)
    .join("\n");

  const replacements: Array<{ start: number; end: number; value: string }> = [
    {
      start: parsed.ingredientRange.bodyStart,
      end: parsed.ingredientRange.bodyEnd,
      value: `\n\n${ingredientBody}\n`,
    },
    {
      start: parsed.instructionRange.bodyStart,
      end: parsed.instructionRange.bodyEnd,
      value: `\n\n${instructionBody}\n`,
    },
  ].sort((a, b) => b.start - a.start);

  let nextMarkdown = markdown;
  for (const replacement of replacements) {
    nextMarkdown =
      nextMarkdown.slice(0, replacement.start) +
      replacement.value +
      nextMarkdown.slice(replacement.end);
  }

  return nextMarkdown;
}

/** Ingredient lines from a note's Ingredients section, for search indexing. */
export function ingredientsFromBody(markdown: string): string[] {
  const range = findMarkdownSection(markdown, "Ingredients");
  if (!range) return [];
  return parseSectionList(markdown.slice(range.bodyStart, range.bodyEnd), true);
}
