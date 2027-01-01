import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  requestRecipeChatResponse,
  requestRecipeEditSuggestion,
  requestRecipeFromImage,
} from "../src/utils/openrouter";
import { resetObsidianStub, setRequestUrl } from "./helpers/obsidian-stub";

const recipe = {
  name: "Sopa",
  recipeIngredient: ["água"],
  recipeInstructions: ["Ferver."],
};
const base = {
  ...recipe,
  apiKey: "test-only",
  timeoutMs: 5000,
  model: "my-local-model",
  messages: [{ role: "user" as const, content: "How long?" }],
};
const local = { ...base, localBaseUrl: "http://127.0.0.1:11434/v1/" };
const response = {
  status: 200,
  text: "",
  arrayBuffer: new ArrayBuffer(0),
  headers: {},
  json: { choices: [{ message: { content: JSON.stringify(recipe) } }] },
};

beforeEach(() => {
  vi.stubGlobal("window", { setTimeout: vi.fn() });
});
afterEach(() => {
  vi.unstubAllGlobals();
  resetObsidianStub();
});

describe("recipe AI routing", () => {
  it("sends chat, edits and photos to the local model without cloud credentials", async () => {
    const send = vi.fn<
      (request: {
        url: string;
        headers: Record<string, string>;
        body: string;
      }) => typeof response
    >(() => response);
    setRequestUrl(send);
    await requestRecipeChatResponse(local);
    await requestRecipeEditSuggestion({ ...local, prompt: "Double it" });
    const photo = "data:image/jpeg;base64,AA==";
    await requestRecipeFromImage({ ...local, images: [photo] });
    expect(send).toHaveBeenCalledTimes(3);
    for (const [request] of send.mock.calls) {
      expect(request.url).toBe("http://127.0.0.1:11434/v1/chat/completions");
      expect(request.headers).toEqual({ "Content-Type": "application/json" });
      expect(JSON.parse(request.body)).toMatchObject({ model: local.model });
      expect(JSON.parse(request.body)).not.toHaveProperty("reasoning");
    }
    expect(send.mock.calls[2][0].body).toContain(photo);
  });

  it("accepts an IPv6 loopback URL without duplicating the completion path", async () => {
    const send = vi.fn(() => response);
    setRequestUrl(send);
    const url = "http://[::1]:1234/v1/chat/completions";
    await requestRecipeChatResponse({
      ...local,
      localBaseUrl: url + "/",
      apiKey: "",
    });
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ url }));
  });

  it.each([
    "",
    "not a URL",
    "https://example.org/v1",
    "http://localhost.example.org/v1",
    "http://user@localhost/v1",
    "http://localhost/v1?key=bad",
  ])("rejects %s without sending a recipe", async (localBaseUrl) => {
    const send = vi.fn(() => response);
    setRequestUrl(send);
    await expect(
      requestRecipeChatResponse({ ...local, localBaseUrl }),
    ).rejects.toThrow(/local/i);
    expect(send).not.toHaveBeenCalled();
  });

  it("does not fall back to OpenRouter on local errors", async () => {
    const send = vi.fn(() => ({ ...response, status: 503 }));
    setRequestUrl(send);
    await expect(
      requestRecipeChatResponse({
        ...local,
        localBaseUrl: "http://localhost:1234/v1",
        apiKey: "",
      }),
    ).rejects.toThrow(/local.*503/i);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("keeps the OpenRouter key and path for existing settings", async () => {
    const send = vi.fn(() => response);
    setRequestUrl(send);
    await requestRecipeChatResponse(base);
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        url: "https://openrouter.ai/api/v1/chat/completions",
        headers: expect.objectContaining({
          Authorization: "Bearer test-only",
        }),
      }),
    );
  });
});
