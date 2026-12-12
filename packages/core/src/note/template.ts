import dateFormat from "dateformat";
// A default import, not `* as`. handlebars is CommonJS, and under plain Node
// ESM the namespace object doesn't carry `create`. Bundlers work either way.
import Handlebars from "handlebars";

import { formatIsoDuration, formatPhotoValue } from "./frontmatter";
import { firstYield } from "../nutrition";

/* ---------------------------- DEFAULT TEMPLATE ---------------------------- */
// Fields the plugin needs (cssclasses, cook_time, the photo) are backfilled by
// `ensureRequiredRecipeFrontmatter`, so a saved template never has to be reset
// when this one gains one.
//
// The front matter placeholders are quoted so the template is plain YAML. A
// bare `{{author}}` is a YAML flow mapping, and Obsidian's Properties panel
// rewrites it into a nested key the first time someone edits the template
// file there (#47). `servings` stays bare so it lands as a number;
// `repairTemplateFrontmatter` covers it.

export const DEFAULT_TEMPLATE = `---
cssclasses: recipe-note
tags: 
- recipe 
date_added: "{{magicTime}}"
created: "{{datePublished}}"
meal_type: "{{recipeCategory}}"
author: "{{author}}"
cook_time: "{{magicTime totalTime}}"
servings: {{servings recipeYield}}
url: "{{url}}"
photo: "{{photoFrontmatter image}}"
times_made: 0
last_made:
---

# [{{{name}}}]({{url}})

{{#if image}}
![{{{name}}}]({{imageLink image}})

{{/if}}

{{#if description}}
{{{description}}}

{{/if}}

> [!recipe-meta] At a Glance
{{#if recipeCategory}}> **Meal type**: {{recipeCategory}}
{{/if}}{{#if totalTime}}> **Cook time**: {{magicTime totalTime}}
{{/if}}{{#if author}}> **Author**: {{author}}
{{/if}}{{#if url}}> **Source**: [Open recipe]({{url}})
{{/if}}

### Ingredients

{{#each recipeIngredient}}
- [ ] {{{this}}}
{{/each}}

### Instructions

{{#each recipeInstructions}}
{{#if this.itemListElement}}
#### {{{this.name}}}
{{#each this.itemListElement}}
- {{{this.text}}}
{{/each}}
{{else if this.text}}
- {{{this.text}}}
{{else}}
- {{{this}}}
{{/if}}
{{/each}}

-----

## Notes
{{#if recipeNotes}}
{{#each recipeNotes}}
- {{{this}}}
{{/each}}
{{/if}}
`;

/**
 * Templates saved before the body image went through `imageLink` still have
 * the raw `({{image}})` destination. Swapping just that token fixes their
 * links without clobbering anything else the user customized.
 */
export function migrateImageLink(template: string): string {
  return template.split("]({{image}})").join("]({{imageLink image}})");
}

/**
 * Put back the placeholders a YAML round trip took out of a template's front
 * matter.
 *
 * A bare `key: {{author}}` is valid YAML: a flow mapping inside a flow
 * mapping. So when Obsidian's Properties panel (or any plugin that rewrites
 * front matter) saves the template file, it comes back as
 *
 *     key:
 *       "{ author }":
 *
 * which Handlebars no longer sees, and every import after that writes the
 * braces out as they are (#47). This turns those pairs back into
 * `key: {{author}}`. Anything else in the template is left alone.
 */
export function repairTemplateFrontmatter(template: string): string {
  if (!template.startsWith("---")) return template;
  const end = template.indexOf("\n---", 3);
  if (end === -1) return template;

  const head = template.slice(0, end);
  const repaired = head
    .replace(MANGLED_VALUE, (_m, key: string, dq?: string, sq?: string) => {
      return `${key}: ${restorePlaceholder(dq, sq)}`;
    })
    .replace(MANGLED_ITEM, (_m, dash: string, dq?: string, sq?: string) => {
      return `${dash}${restorePlaceholder(dq, sq)}`;
    });
  return repaired === head ? template : repaired + template.slice(end);
}

/**
 * Quote the bare `key: {{placeholder}}` values in a template's front matter,
 * so the template is plain YAML. Obsidian's Properties panel shows a bare one
 * as an object, and saves it that way on the next edit (#47). For a template
 * that is about to become a note in the vault.
 *
 * `servings` stays bare so it lands as a number, same as `DEFAULT_TEMPLATE`.
 * A `{{{raw}}}` value is left alone too: its text isn't escaped, so a quote
 * in it would break the YAML string.
 */
