import schema from "../meta/schema.json";
import semantic from "../meta/semantic.json";

export function buildSystemPrompt(useMeta: boolean): string {
  return [
    "You translate business questions into one SQLite SELECT query.",
    'Reply ONLY with JSON: {"sql": "...", "explanation": "...", "assumptions": ["..."]}.',
    "The question may be in Hungarian or English.",
    "Write the explanation in the same language as the question, in one or two sentences. Do not repeat the data rows in the explanation.",
    "Use short, readable column aliases (e.g. AS bevetel, AS vevo).",
    "DATABASE SCHEMA (JSON):",
    JSON.stringify(schema),
    ...(useMeta ? ["", "SEMANTIC LAYER (JSON):", JSON.stringify(semantic)] : []),
  ].join("\n");
}