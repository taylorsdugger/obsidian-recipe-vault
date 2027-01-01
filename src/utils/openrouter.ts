import { requestUrl } from "obsidian";
import {
  buildChatMessages,
  buildEditMessages,
  cleanStringList,
  extractJsonBlock,
  openRouterContent,
  OPENROUTER_URL,
  parseChatPayload,
  parseSuggestionPayload,
} from "@recipe-vault/core";
import type {
  ChatMessage,
  OpenRouterResponse,
  RecipeChatResult,
  RecipeEditSuggestion,
} from "@recipe-vault/core";

// The prompts and the parsing live in core, shared with the web app. What's
// left here is the request itself, through Obsidian's `requestUrl`.
export type { ChatMessage, RecipeChatResult, RecipeEditSuggestion };

export interface RecipeEditRequest extends RecipeConnection {
  prompt: string;
  recipeIngredient: string[];
  recipeInstructions: string[];
  timeoutMs: number;
  systemPrompt?: string;
}

export interface RecipeChatRequest extends RecipeConnection {
  /** Full conversation history including the latest user message. */
  messages: ChatMessage[];
  /** Current recipe, passed as context so replies can be recipe-aware. */
  recipeIngredient: string[];
  recipeInstructions: string[];
  /** Optional custom system prompt. Falls back to a default if omitted. */
  systemPrompt?: string;
  timeoutMs: number;
}

export interface RecipeConnection {
  apiKey: string;
  model: string;
  /** Absence preserves existing OpenRouter requests. An empty local URL is an error. */
  localBaseUrl?: string;
}

function localEndpoint(base: string): string {
  const error = new Error(
    "Set the local API base URL to a loopback address, e.g. http://127.0.0.1:11434/v1.",
  );
  let url: URL;
  try {
    url = new URL(base);
  } catch {
    throw error;
  }
  if (
    !["http:", "https:"].includes(url.protocol) ||
    !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  )
    throw error;
  const path = url.pathname.replace(/\/+$/, "");
  url.pathname = path.endsWith("/chat/completions")
    ? path
    : path + "/chat/completions";
  return url.href;
}

async function complete(
  req: RecipeConnection & { timeoutMs: number },
  body: Record<string, unknown>,
  vision = false,
): Promise<string> {
  const local = req.localBaseUrl !== undefined;
  const url =
    req.localBaseUrl === undefined
      ? OPENROUTER_URL
      : localEndpoint(req.localBaseUrl);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (!local) headers.Authorization = `Bearer ${req.apiKey}`;
  const response = await Promise.race([
    requestUrl({
      url,
      method: "POST",
      headers,
      body: JSON.stringify(body),
      throw: false,
    }),
    new Promise<never>((_resolve, reject) => {
      window.setTimeout(() => {
        reject(
          new Error(
            vision
              ? "AI request timed out. Try again or use fewer photos."
              : "AI request timed out. Try again with a simpler prompt.",
          ),
        );
      }, req.timeoutMs);
    }),
  ]);
  const failed = response.status < 200 || response.status >= 300;
  if (local && failed)
    throw new Error(
      `Local AI request failed (HTTP ${response.status}). Check the server and model ID.`,
    );
  const payload = response.json as OpenRouterResponse | undefined;
  const choice = payload?.choices?.[0];
  if (local && !choice?.message?.content?.trim())
    throw new Error("Local AI returned an empty response.");
  const content = openRouterContent(response.status, payload);
  if (vision && choice?.finish_reason === "length") {
    throw new Error(
      "The recipe was too long for the model to finish. Try a model with a larger output limit, or split the recipe across fewer photos.",
    );
  }
  return content;
}

export async function requestRecipeEditSuggestion(
  req: RecipeEditRequest,
): Promise<RecipeEditSuggestion> {
  const content = await complete(req, {
    model: req.model,
    messages: buildEditMessages(req),
    temperature: 0.3,
    response_format: { type: "json_object" },
  });
  return parseSuggestionPayload(content);
}

export async function requestRecipeChatResponse(
  req: RecipeChatRequest,
): Promise<RecipeChatResult> {
  const content = await complete(req, {
    model: req.model,
    messages: buildChatMessages(req),
    temperature: 0.7,
  });
  return parseChatPayload(content);
}