export function quoteTemplatePlaceholders(template: string): string {
  if (!template.startsWith("---")) return template;
  const end = template.indexOf("\n---", 3);
  if (end === -1) return template;

  const head = template.slice(0, end);
  const quoted = head.replace(
    /^([ \t]*[^\s:#-][^:\n]*:[ \t]+)(\{\{(?!\{)[^{}\n]*\}\})[ \t]*(?=\r?$)/gm,
    (line: string, key: string, placeholder: string) => {
      if (/^\{\{\s*servings\b/.test(placeholder)) return line;
      if (!placeholder.includes('"')) return `${key}"${placeholder}"`;
      if (!placeholder.includes("'")) return `${key}'${placeholder}'`;
      return line;
    },
  );
  return quoted === head ? template : quoted + template.slice(end);
}

// The key a serializer writes for a flow mapping: `"{ author }"`, or single
// quoted when the placeholder has a double quote in it.
const MANGLED_KEY = String.raw`(?:"\{ ((?:[^"\\\n]|\\.)*?) \}"|'\{ ((?:[^'\n]|'')*?) \}')`;
const MANGLED_TAIL = String.raw`:(?:[ \t]+(?:null|~))?[ \t]*(?=\r?$)`;
const MANGLED_VALUE = new RegExp(
  String.raw`^([ \t]*[^\s:#-][^:\n]*):[ \t]*\r?\n[ \t]+${MANGLED_KEY}${MANGLED_TAIL}`,
  "gm",
);
const MANGLED_ITEM = new RegExp(
  String.raw`^([ \t]*-[ \t]+)${MANGLED_KEY}${MANGLED_TAIL}`,
  "gm",
);

function restorePlaceholder(dq?: string, sq?: string): string {
  const inner =
    dq !== undefined
      ? dq.replace(/\\(.)/g, "$1")
      : (sq ?? "").replace(/''/g, "'");
  // `{{{name}}}` nests one level deeper and comes back as `? { name }`.
  const triple = inner.match(/^\? \{ (.*) \}$/);
  return triple ? `{{{${triple[1]}}}}` : `{{${inner}}}`;
}

/**
 * Formats an image path/URL as a Markdown link destination. A Markdown link
 * ends at the first space, so a local path like `90 Anlagen/pie.jpg` has to be
 * percent-encoded (Obsidian decodes it back). `(`, `)` and `'` are encoded
 * too: the parens would close the link early, and Handlebars would otherwise
 * HTML-escape the quote. Remote URLs pass through unchanged.
 */
export function formatImageLink(imgPath: string): string {
  if (imgPath.startsWith("http://") || imgPath.startsWith("https://")) {
    return imgPath;
  }
  return imgPath
    .split("/")
    .map((segment) =>
      encodeURIComponent(segment).replace(
        /[()']/g,
        (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
      ),
    )
    .join("/");
}

export type RecipeRenderer = (data: object) => string;

export interface RendererOptions {
  /** How `photoFrontmatter` writes an image path. Defaults to wikilink-or-URL. */
  formatPhoto?: (imgPath: string) => string;
}

/**
 * Compile a recipe template with the `splitTags`, `photoFrontmatter`, and
 * `magicTime` helpers registered on a private Handlebars environment. The
 * global Handlebars is never touched, so two renderers with different photo
 * formatting can coexist.
 */
export function createRecipeRenderer(
  template: string,
  opts: RendererOptions = {},
): RecipeRenderer {
  const formatPhoto = opts.formatPhoto ?? formatPhotoValue;
  const hb = Handlebars.create();

  hb.registerHelper("splitTags", function (tags: unknown) {
    if (!tags || typeof tags != "string") {
      return "";
    }
    const tagsArray = tags.split(",");
    let tagString = "";
    for (const tag of tagsArray) {
      tagString += "- " + tag.trim() + "\n";
    }
    return tagString;
  });

  hb.registerHelper("photoFrontmatter", function (imgPath: unknown) {
    if (typeof imgPath !== "string" || !imgPath) return "";
    // The template wraps this in a YAML double-quoted string, so escape for
    // YAML instead of letting Handlebars HTML-escape it. Otherwise a saved
    // `Mom's-Pie.jpg` lands as `[[Mom&#x27;s-Pie.jpg]]` and never resolves.
    const yamlSafe = formatPhoto(imgPath)
      .replace(/\\/g, "\\\\")
      .replace(/"/g, '\\"');
    return new hb.SafeString(yamlSafe);
  });

  // Pages give a yield as "4", 4, or ["4", "4 servings"]. The first is
  // enough, and it's what scaling reads the servings from.
  hb.registerHelper("servings", (recipeYield: unknown) =>
    firstYield(recipeYield),
  );

  hb.registerHelper("imageLink", function (imgPath: unknown) {
    if (typeof imgPath !== "string" || !imgPath) return "";
    return formatImageLink(imgPath);
  });

  hb.registerHelper("magicTime", function (arg1: unknown, arg2: unknown) {
    if (typeof arg1 === "undefined") {
      return "";
    }
    if (arguments.length === 1) {
      return dateFormat(new Date(), "yyyy-mm-dd HH:MM");
    }
    const value =
      typeof arg1 === "string" || typeof arg1 === "number" ? String(arg1) : "";
    if (arguments.length === 2) {
      if (!isNaN(Date.parse(value))) {
        return dateFormat(new Date(value), "yyyy-mm-dd HH:MM");
      }
      if (value.trim().startsWith("PT")) {
        // Trimmed: inside the template's quotes a trailing space would stick.
        return formatIsoDuration(value).trim();
      }
      try {
        return dateFormat(new Date(), value);
      } catch {
        return "";
      }
    } else if (arguments.length === 3) {
      const mask = typeof arg2 === "string" ? arg2 : String(arg2);
      if (!isNaN(Date.parse(value))) {
        return dateFormat(new Date(value), mask);
      }
      return "Error in template or source";
    } else {
      return "Error in template";
    }
  });

  return hb.compile(template);
}
