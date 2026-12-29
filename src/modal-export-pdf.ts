import { App, Modal, Notice, Setting } from "obsidian";
import { scaleLabel } from "@recipe-vault/core";
import { t } from "./i18n";
import type { PdfPageSize } from "./utils/recipePdf";

export interface ExportPdfChoices {
  includePhoto: boolean;
  includeNotes: boolean;
  includeNutrition: boolean;
  pageSize: PdfPageSize;
}

export interface ExportPdfModalOptions {
  title: string;
  fileName: string;
  scale: number;
  hasPhoto: boolean;
  hasNotes: boolean;
  hasNutrition: boolean;
  defaultIncludeNutrition: boolean;
  /** Generate PDF bytes for the current toggles. */
  onGenerate: (choices: ExportPdfChoices) => Promise<Uint8Array>;
  /** Persist the generated PDF into the vault and open it. */
  onSaveToVault: (pdfBytes: Uint8Array) => Promise<string>;
}

/**
 * Lets the user customize and share a recipe as a clean PDF:
 * - Share via OS share sheet (mobile & supported desktop)
 * - Download directly as a `.pdf` file
 * - Save into the vault alongside the recipe and open in Obsidian's PDF viewer
 */
export class ExportPdfModal extends Modal {
  private readonly options: ExportPdfModalOptions;
  private choices: ExportPdfChoices;
  private busy = false;

  constructor(app: App, options: ExportPdfModalOptions) {
    super(app);
    this.options = options;
    this.choices = {
      includePhoto: options.hasPhoto,
      includeNotes: options.hasNotes,
      includeNutrition: options.hasNutrition && options.defaultIncludeNutrition,
      pageSize: "a4",
    };
  }

  private canNativeShare(): boolean {
    if (
      typeof navigator === "undefined" ||
      typeof navigator.share !== "function" ||
      typeof navigator.canShare !== "function" ||
      typeof File === "undefined"
    ) {
      return false;
    }
    try {
      const probe = new File(
        [new Uint8Array([0x25, 0x50, 0x44, 0x46])],
        "a.pdf",
        {
          type: "application/pdf",
        },
      );
      return navigator.canShare({ files: [probe] });
    } catch {
      return false;
    }
  }

  private async runAction(mode: "share" | "download" | "vault"): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    const notice = new Notice(t("pdfModal.generating"), 0);
    try {
      const pdfBytes = await this.options.onGenerate({ ...this.choices });
      const fileName = this.options.fileName;

      if (mode === "vault") {
        const savedPath = await this.options.onSaveToVault(pdfBytes);
        new Notice(t("pdfModal.savedNotice", { path: savedPath }));
        this.close();
        return;
      }

      // Copy into a plain ArrayBuffer so Blob/File constructors accept it cleanly.
      const copy = new Uint8Array(pdfBytes.byteLength);
      copy.set(pdfBytes);
      const blob = new Blob([copy.buffer], { type: "application/pdf" });

      if (mode === "share") {
        const file = new File([blob], fileName, { type: "application/pdf" });
        await navigator.share({
          title: this.options.title,
          files: [file],
        });
        new Notice(t("pdfModal.sharedNotice", { filename: fileName }));
        this.close();
        return;
      }

      // Download via temporary object URL
      const url = URL.createObjectURL(blob);
      const link = createEl("a", {
        attr: { href: url, download: fileName },
      });
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
      new Notice(t("pdfModal.downloadedNotice", { filename: fileName }));
      this.close();
    } catch (error) {
      // User cancelling the OS share sheet throws AbortError; ignore silently.
      if (error instanceof Error && error.name === "AbortError") return;
      console.error("Recipe Vault: PDF export failed", error);
      const msg = error instanceof Error ? error.message : String(error);
      new Notice(t("pdfModal.exportFailed", { error: msg }), 10000);
    } finally {
      this.busy = false;
      notice.hide();
    }
  }

  onOpen(): void {
    const { contentEl, options } = this;
    contentEl.empty();

    this.titleEl.setText(t("pdfModal.title"));
    contentEl.createEl("p", {
      cls: "setting-item-description",
      text: t("pdfModal.desc"),
    });

    if (options.scale !== 1) {
      contentEl.createEl("p", {
        cls: "recipe-pdf-scale-note",
        text: t("pdfModal.scaleInfo", { scale: scaleLabel(options.scale) }),
      });
    }

    if (options.hasPhoto) {
      new Setting(contentEl)
        .setName(t("pdfModal.includePhoto.name"))
        .setDesc(t("pdfModal.includePhoto.desc"))
        .addToggle((toggle) =>
          toggle.setValue(this.choices.includePhoto).onChange((v) => {
            this.choices.includePhoto = v;
          }),
        );
    }

    if (options.hasNotes) {
      new Setting(contentEl)
        .setName(t("pdfModal.includeNotes.name"))
        .setDesc(t("pdfModal.includeNotes.desc"))
        .addToggle((toggle) =>
          toggle.setValue(this.choices.includeNotes).onChange((v) => {
            this.choices.includeNotes = v;
          }),
        );
    }

    if (options.hasNutrition) {
      new Setting(contentEl)
        .setName(t("pdfModal.includeNutrition.name"))
        .setDesc(t("pdfModal.includeNutrition.desc"))
        .addToggle((toggle) =>
          toggle.setValue(this.choices.includeNutrition).onChange((v) => {
            this.choices.includeNutrition = v;
          }),
        );
    }

    new Setting(contentEl)
      .setName(t("pdfModal.pageSize.name"))
      .setDesc(t("pdfModal.pageSize.desc"))
      .addDropdown((drop) => {
        drop.addOption("a4", t("pdfModal.pageSize.a4"));
        drop.addOption("letter", t("pdfModal.pageSize.letter"));
        drop.setValue(this.choices.pageSize);
        drop.onChange((v) => {
          this.choices.pageSize = v === "letter" ? "letter" : "a4";
        });
      });

    const actions = new Setting(contentEl);
    actions.addButton((btn) =>
      btn
        .setButtonText(t("pdfModal.saveToVault"))
        .onClick(() => void this.runAction("vault")),
    );
    actions.addButton((btn) =>
      btn
        .setButtonText(t("pdfModal.download"))
        .setCta()
        .onClick(() => void this.runAction("download")),
    );
    if (this.canNativeShare()) {
      actions.addButton((btn) =>
        btn
          .setButtonText(t("pdfModal.share"))
          .setCta()
          .onClick(() => void this.runAction("share")),
      );
    }
  }

  onClose(): void {
    this.contentEl.empty();
  }
}
