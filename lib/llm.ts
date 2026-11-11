import { GoogleGenAI } from "@google/genai";
import { LlmResult } from "./types";

const gemminiApiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: gemminiApiKey! });
const MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

export async function askLlm(system: string, user: string): Promise<LlmResult> {
  
  const t0 = Date.now();
  const response = await ai.models.generateContent({
    model: MODEL || 'gemini-3.8-flash',
    contents: user,
    config: { systemInstruction: system, temperature: 0 },
  });

  return {
    text: response.text ?? "",
    inputTokens: response.usageMetadata?.promptTokenCount ?? 0,
    outputTokens: response.usageMetadata?.candidatesTokenCount ?? 0,
    ms: Date.now() - t0,
    model: MODEL,
  };
}