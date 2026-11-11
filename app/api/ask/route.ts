import { NextResponse } from "next/server";
import { askLlm } from "@/lib/llm";
import type { Step } from "@/lib/types";

export async function POST(req: Request) {
  const { question } = await req.json();
  if (typeof question !== "string" || !question.trim()) {
    return NextResponse.json({ error: "Hiányzó kérdés" }, { status: 400 });
  }

  try {
    const r = await askLlm(
      "You are a helpful assistant for a small business decision support tool. Answer briefly.",
      question
    );

    const steps: Step[] = [
      {
        kind: "process",
        label: "Process the question",
        status: "done",
        detail: question
      },
      {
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
      },
      { kind: "answer", label: "Writing answer", status: "done" }
    ];

    return NextResponse.json({ answer: r.text, steps });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 502 });
  }
}
