import { App, Modal, Platform, setIcon } from "obsidian";
import {
  describesServing,
  nutritionView,
  servingsOf,
  sourceHost,
  yieldLabel,
  type NutrientKey,
  type Nutrition,
  type NutritionView,
} from "@recipe-vault/core";
import { t, type TranslationKey } from "./i18n";

/** What a strip needs to know about its recipe besides the numbers. */
export interface NutritionContext {
  app: App;
  nutrition: Nutrition;
  /** The yield as written, for "serves 4" and the whole-recipe total. */
  servings: string;
  /** How big a serving is, from the page: "1 of 12 fritters", or "". */
  servingSize: string;
  /** The scale the recipe's being made at, read when the details open. */
  scale: () => number;
  sourceUrl: string;
}

/**
 * The colors protein, carbs and fat get everywhere: the strip's dots, the
 * bar and the rows. Theme variables, so a theme that retunes its palette
 * retunes these too.
 */
const MACRO_COLOR: Record<string, string> = {
  protein: "var(--color-blue)",
  carbs: "var(--color-orange)",
  fat: "var(--color-green)",
};

const NUTRIENT_LABEL_KEYS: Record<NutrientKey, TranslationKey> = {
  calories: "nutrition.calories",
  protein: "nutrition.protein",
  carbs: "nutrition.carbs",
  fat: "nutrition.fat",
  fiber: "nutrition.fiber",
  sugar: "nutrition.sugar",
  sodium: "nutrition.sodium",
};

const SHORT_KEYS: Record<string, TranslationKey> = {
  protein: "nutrition.short.protein",
  carbs: "nutrition.short.carbs",
  fat: "nutrition.short.fat",
};

function nutrientLabel(key: NutrientKey): string {
  return t(NUTRIENT_LABEL_KEYS[key]);
}

function localizedShare(count: number): string {
  if (count === 1) return t("nutrition.share.all");
  if (count === 2) return t("nutrition.share.half");
  if (count === 3) return t("nutrition.share.third");
  if (count === 4) return t("nutrition.share.quarter");
  return Number.isInteger(count) ? `1/${count}` : "";
}

function localizedServingText(
  servings: string,
  factor: number,
  whole: boolean,
  servingSize: string,
): { servingNote: string; perLabel: string } {
  const base = servingsOf(servings);
  const label = yieldLabel(servings, factor);
  if (!whole && describesServing(servingSize)) {
    return {
      servingNote: t("nutrition.servingIs", { size: servingSize }),
      perLabel: t("nutrition.perServingWithDetail", { detail: servingSize }),
    };
  }
  if (base === null || !label) {
    return {
      servingNote: whole ? "" : t("nutrition.unknownServings"),
      perLabel: t("nutrition.perServingLower"),
    };
  }
  const count = base * factor;
  const spelled = label.match(/^(.+?)\s+servings?$/i);
  const bare = label.startsWith("Serves ") || spelled !== null;
  const amount = spelled
    ? spelled[1]
    : bare
      ? label.slice("Serves ".length)
      : label;
  const yields = bare
    ? t("nutrition.servesLower", { amount })
    : t("nutrition.makesLower", { amount });
  if (whole) {
    return {
      servingNote: bare
        ? t("nutrition.wholeServingsNote", { amount })
        : t("nutrition.wholeYieldNote", { amount }),
      perLabel: t("nutrition.perServingWithDetail", { detail: yields }),
    };
  }
  const share = localizedShare(count);
  return {
    servingNote: share
      ? t("nutrition.servingNoteWithShare", { yields, share })
      : t("nutrition.servingNotePlain", { yields }),
    perLabel: t("nutrition.perServingWithDetail", { detail: yields }),
  };
}

/** The one popover that's open, so opening another closes it. */
let openPopover: { button: HTMLElement; close: () => void } | null = null;

/**
 * Calories and the three macros on one line, under the At a Glance callout.
 * Tapping it opens the details: a popover anchored to it on a desktop or
 * tablet, a bottom sheet on a phone. Long labels or short ones by the pane's
 * width, which the css decides.
 */
