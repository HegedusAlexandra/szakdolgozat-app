"use client";

import { useState } from "react";
import type { Conversation, HistoryTurn, Message, Run, Step } from "@/lib/types";
import { askQuestion } from "@/lib/api";
import { todayDotted } from "@/lib/date";
import { T } from "@/lib/texts";
import { ConversationList } from "./ConversationList";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";
import { StepList } from "./StepList";

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

// Kérdés-válasz párok a beszélgetésből; csak a sikeres (SQL-t tartalmazó) válaszokat adjuk át.
function toHistory(messages: Message[]): HistoryTurn[] {
  const out: HistoryTurn[] = [];
  for (let i = 0; i < messages.length - 1; i++) {
    const q = messages[i];
    const a = messages[i + 1];
    if (q.role === "user" && a.role === "assistant" && a.sql) {
      out.push({ question: q.text, answer: a.text, sql: a.sql });
    }
  }
  return out;
}

export function ChatApp() {
  const [convs, setConvs] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [useMeta, setUseMeta] = useState(true);

  const active = convs.find((c) => c.id === activeId);
  const typing = !busy && input.trim().length > 0;
  const typingStep: Step | undefined = typing
    ? {
        kind: "typing",
        label: T.userTyping,
        status: "active",
        detail: T.typingDetail(input.trim())
      }
    : undefined;

  const patch = (id: string, fn: (c: Conversation) => Conversation) =>
    setConvs((cs) => cs.map((c) => (c.id === id ? fn(c) : c)));

  // Csak az utolsó (folyamatban lévő) futás lépéseit cseréljük, a korábbiak megmaradnak.
  const setLastRunSteps = (c: Conversation, steps: Step[]): Conversation => {
    const runs: Run[] = c.runs.slice();
    const last = runs[runs.length - 1];
    if (last) runs[runs.length - 1] = { ...last, steps };
    return { ...c, runs };
  };

  async function send() {
    const q = input.trim();
    if (!q || busy) return;
    setInput("");
    setBusy(true);

    const history = toHistory(active?.messages ?? []);
    let id = activeId;
    if (!active) {
      id = newId();
      setConvs((cs) => [
        { id, title: q, date: todayDotted(), pinned: false, messages: [], runs: [] },
        ...cs
      ]);
      setActiveId(id);
    }
    patch(id, (c) => ({
      ...c,
      messages: [...c.messages, { role: "user", text: q }],
      runs: [
        ...c.runs,
        {
          question: q,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          steps: [
            {
              kind: "process",
              label: "Process the question",
              status: "active",
              detail: T.processDetail(q)
            }
          ]
        }
      ]
    }));

    try {
      const data = await askQuestion(q, useMeta, history);
      patch(id, (c) =>
        setLastRunSteps(
          { ...c, messages: [...c.messages, { role: "assistant", text: data.answer, table: data.table, chart: data.chart, sql: data.sql }] },
          data.steps
        )
      );
    } catch (e) {
      const reason = e instanceof Error ? e.message : String(e);
      patch(id, (c) =>
        setLastRunSteps(
          { ...c, messages: [...c.messages, { role: "assistant", text: `${T.requestFailed} ${reason}` }] },
          [
            { kind: "process", label: "Process the question", status: "done", detail: T.processDetail(q) },
            { kind: "answer", label: T.requestFailed, status: "done", detail: T.failedDetail(reason) }
          ]
        )
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-[15rem_minmax(0,1fr)_18rem] gap-6 px-6 pt-6 font-sans text-neutral-900">
      <ConversationList
        conversations={convs}
        activeId={activeId}
        onOpen={setActiveId}
        onNew={() => setActiveId("")}
        onDelete={(id) => setConvs((cs) => cs.filter((x) => x.id !== id))}
      />

      <section
        aria-label={T.chat}
        className="flex min-h-[calc(100vh-5rem)] flex-col"
      >
        <MessageList messages={active?.messages ?? []} />
        <ChatInput
          value={input}
          busy={busy}
          onChange={setInput}
          onSubmit={send}
          useMeta={useMeta}
          onUseMetaChange={setUseMeta}
        />
      </section>

      <StepList runs={active?.runs ?? []} pending={typingStep} />
    </main>
  );
}
