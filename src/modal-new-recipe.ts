import { App, Modal, Setting } from "obsidian";
import { t } from "./i18n";

export class NewRecipeModal extends Modal {
  recipeName: string;
  onSubmit: (name: string) => void;

  constructor(app: App, onSubmit: (name: string) => void) {
    super(app);
    this.recipeName = "";
    this.onSubmit = onSubmit;
  }

  onOpen() {
    const { contentEl } = this;

    contentEl.createEl("p", { text: t("newModal.prompt") });

    new Setting(contentEl).setName(t("newModal.name")).addText((text) => {
      text.setPlaceholder(t("newModal.placeholder"));

      text.onChange((value) => {
        this.recipeName = value;
      });
      text.inputEl.addClass("recipe-vault-input-full");

      // Submit on Enter
      text.inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          this.close();
          this.onSubmit(this.recipeName);
        }
      });
    });

    new Setting(contentEl).addButton((btn) =>
      btn
        .setButtonText(t("newModal.submit"))
        .setCta()
        .onClick(() => {
          this.close();
          this.onSubmit(this.recipeName);
        }),
    );
  }

  onClose() {
    const { contentEl } = this;
    contentEl.empty();
  }
}
