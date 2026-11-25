import { GoogleGenAI, type Content } from "@google/genai";
import type { HistoryTurn } from "./types";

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
// Időkorlátok: minden hívás SAJÁT AbortSignalt kap (nincs közös jel a hívások között).
// A gemini-3.8-flash dinamikus gondolkodással ~22 s alatt válaszol, ezért 20 s kevés volt.
const GENERATE_TIMEOUT_MS = 40_000; // egy generateContent hívás
const TOTAL_BUDGET_MS = 90_000; // a teljes tartaléklánc felső határa
const COUNT_TOKENS_TIMEOUT_MS = 5_000; // egy countTokens hívás; lejáratkor becslésre esünk vissza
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

// A korábbi kérdéseket valódi user/model fordulókként adjuk át, így a modell
// a követő kérdéseket ("és tavaly?", "csak a top 5") az előzmény SQL-hez tudja kötni.
function buildContents(user: string, history: HistoryTurn[]): Content[] {
  const turns: Content[] = history.flatMap((h) => [
    { role: "user", parts: [{ text: h.question }] },
    { role: "model", parts: [{ text: JSON.stringify({ sql: h.sql, explanation: h.answer }) }] },
  ]);
  turns.push({ role: "user", parts: [{ text: user }] });
  return turns;
}

export type TokenCount = { question: number; request: number; method: "countTokens" | "estimate" };

// Tokenszám az LLM-hívás ELŐTT, a tokenkorlát ellenőrzéséhez. A Gemini countTokens API-t használjuk;
// ha az nem érhető el, karakterszám/4 becslésre esünk vissza, így a korlát mindig érvényesül.
export async function countTokens(
  system: string,
  user: string,
  history: HistoryTurn[] = []
): Promise<TokenCount> {
  const full: Content[] = [
    { role: "user", parts: [{ text: system }] },
    ...buildContents(user, history),
  ];
  try {
    const ai = getClient();
    const config = () => ({ abortSignal: AbortSignal.timeout(COUNT_TOKENS_TIMEOUT_MS) });
    const [q, r] = await Promise.all([
      ai.models.countTokens({ model: MODELS[0], contents: user, config: config() }),
      ai.models.countTokens({ model: MODELS[0], contents: full, config: config() }),
    ]);
    if (typeof q.totalTokens === "number" && typeof r.totalTokens === "number") {
      return { question: q.totalTokens, request: r.totalTokens, method: "countTokens" };
    }
  } catch {
    /* becslésre esünk vissza */
  }
  const chars = full.flatMap((c) => c.parts ?? []).reduce((n, p) => n + (p.text?.length ?? 0), 0);
  return { question: Math.ceil(user.length / 4), request: Math.ceil(chars / 4), method: "estimate" };
}

export async function askLlm(
  system: string,
  user: string,
  history: HistoryTurn[] = []
): Promise<LlmResult> {
  const t0 = Date.now();
  let retries = 0;
  const skipped: string[] = [];
  let lastErr: unknown;
  const ai = getClient();

  for (const model of MODELS) {
    for (let attempt = 0; attempt < ATTEMPTS_PER_MODEL; attempt++) {
      const remaining = TOTAL_BUDGET_MS - (Date.now() - t0);
      if (remaining <= 1_000) {
        skipped.push(`${model} [no time left]`);
        break;
      }
      try {
        const res = await ai.models.generateContent({
          model,
          contents: buildContents(user, history),
          config: {
            systemInstruction: system,
            temperature: 0,
            abortSignal: AbortSignal.timeout(Math.min(GENERATE_TIMEOUT_MS, remaining)),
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
      } catch (err: unknown) {
        lastErr = err;
        const e = err as { name?: string; status?: number };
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
            await sleep(Math.min(2000 * 2 ** attempt, Math.max(0, TOTAL_BUDGET_MS - (Date.now() - t0))));
          else skipped.push(`${model} [${s}]`);
          continue;
        }
        throw err;
      }
    }
  }
  throw new Error(
    `Egyik modell sem válaszolt. Kihagyva: ${skipped.join(", ")}. ${String(lastErr)}`
  );
}

// szakdoga itt kezeljük a hibákat, hogy értelmezhető legyen a hibakód is, a pontosságát a lekérdezésnek mert SQL generálásnál fontos hogy minnél kiszámíthatóbb legyen, illetve mivel ingyenes modelleket használok ha az egyik nem működik a másik, itt kapjuk meg az egyéb adatokat is a lekérdezésről
