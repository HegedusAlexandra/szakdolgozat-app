import { NextResponse } from "next/server";
import { ask } from "@/lib/ask";

export async function POST(req: Request) {
  const { question, useMeta } = await req.json();
  if (typeof question !== "string" || !question.trim()) {
    return NextResponse.json({ error: "Hiányzó kérdés" }, { status: 400 });
  }
  try {
    const result = await ask(question, useMeta !== false);
    return NextResponse.json({ answer: result.answer, steps: result.steps });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 502 });
  }
}