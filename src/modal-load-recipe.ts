import { App, Modal, Notice, Setting } from "obsidian";
import { t } from "./i18n";
import * as settings from "./settings";

export class LoadRecipeModal extends Modal {
  result: string;
  onSubmit: (url: string) => void;
  settings: settings.PluginSettings;

  constructor(app: App, onSubmit: (url: string) => void) {
    super(app);
    this.onSubmit = onSubmit;
  }

  onOpen() {
    const { contentEl } = this;

    contentEl.createEl("p", { text: t("loadModal.prompt") });

    new Setting(contentEl).setName(t("loadModal.url")).addText((text) => {
      text.setPlaceholder(t("loadModal.placeholder"));

      text.onChange((value) => {
        this.result = value;
      });
      text.inputEl.addClass("recipe-vault-input-full");
    });

    new Setting(contentEl).addButton((btn) =>
      btn
        .setButtonText(t("loadModal.submit"))
        .setCta()
        .onClick(() => {
          const url = this.result?.trim();
          if (!url || !/^https?:\/\//i.test(url)) {
            new Notice(t("loadModal.invalidUrl"));
            return;
          }
          this.close();
          this.onSubmit(url);
        }),
    );
  }

  onClose() {
    const { contentEl } = this;
    contentEl.empty();
  }
}
