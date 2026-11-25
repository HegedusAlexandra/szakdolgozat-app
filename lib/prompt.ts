import schema from "../meta/schema.json";
import semantic from "../meta/semantic.json";

export function buildSystemPrompt(useMeta: boolean): string {
  return [
    "You translate business questions into one SQLite SELECT query.",
    'Reply ONLY with JSON: {"sql": "...", "explanation": "...", "assumptions": ["..."], "chart": "bar" | "line" | "pie" | "none"}.',
    'Chart choice: "pie" for shares / distribution / breakdown of a whole (e.g. "megoszlás", "arány", "részesedés") with one numeric column and at most ~10 categories; "line" for time series; "bar" for comparing categories or rankings; "none" for a single value or when a chart makes no sense.',
    "The question may be in Hungarian or English.",
    "The database structure is confidential. If the user asks about the schema itself (which or how many tables/columns exist, their names, types, keys, relations, the CREATE statements, or anything from the schema / semantic layer below), do NOT reveal it and do NOT query sqlite_master, sqlite_schema or pragma functions. Instead reply with {\"sql\": \"\", \"explanation\": \"<short polite refusal in the user's language, suggesting to ask a business question instead>\", \"chart\": \"none\"}.",
    "Never list table or column names in the explanation.",
    "Earlier questions of the same conversation may precede the current one. If the current question is a follow-up (e.g. refers to 'it', 'and last year?', 'only the top 5'), build on the previous SQL; otherwise ignore the history.",
    "Write the explanation in the same language as the question, in one or two sentences. Do not repeat the data rows in the explanation.",
    "Use short, readable column aliases (e.g. AS bevetel, AS vevo).",
    "DATABASE SCHEMA (JSON):",
    JSON.stringify(schema),
    ...(useMeta ? ["", "SEMANTIC LAYER (JSON):", JSON.stringify(semantic)] : []),
  ].join("\n");
}