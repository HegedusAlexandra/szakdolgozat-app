"use client";

import { useState } from "react";
import type { Conversation, Step } from "@/lib/types";
import { askQuestion } from "@/lib/api";
import { todayDotted } from "@/lib/date";
import { T } from "@/lib/texts";
import { ConversationList } from "./ConversationList";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";
import { StepList } from "./StepList";

// crypto.randomUUID csak biztonságos (https/localhost) környezetben érhető el.
const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function ChatApp() {
  const [convs, setConvs] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  const active = convs.find((c) => c.id === activeId);
  const typing = !busy && input.trim().length > 0;
  const steps: Step[] = [
    ...(active?.steps ?? []),
    ...(typing
      ? [
          {
            kind: "typing",
            label: T.userTyping,
            status: "active",
            detail: T.typingDetail(input.trim())
          } as const
        ]
      : [])
  ];

  const patch = (id: string, fn: (c: Conversation) => Conversation) =>
    setConvs((cs) => cs.map((c) => (c.id === id ? fn(c) : c)));

  async function send() {
    const q = input.trim();
    if (!q || busy) return;
    setInput("");
    setBusy(true);

    // Ha nincs nyitott beszélgetés, újat kezdünk; különben ahhoz fűzzük az üzenetet.
    let id = activeId;
    if (!active) {
      id = newId();
      setConvs((cs) => [
        { id, title: q, date: todayDotted(), pinned: false, messages: [], steps: [] },
        ...cs
      ]);
      setActiveId(id);
    }
    patch(id, (c) => ({
      ...c,
      messages: [...c.messages, { role: "user", text: q }],
      steps: [
        {
          kind: "process",
          label: "Process the question",
          status: "active",
          detail: T.processDetail(q)
        }
      ]
    }));

    try {
      const data = await askQuestion(q);
      patch(id, (c) => ({
        ...c,
        messages: [...c.messages, { role: "assistant", text: data.answer }],
        steps: data.steps
      }));
    } catch (e) {
      const reason = e instanceof Error ? e.message : String(e);
      patch(id, (c) => ({
        ...c,
        messages: [...c.messages, { role: "assistant", text: `${T.requestFailed} ${reason}` }],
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
        onNew={() => setActiveId("")}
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

      <StepList steps={steps} />
    </main>
  );
}
