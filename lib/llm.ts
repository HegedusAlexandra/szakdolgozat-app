import { GoogleGenAI } from "@google/genai";

let client: GoogleGenAI | null = null;
function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY nincs beállítva (.env.local)");
  return (client ??= new GoogleGenAI({ apiKey }));
}

const MODELS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite"
];

const ATTEMPTS_PER_MODEL = 3;
const REQUEST_TIMEOUT_MS = 20_000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type LlmResult = {
  text: string;
  inputTokens: number;
  outputTokens: number;
  thoughts: any;
  thoughtTokens: number;
  finishReason: string;
  ms: number;
  model: string;
  retries: number;
  skipped: string[];
};

export async function askLlm(system: string, user: string): Promise<LlmResult> {
  const t0 = Date.now();
  let retries = 0;
  const skipped: string[] = [];
  let lastErr: unknown;
  const ai = getClient();

  for (const model of MODELS) {
    for (let attempt = 0; attempt < ATTEMPTS_PER_MODEL; attempt++) {
      try {
        const res = await ai.models.generateContent({
          model,
          contents: user,
          config: {
            systemInstruction: system,
            temperature: 0,
            abortSignal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
            thinkingConfig: { includeThoughts: true, thinkingBudget: -1}
          }
        });

        const parts = res.candidates?.[0]?.content?.parts ?? [];
        const thoughts = parts.filter((p) => p.thought).map((p) => p.text ?? "").join("\n");
        const text = parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("");

        return {
          text: text || (res.text ?? ""),
          thoughts,
          thoughtTokens: res.usageMetadata?.thoughtsTokenCount ?? 0,
          finishReason: String(res.candidates?.[0]?.finishReason ?? ""),
          inputTokens: res.usageMetadata?.promptTokenCount ?? 0,
          outputTokens: res.usageMetadata?.candidatesTokenCount ?? 0,
          ms: Date.now() - t0,
          model,
          retries,
          skipped
        };
      } catch (e: {name?: string; status?: number }) {
        lastErr = e;
        const s = e?.status;
        if (s === 404) {
          skipped.push(`${model} [404]`);
          break;
        }
        if (e?.name === "TimeoutError" || e?.name === "AbortError") {
          skipped.push(`${model} [timeout]`);
          break;
        }
        if (s === 503 || s === 429) {
          retries++;
          if (attempt < ATTEMPTS_PER_MODEL - 1)
            await sleep(2000 * 2 ** attempt);
          else skipped.push(`${model} [${s}]`);
          continue;
        }
        throw e;
      }
    }
  }
  throw new Error(
    `Egyik modell sem válaszolt. Kihagyva: ${skipped.join(", ")}. ${String(lastErr)}`
  );
}

// szakdoga itt kezeljük a hibákat, hogy értelmezhető legyen a hibakód is, a pontosságát a lekérdezésnek mert SQL generálásnál fontos hogy minnél kiszámíthatóbb legyen, illetve mivel ingyenes modelleket használok ha az egyik nem működik a másik, itt kapjuk meg az egyéb adatokat is a lekérdezésről