export function buildNutritionStrip(ctx: NutritionContext): HTMLElement {
  const view = nutritionView(
    ctx.nutrition,
    ctx.servings,
    1,
    false,
    ctx.servingSize,
  );
  const button = createEl("button", {
    cls: "recipe-nutrition",
    attr: {
      type: "button",
      "aria-haspopup": "dialog",
      "aria-expanded": "false",
    },
  });

  if (view.calories) {
    const cal = button.createSpan({ cls: "recipe-nutrition-cal" });
    cal.createEl("b", { text: view.calories });
    cal.appendText(` ${t("nutrition.calUnit")}`);
  }
  for (const row of view.rows.filter((r) => r.isMacro)) {
    const macro = button.createSpan({ cls: "recipe-nutrition-macro" });
    dot(macro, row.key);
    const long = macro.createSpan({ cls: "recipe-nutrition-long" });
    long.createEl("b", { text: row.amount });
    long.appendText(` ${nutrientLabel(row.key).toLowerCase()}`);
    const short = macro.createSpan({ cls: "recipe-nutrition-short" });
    short.createEl("b", { text: row.amount.replace(" ", "") });
    short.appendText(` ${t(SHORT_KEYS[row.key])}`);
  }
  // Only fiber, sugar or sodium: nothing for the line, so it just says what
  // it opens.
  if (!button.hasChildNodes()) {
    button.createSpan({
      cls: "recipe-nutrition-cal",
      text: t("nutrition.title"),
    });
  }
  // One piece with the chevron, so a wrap never leaves it on a line alone.
  const end = button.createSpan({ cls: "recipe-nutrition-end" });
  const { perLabel } = localizedServingText(
    ctx.servings,
    1,
    false,
    ctx.servingSize,
  );
  end.createSpan({
    cls: "recipe-nutrition-per",
    text: perLabel,
  });
  setIcon(
    end.createSpan({ cls: "recipe-nutrition-chevron mod-down" }),
    "chevron-down",
  );
  setIcon(
    end.createSpan({ cls: "recipe-nutrition-chevron mod-right" }),
    "chevron-right",
  );

  button.addEventListener("click", () => {
    if (Platform.isPhone) {
      new NutritionSheet(ctx).open();
      return;
    }
    if (openPopover?.button === button) {
      openPopover.close();
      return;
    }
    new NutritionPopover(button, ctx).open();
  });
  return button;
}

function dot(parent: HTMLElement, key: string): void {
  const el = parent.createSpan({
    cls: "recipe-nutrition-dot",
    attr: { "aria-hidden": "true" },
  });
  if (MACRO_COLOR[key]) el.style.setProperty("--dot-color", MACRO_COLOR[key]);
}

/**
 * The details, the same in the popover and the sheet: the total, the
 * calorie split as a bar, every nutrient with its share, and where the
 * numbers came from. Redraws itself when the switch flips.
 */
function renderDetails(
  parent: HTMLElement,
  ctx: NutritionContext,
  opts: { title: boolean },
): void {
  let whole = false;
  const draw = () => {
    const view = nutritionView(
      ctx.nutrition,
      ctx.servings,
      ctx.scale(),
      whole,
      ctx.servingSize,
    );
    parent.empty();
    if (opts.title || view.canShowWhole) {
      const head = parent.createDiv({ cls: "recipe-nutrition-head" });
      if (opts.title) {
        head.createSpan({
          cls: "recipe-nutrition-title",
          text: t("nutrition.title"),
        });
      }
      if (view.canShowWhole) {
        segmented(head, whole, (next) => {
          whole = next;
          draw();
        });
      }
    }
    if (view.calories) {
      const total = parent.createDiv({ cls: "recipe-nutrition-total" });
      total.createSpan({
        cls: "recipe-nutrition-total-value",
        text: view.calories,
      });
      total.createSpan({
        cls: "recipe-nutrition-total-label",
        text: whole
          ? t("nutrition.caloriesWholeRecipe")
          : t("nutrition.caloriesPerServing"),
      });
    }
    const { servingNote } = localizedServingText(
      ctx.servings,
      ctx.scale(),
      whole && view.canShowWhole,
      ctx.servingSize,
    );
    if (servingNote) {
      parent.createDiv({
        cls: "recipe-nutrition-note",
        text: servingNote,
      });
    }
    drawBar(parent, view);
    const rows = parent.createDiv({ cls: "recipe-nutrition-rows" });
    for (const row of view.rows) {
      const el = rows.createDiv({ cls: "recipe-nutrition-row" });
      if (row.isMacro) dot(el, row.key);
      else el.createSpan({ cls: "recipe-nutrition-dot mod-empty" });
      el.createSpan({
        cls: "recipe-nutrition-row-label",
        text: nutrientLabel(row.key),
      });
      el.createSpan({ cls: "recipe-nutrition-row-amount", text: row.amount });
      el.createSpan({
        cls: "recipe-nutrition-row-percent",
        text: row.percent === null ? "" : `${row.percent}%`,
      });
    }
    const host = sourceHost(ctx.sourceUrl);
    const foot = [
      host ? t("nutrition.fromHost", { host }) : "",
      view.split ? t("nutrition.percentOfCalories") : "",
    ].filter(Boolean);
    if (foot.length > 0) {
      parent.createDiv({
        cls: "recipe-nutrition-foot",
        text: foot.join(" · "),
      });
    }
  };
  draw();
}

