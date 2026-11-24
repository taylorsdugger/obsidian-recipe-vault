import { beforeEach, describe, expect, it } from "vitest";

import { FakeVault, makeFakeApp } from "./helpers/fake-vault";
import { resetObsidianStub, type TFile } from "./helpers/obsidian-stub";
import {
  cooklangPhotoFile,
  loadRecipes,
  resolveImageFile,
} from "../src/utils/recipeLoader";

/** A vault with a note at `Recipes/Pie.md` and a photo in a subfolder. */
async function setup(photo: string, imagePath = "Recipes/images/pie.jpg") {
  const vault = new FakeVault();
  const app = makeFakeApp(vault);
  (vault as any).getResourcePath = (file: TFile) => `app://${file.path}`;
  await vault.seed(imagePath, "jpg");
  const note = await vault.seed(
    "Recipes/Pie.md",
    `---\nphoto: ${photo}\n---\n# Pie\n`,
  );
  return { vault, app, note };
}

function galleryPhoto(vault: FakeVault, app: ReturnType<typeof makeFakeApp>) {
  const [recipe] = loadRecipes(
    vault as any,
    app.metadataCache as any,
    "Recipes",
    () => [],
  );
  return recipe.photo;
}

describe("gallery photos in a subfolder (#45)", () => {
  beforeEach(() => resetObsidianStub());

  it("finds a wikilink by file name, the way Obsidian links it", async () => {
    const { vault, app } = await setup(`"[[pie.jpg]]"`);
    expect(galleryPhoto(vault, app)).toBe("app://Recipes/images/pie.jpg");
  });

  it("finds an unquoted wikilink", async () => {
    const { vault, app } = await setup(`[[pie.jpg]]`);
    expect(galleryPhoto(vault, app)).toBe("app://Recipes/images/pie.jpg");
  });

  it("prefers the thumbnail next to the linked photo", async () => {
    const { vault, app } = await setup(`"[[pie.jpg]]"`);
    await vault.seed("Recipes/images/pie.thumb.jpg", "jpg");
    expect(galleryPhoto(vault, app)).toBe("app://Recipes/images/pie.thumb.jpg");
  });

  it("drops the size and subpath from a wikilink", async () => {
    const { vault, app } = await setup(`"![[pie.jpg#page=1|300]]"`);
    expect(galleryPhoto(vault, app)).toBe("app://Recipes/images/pie.jpg");
  });

  it("still takes a full vault path", async () => {
    const { vault, app } = await setup(`"[[Recipes/images/pie.jpg]]"`);
    expect(galleryPhoto(vault, app)).toBe("app://Recipes/images/pie.jpg");
  });

  it("leaves a url alone", async () => {
    const { vault, app } = await setup(`"https://example.com/pie.jpg#x"`);
    expect(galleryPhoto(vault, app)).toBe("https://example.com/pie.jpg#x");
  });
});

describe("markdown image links", () => {
  beforeEach(() => resetObsidianStub());

  it("decodes a url-encoded path", async () => {
    const { vault, app } = await setup(
      `"![](images/My%20Pie.jpg)"`,
      "Recipes/images/My Pie.jpg",
    );
    expect(galleryPhoto(vault, app)).toBe("app://Recipes/images/My Pie.jpg");
  });

  it("reads a path in angle brackets with a title", async () => {
    const { vault, app } = await setup(
      `'![pie](<images/My Pie.jpg> "Apple pie")'`,
      "Recipes/images/My Pie.jpg",
    );
    expect(galleryPhoto(vault, app)).toBe("app://Recipes/images/My Pie.jpg");
  });

  it("keeps a broken escape as written", async () => {
    const { vault, app } = await setup(
      `"![](images/100%.jpg)"`,
      "Recipes/images/100%.jpg",
    );
    expect(galleryPhoto(vault, app)).toBe("app://Recipes/images/100%.jpg");
  });
});

describe("resolveImageFile without a link resolver", () => {
  beforeEach(() => resetObsidianStub());

  it("folds ./ and ../ against the note's folder", async () => {
    const { vault, note } = await setup(`""`, "Images/pie.jpg");
    await vault.seed("Recipes/images/tart.jpg", "jpg");

    expect(
      resolveImageFile(note as any, vault as any, "./images/tart.jpg")?.path,
    ).toBe("Recipes/images/tart.jpg");
    expect(
      resolveImageFile(note as any, vault as any, "../Images/pie.jpg")?.path,
    ).toBe("Images/pie.jpg");
  });

  it("is null for a name it can't place", async () => {
    const { vault, note } = await setup(`""`);
    expect(
      resolveImageFile(note as any, vault as any, "[[pie.jpg]]"),
    ).toBeNull();
  });
});

describe("a .cook file's image", () => {
  beforeEach(() => resetObsidianStub());

  it("follows a wikilink into a subfolder", async () => {
    const { vault, app } = await setup(`""`);
    const soup = await vault.seed("Recipes/Soup.cook", "Simmer @leeks{2}.");
    expect(
      cooklangPhotoFile(
        vault as any,
        soup as any,
        "[[pie.jpg]]",
        app.metadataCache as any,
      )?.path,
    ).toBe("Recipes/images/pie.jpg");
  });
});
