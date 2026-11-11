"use client";

import { useState } from "react";
import type { Conversation } from "@/lib/types";
import { INITIAL_CONVERSATIONS } from "@/lib/mockData";
import { askQuestion } from "@/lib/api";
import { todayDotted } from "@/lib/date";
import { T } from "@/lib/texts";
import { ConversationList } from "./ConversationList";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";
import { StepList } from "./StepList";

export function ChatApp() {
  const [convs, setConvs] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activeId, setActiveId] = useState<string>(INITIAL_CONVERSATIONS[0].id);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  const active = convs.find((c) => c.id === activeId);

  const patch = (id: string, fn: (c: Conversation) => Conversation) =>
    setConvs((cs) => cs.map((c) => (c.id === id ? fn(c) : c)));

  async function send() {
    const q = input.trim();
    if (!q || busy) return;
    setInput("");
    setBusy(true);

    let id = activeId;
    if (!active || active.messages.length > 0) {
      id = crypto.randomUUID();
      setConvs((cs) => [
        { id, title: q, date: todayDotted(), pinned: false, messages: [], steps: [] },
        ...cs
      ]);
      setActiveId(id);
    }
    patch(id, (c) => ({
      ...c,
      messages: [{ role: "user", text: q }],
      steps: [{ kind: "process", label: "Process the question", status: "active" }]
    }));

    try {
      const data = await askQuestion(q);
      patch(id, (c) => ({
        ...c,
        messages: [...c.messages, { role: "assistant", text: data.answer }],
        steps: data.steps
      }));
    } catch {
      patch(id, (c) => ({
        ...c,
        messages: [...c.messages, { role: "assistant", text: T.requestFailed }],
        steps: []
      }));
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
        onDelete={(id) => setConvs((cs) => cs.filter((x) => x.id !== id))}
      />

      {/* A sticky input a szekción belül marad, így a footert nem takarja. */}
      <section
        aria-label={T.chat}
        className="flex min-h-[calc(100vh-5rem)] flex-col"
      >
        <MessageList messages={active?.messages ?? []} />
        <ChatInput value={input} busy={busy} onChange={setInput} onSubmit={send} />
      </section>

      <StepList steps={active?.steps ?? []} />
    </main>
  );
}
