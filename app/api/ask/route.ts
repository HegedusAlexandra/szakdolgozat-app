import { NextResponse } from "next/server";
import { ask } from "@/lib/ask";
import type { HistoryTurn } from "@/lib/types";

const MAX_HISTORY = 5;

// Csak a jól formázott előzményeket engedjük tovább, és csak az utolsó néhányat.
function parseHistory(raw: unknown): HistoryTurn[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (t): t is HistoryTurn =>
        !!t &&
        typeof t.question === "string" &&
        typeof t.answer === "string" &&
        typeof t.sql === "string"
    )
    .slice(-MAX_HISTORY)
    .map(({ question, answer, sql }) => ({ question, answer, sql }));
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Hibás kérés" }, { status: 400 });
  }
  const { question, useMeta, history } = body;
  // A további ellenőrzés sorrendje az ask()-ban: hosszkorlát → guard.ts → countTokens-korlát → LLM.
  if (typeof question !== "string" || !question.trim()) {
    return NextResponse.json({ error: "Hiányzó kérdés" }, { status: 400 });
  }
  try {
    const result = await ask(question, useMeta !== false, parseHistory(history));
    return NextResponse.json({ answer: result.answer, steps: result.steps, table: result.table, chart: result.chart, sql: result.sql });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 502 });
  }
}