import { askLlm, countTokens } from "./llm";
import { checkQuestionText, checkTokens } from "./guard";
import { MAX_QUESTION_CHARS, MAX_QUESTION_TOKENS, MAX_REQUEST_TOKENS } from "./limits";
import { buildSystemPrompt } from "./prompt";
import { validateSql } from "./validate";
import { db } from "./db";
import type { ChartType, HistoryTurn, ResultTable, Step } from "./types";

const MAX_ROWS = 50;

function parseModelJson(text: string): {
  sql: string;
  explanation?: string;
  assumptions?: string[];
  chart?: string;
} {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("A modell válasza nem JSON");
  return JSON.parse(text.slice(start, end + 1));
}

const MAX_PIE_SLICES = 10;
const SHARE_WORDS = /megoszl|arány|aránya|részesed|eloszl|distribution|share|breakdown|proportion/i;

// Torta csak akkor értelmes, ha egy számoszlop van, kevés kategória és nincs negatív érték.
function canPie(table: ResultTable): boolean {
  const numeric = table.columns
    .map((_, i) => i)
    .slice(1)
    .filter((i) => table.rows.every((r) => r[i] === null || typeof r[i] === "number"));
  return (
    numeric.length === 1 &&
    table.total <= MAX_PIE_SLICES &&
    table.rows.every((r) => ((r[numeric[0]] as number | null) ?? 0) >= 0)
  );
}

function pickChart(table: ResultTable, modelChoice: unknown, question: string): ChartType | undefined {
  if (modelChoice === "none") return undefined;
  if (table.rows.length < 2 || table.columns.length < 2) return undefined;
  if (modelChoice === "pie") return canPie(table) ? "pie" : "bar";
  if (modelChoice === "line" || modelChoice === "bar") return modelChoice;
  if (/^\d{4}(-\d{2})?/.test(String(table.rows[0][0]))) return "line";
  return SHARE_WORDS.test(question) && canPie(table) ? "pie" : "bar";
}

export async function ask(question: string, useMeta = true, history: HistoryTurn[] = []) {
  const steps: Step[] = [
    {
      kind: "process",
      label: "Process the question",
      status: "done",
      detail:
        question +
        (history.length
          ? `\n\ncontext (${history.length} previous question):\n- ${history.map((h) => h.question).join("\n- ")}`
          : ""),
    },
  ];

  // Bemenetvalidáció és tokenkorlát az LLM-hívás előtt; elutasításnál a modell meg sem kapja a kérdést.
  const system = buildSystemPrompt(useMeta);
  const text = checkQuestionText(question);
  const tokens = text.ok ? await countTokens(system, question, history) : undefined;
  const guard = text.ok ? checkTokens(tokens!) : text;
  steps.push({
    kind: "validate",
    label: "Validate input",
    status: "done",
    detail:
      `length: ${question.trim().length} / ${MAX_QUESTION_CHARS} chars\n` +
      (tokens
        ? `tokens (${tokens.method}): question ${tokens.question} / ${MAX_QUESTION_TOKENS}, request ${tokens.request} / ${MAX_REQUEST_TOKENS}\n`
        : "") +
      `result: ${guard.ok ? "ok" : `REJECTED – ${guard.reason}`}`,
  });
  if (!guard.ok) {
    steps.push({ kind: "answer", label: "Writing answer", status: "done", detail: "A kérdés nem került az AI-hoz." });
    const hint =
      guard.code === "length" || guard.code === "tokens"
        ? "Kérlek, rövidítsd a kérdést."
        : "Kérlek, üzleti kérdést tegyél fel, pl. „Mennyi volt a bevétel 1997-ben országonként?”";
    return { answer: `A kérdést nem dolgoztam fel: ${guard.reason}. ${hint}`, steps };
  }

  const r = await askLlm(system, question, history);
  steps.push({
    kind: "ai",
    label: "Communication with AI",
    status: "done",
    detail:
      `model: ${r.model}\n` +
      `tokens: ${r.inputTokens} in / ${r.outputTokens} out / ${r.thoughtTokens} thinking\n` +
      `time: ${r.ms} ms\nfinish: ${r.finishReason}\nretries: ${r.retries}\nmeta: ${useMeta}` +
      (r.skipped.length ? `\nskipped: ${r.skipped.join(", ")}` : "") +
      (r.thoughts ? `\n\n--- reasoning summary ---\n${r.thoughts}` : ""),
  });

  let parsed;
  try {
    parsed = parseModelJson(r.text);
  } catch (e: any) {
    steps.push({ kind: "answer", label: "Writing answer", status: "done" });
    return { answer: `Nem sikerült értelmezni a modell válaszát (${e.message}).`, steps };
  }

  const sql = String(parsed.sql ?? "").trim();
  // Üres SQL = a modell elutasította a kérdést (pl. sémára vonatkozó kérdés); nincs mit futtatni.
  if (!sql) {
    steps.push({ kind: "sql", label: "SQL details", status: "done", detail: "(nincs lekérdezés – a kérdés elutasítva)" });
    steps.push({ kind: "answer", label: "Writing answer", status: "done" });
    return { answer: parsed.explanation?.trim() || "Erre a kérdésre nem tudok válaszolni.", steps };
  }
  const v = validateSql(sql);
  steps.push({
    kind: "sql",
    label: "SQL details",
    status: "done",
    detail: sql + (parsed.assumptions?.length ? `\n\nassumptions:\n- ${parsed.assumptions.join("\n- ")}` : ""),
  });
  if (!v.ok) {
    steps.push({ kind: "answer", label: "Writing answer", status: "done" });
    return { answer: `A generált SQL nem engedélyezett (${v.reason}), ezért nem futtattam le.`, steps };
  }

  let rows: Record<string, unknown>[];
  try {
    rows = db.prepare(sql).all() as Record<string, unknown>[];
  } catch (e: any) {
    steps.push({ kind: "query", label: "Query database", status: "done", detail: `ERROR: ${e.message}` });
    steps.push({ kind: "answer", label: "Writing answer", status: "done" });
    return { answer: `A lekérdezés hibát adott: ${e.message}`, steps };
  }
  steps.push({ kind: "query", label: "Query database", status: "done", detail: `${rows.length} sor (read-only)` });
  steps.push({ kind: "answer", label: "Writing answer", status: "done" });

  const columns = rows.length ? Object.keys(rows[0]) : [];
  const table: ResultTable = {
    columns,
    rows: rows.slice(0, MAX_ROWS).map((row) => columns.map((c) => (row[c] ?? null) as string | number | null)),
    total: rows.length,
  };

  const answer =
    parsed.explanation?.trim() || (rows.length ? `${rows.length} találat.` : "Nincs találat.");
  const chart = pickChart(table, parsed.chart, question);

  return { answer, steps, table, chart, sql, rowCount: rows.length };
}