function drawBar(parent: HTMLElement, view: NutritionView): void {
  if (!view.split) return;
  const breakdown = view.split
    .map((m) => `${nutrientLabel(m.key).toLowerCase()} ${m.percent}%`)
    .join(", ");
  const bar = parent.createDiv({
    cls: "recipe-nutrition-bar",
    attr: {
      role: "img",
      "aria-label": t("nutrition.splitAria", { breakdown }),
    },
  });
  for (const macro of view.split) {
    if (macro.percent === 0) continue;
    const part = bar.createSpan();
    part.style.flexGrow = String(macro.percent);
    part.style.setProperty("--dot-color", MACRO_COLOR[macro.key]);
  }
}

/** Per serving / Whole recipe. */
function segmented(
  parent: HTMLElement,
  whole: boolean,
  onChange: (whole: boolean) => void,
): void {
  const track = parent.createDiv({
    cls: "recipe-nutrition-switch",
    attr: { role: "group", "aria-label": t("nutrition.showForAria") },
  });
  for (const [value, label] of [
    [false, t("nutrition.perServing")],
    [true, t("nutrition.wholeRecipe")],
  ] as const) {
    const button = track.createEl("button", {
      text: label,
      attr: { type: "button", "aria-pressed": String(whole === value) },
    });
    button.addEventListener("click", () => {
      if (whole !== value) onChange(value);
    });
  }
}

/**
 * Anchored under the strip. Mounted on the body with Obsidian's own
 * `.popover` look, the way its menus and link previews are, so nothing in
 * the note's layout can clip it, and kept under the strip as the note
 * scrolls. Clicking outside or Escape closes it.
 */
class NutritionPopover {
  private readonly el: HTMLElement;
  private readonly cleanup: (() => void)[] = [];

  constructor(
    readonly button: HTMLElement,
    private readonly ctx: NutritionContext,
  ) {
    this.el = createDiv({
      cls: "popover recipe-nutrition-popover recipe-nutrition-details",
      attr: { role: "dialog", "aria-label": t("nutrition.title") },
    });
  }

  open(): void {
    openPopover?.close();
    openPopover = { button: this.button, close: () => this.close() };
    const doc = this.button.doc;
    renderDetails(this.el, this.ctx, { title: true });
    doc.body.appendChild(this.el);
    this.button.setAttribute("aria-expanded", "true");
    this.place();

    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && (this.el.contains(target) || this.button.contains(target)))
        return;
      this.close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      this.close();
      this.button.focus();
    };
    const onMove = () => this.place();
    doc.addEventListener("pointerdown", onPointer, true);
    doc.addEventListener("keydown", onKey, true);
    // Capture, so a scroll anywhere (the note, the rail) moves it along.
    doc.addEventListener("scroll", onMove, true);
    this.button.win.addEventListener("resize", onMove);
    this.cleanup.push(
      () => doc.removeEventListener("pointerdown", onPointer, true),
      () => doc.removeEventListener("keydown", onKey, true),
      () => doc.removeEventListener("scroll", onMove, true),
      () => this.button.win.removeEventListener("resize", onMove),
    );
  }

  close(): void {
    this.cleanup.splice(0).forEach((fn) => fn());
    this.el.remove();
    this.button.setAttribute("aria-expanded", "false");
    if (openPopover?.button === this.button) openPopover = null;
  }

  /**
   * Under the strip, lined up with its left edge, kept inside the window.
   * Above it when there's no room below. Gone with the strip when reading
   * view drops that part of the note.
   */
  private place(): void {
    if (!this.button.isConnected) {
      this.close();
      return;
    }
    const gap = 6;
    const margin = 8;
    const win = this.button.win;
    const rect = this.button.getBoundingClientRect();
    const width = this.el.offsetWidth;
    const height = this.el.offsetHeight;
    const left = Math.max(
      margin,
      Math.min(rect.left, win.innerWidth - width - margin),
    );
    const below = rect.bottom + gap;
    const top =
      below + height > win.innerHeight - margin && rect.top - gap - height > 0
        ? rect.top - gap - height
        : below;
    this.el.style.left = `${left}px`;
    this.el.style.top = `${top}px`;
  }
}

/**
 * The phone's version: a sheet up from the bottom, where the thumb is.
 * Obsidian's own confirmation dialogs sit there on a phone, and this borrows
 * how they do it.
 */
class NutritionSheet extends Modal {
  constructor(private readonly ctx: NutritionContext) {
    super(ctx.app);
  }

  onOpen(): void {
    this.containerEl.addClass("recipe-nutrition-sheet-container");
    this.modalEl.addClass("recipe-nutrition-sheet");
    this.setTitle(t("nutrition.title"));
    renderDetails(
      this.contentEl.createDiv({ cls: "recipe-nutrition-details" }),
      this.ctx,
      { title: false },
    );
  }

  onClose(): void {
    this.contentEl.empty();
  }
}