// ---------------------------------------------------------------------------
// Vision request — transcribe a recipe from photo(s)
// ---------------------------------------------------------------------------

export interface RecipeFromImageRequest extends RecipeConnection {
  /** Base64 data URLs, e.g. "data:image/jpeg;base64,...". One per page. */
  images: string[];
  timeoutMs: number;
  systemPrompt?: string;
}

export interface RecipeFromImageResult {
  name: string;
  recipeIngredient: string[];
  recipeInstructions: string[];
  totalTime: string;
  recipeYield: string;
  author: string;
  description: string;
}

interface ParsedRecipeFromImagePayload {
  name?: unknown;
  recipeIngredient?: unknown;
  recipeInstructions?: unknown;
  totalTime?: unknown;
  recipeYield?: unknown;
  author?: unknown;
  description?: unknown;
}

/**
 * OpenAI-compatible multimodal content parts. A vision user message is an array
 * of one text part plus one `image_url` part per photo — the shape OpenRouter
 * requires for image input.
 */
type VisionContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

interface VisionMessage {
  role: "system" | "user";
  content: string | VisionContentPart[];
}

function cleanString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function buildVisionMessages(req: RecipeFromImageRequest): VisionMessage[] {
  const schema = {
    name: "string",
    recipeIngredient: ["string"],
    recipeInstructions: ["string"],
    totalTime: "string",
    recipeYield: "string",
    author: "string",
    description: "string",
  };

  const baseSystem =
    "You transcribe recipes from photos of cookbook pages or recipe cards. " +
    "Return ONLY valid JSON matching this exact shape: " +
    JSON.stringify(schema) +
    ". Preserve fractions and exact quantities. Combine ingredient lines that " +
    "wrap across rows into a single entry. Keep instruction steps in order. If " +
    "a field is absent from the photo, use an empty string or empty array. Do " +
    "not invent ingredients or steps.";

  const systemContent = req.systemPrompt?.trim()
    ? `${req.systemPrompt.trim()}\n\n${baseSystem}`
    : baseSystem;

  const userText =
    req.images.length > 1
      ? "Transcribe the recipe shown across these photos into the required JSON. The images are pages of one recipe, in order."
      : "Transcribe the recipe shown in this photo into the required JSON.";

  const userContent: VisionContentPart[] = [
    { type: "text", text: userText },
    ...req.images.map(
      (url): VisionContentPart => ({ type: "image_url", image_url: { url } }),
    ),
  ];

  return [
    { role: "system", content: systemContent },
    { role: "user", content: userContent },
  ];
}

function parseRecipeFromImagePayload(content: string): RecipeFromImageResult {
  const jsonText = extractJsonBlock(content);
  let parsed: ParsedRecipeFromImagePayload;

  try {
    parsed = JSON.parse(jsonText) as ParsedRecipeFromImagePayload;
  } catch {
    throw new Error("AI response was not valid JSON.");
  }

  const recipeIngredient = cleanStringList(parsed.recipeIngredient);
  const recipeInstructions = cleanStringList(parsed.recipeInstructions);

  if (recipeIngredient.length === 0 || recipeInstructions.length === 0) {
    throw new Error(
      "Couldn't read a recipe from that photo. Try a clearer, well-lit image.",
    );
  }

  return {
    name: cleanString(parsed.name),
    recipeIngredient,
    recipeInstructions,
    totalTime: cleanString(parsed.totalTime),
    recipeYield: cleanString(parsed.recipeYield),
    author: cleanString(parsed.author),
    description: cleanString(parsed.description),
  };
}

export async function requestRecipeFromImage(
  req: RecipeFromImageRequest,
): Promise<RecipeFromImageResult> {
  if (req.images.length === 0) {
    throw new Error("Add at least one photo before extracting the recipe.");
  }

  const content = await complete(
    req,
    {
      model: req.model,
      messages: buildVisionMessages(req),
      temperature: 0.2,
      response_format: { type: "json_object" },
      // Recipes can be long; without an explicit cap the completion can be
      // truncated mid-JSON and fail to parse.
      max_tokens: 4000,
      // OpenRouter-specific. A local server may reject unknown fields.
      ...(req.localBaseUrl === undefined
        ? { reasoning: { enabled: false } }
        : {}),
    },
    true,
  );
  return parseRecipeFromImagePayload(content);
}
