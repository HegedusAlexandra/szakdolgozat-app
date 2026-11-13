import { askLlm } from "./llm";
import { buildSystemPrompt } from "./prompt";
import { validateSql } from "./validate";
import { db } from "./db";
import type { Step } from "./types";

const MAX_ROWS = 20;

function parseModelJson(text: string): {
  sql: string;
  explanation?: string;
  assumptions?: string[];
} {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("A modell válasza nem JSON");
  return JSON.parse(text.slice(start, end + 1));
}

function formatRows(rows: Record<string, unknown>[]): string {
  if (!rows.length) return "Nincs találat.";
  const keys = Object.keys(rows[0]);
  const lines = rows
    .slice(0, MAX_ROWS)
    .map((r) => keys.map((k) => String(r[k] ?? "")).join(" | "));
  const more =
    rows.length > MAX_ROWS
      ? `\n... (${rows.length} sorból az első ${MAX_ROWS})`
      : "";
  return [keys.join(" | "), ...lines].join("\n") + more;
}

export async function ask(question: string, useMeta = true) {
  const steps: Step[] = [
    {
      kind: "process",
      label: "Process the question",
      status: "done",
      detail: question
    }
  ];

  const r = await askLlm(buildSystemPrompt(useMeta), question);
  steps.push({
    kind: "ai",
    label: "Communication with AI",
    status: "done",
    detail:
      `model: ${r.model}\n` +
      `tokens: ${r.inputTokens} in / ${r.outputTokens} out / ${r.thoughtTokens} thinking\n` +
      `time: ${r.ms} ms\n` +
      `finish: ${r.finishReason}\n` +
      `retries: ${r.retries}` +
      (r.skipped.length ? `\nskipped: ${r.skipped.join(", ")}` : "") +
      (r.thoughts ? `\n\n--- reasoning summary ---\n${r.thoughts}` : "")
  });

  let parsed;
  try {
    parsed = parseModelJson(r.text);
  } catch (e: any) {
    steps.push({ kind: "answer", label: "Writing answer", status: "done" });
    return {
      answer: `Nem sikerült értelmezni a modell válaszát (${e.message}).`,
      steps
    };
  }

  const sql = String(parsed.sql ?? "");
  const v = validateSql(sql);
  steps.push({
    kind: "sql",
    label: "SQL details",
    status: "done",
    detail:
      sql +
      (parsed.assumptions?.length
        ? `\n\nassumptions:\n- ${parsed.assumptions.join("\n- ")}`
        : "")
  });
  if (!v.ok) {
    steps.push({ kind: "answer", label: "Writing answer", status: "done" });
    return {
      answer: `A generált SQL nem engedélyezett (${v.reason}), ezért nem futtattam le.`,
      steps
    };
  }

  let rows: Record<string, unknown>[];
  try {
    rows = db.prepare(sql).all() as Record<string, unknown>[];
  } catch (e: any) {
    steps.push({
      kind: "query",
      label: "Query database",
      status: "done",
      detail: `ERROR: ${e.message}`
    });
    steps.push({ kind: "answer", label: "Writing answer", status: "done" });
    return { answer: `A lekérdezés hibát adott: ${e.message}`, steps };
  }
  steps.push({
    kind: "query",
    label: "Query database",
    status: "done",
    detail: `${rows.length} sor (read-only)`
  });

  steps.push({ kind: "answer", label: "Writing answer", status: "done" });
  const answer = [parsed.explanation, formatRows(rows)]
    .filter(Boolean)
    .join("\n\n");
  return { answer, steps, sql, rowCount: rows.length };
}
