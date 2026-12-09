import { google } from "@ai-sdk/google";

const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";

export function getGeminiModel() {
  const configured = process.env.GEMINI_MODEL?.trim();
  const modelId = configured ? configured : DEFAULT_GEMINI_MODEL;
  return google(modelId);
}
