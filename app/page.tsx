"use client";

import { useState } from "react";
import type { Conversation, Step } from "../lib/types";
import { StepItem } from "@/components/StepItem";
import UserImage from "@/components/icons/UserImage";
import PinIcon from "@/components/icons/PinIcon";
import SendIcon from "@/components/icons/SendIcon";

/* Szövegek egy helyen: F1 (magyar felület) miatt itt cserélhető. */
const T = {
  placeholder: "Type your question here",
  del: "delete",
  open: "open"
};

const SHADOW = "shadow-[0_-3px_8px_rgba(0,0,0,.12),0_3px_10px_rgba(0,0,0,.08)]";

const USE_MOCK = true; // false: a /api/ask végpontot hívja

const INITIAL: Conversation[] = [
  {
    id: "1",
    title:
      "Why the income in March dropped down? What altered it? Will it happen again?",
    date: "2026.02.12",
    pinned: true,
    messages: [
      {
        role: "user",
        text: "Why the income in February dropped down? What altered it? Will it happen again?"
      },
      {
        role: "assistant",
        text: "The income probably dropped because fluctuation in the procurement from Tools Co. The most popular items come from them and in February a lot of crucial tools haven't arrived."
      }
    ],
    steps: [
      {
        kind: "process",
        label: "Process the question",
        status: "done",
        detail: "Question classified: diagnostic (why)."
      },
      {
        kind: "ai",
        label: "Communication with AI",
        status: "done",
        detail: "Schema + question sent. No data rows."
      },
      {
        kind: "sql",
        label: "SQL details: comparing sales with previous month",
        status: "done",
        detail: "SELECT ..."
      },
      {
        kind: "query",
        label: "Query database",
        status: "done",
        detail: "12 rows returned (read-only)."
      },
      { kind: "ai", label: "Communication with AI", status: "done" },
      { kind: "process", label: "Process the question", status: "done" },
      { kind: "ai", label: "Communication with AI", status: "done" },
      {
        kind: "sql",
        label: "SQL details: comparing the different providers",
        status: "done",
        detail: "SELECT ..."
      },
      { kind: "query", label: "Query database", status: "done" },
      { kind: "ai", label: "Communication with AI", status: "done" },
      { kind: "answer", label: "Writing answer", status: "active" }
    ]
  },
  {
    id: "2",
    title: "Were the workers productive enough in January?",
    date: "2026.02.10",
    pinned: true,
    messages: [],
    steps: []
  },
  {
    id: "3",
    title: "What cause the biggest delays?",
    date: "2026.02.08",
    pinned: true,
    messages: [],
    steps: []
  }
];

export default function Page() {
  const [convs, setConvs] = useState<Conversation[]>(INITIAL);
  const [activeId, setActiveId] = useState<string>(INITIAL[0].id);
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
      const today = new Date().toISOString().slice(0, 10).replaceAll("-", ".");
      setConvs((cs) => [
        { id, title: q, date: today, pinned: false, messages: [], steps: [] },
        ...cs
      ]);
      setActiveId(id);
    }
    patch(id, (c) => ({
      ...c,
      messages: [{ role: "user", text: q }],
      steps: [
        { kind: "process", label: "Process the question", status: "active" }
      ]
    }));

    try {
      const data: { answer: string; steps: Step[] } = USE_MOCK
        ? await new Promise((r) =>
            setTimeout(
              () =>
                r({
                  answer: "(mock) Here the final answer will appear.",
                  steps: [
                    {
                      kind: "process",
                      label: "Process the question",
                      status: "done"
                    },
                    {
                      kind: "ai",
                      label: "Communication with AI",
                      status: "done"
                    },
                    {
                      kind: "sql",
                      label: "SQL details",
                      status: "done",
                      detail: "SELECT ..."
                    },
                    { kind: "query", label: "Query database", status: "done" },
                    { kind: "answer", label: "Writing answer", status: "done" }
                  ]
                }),
              800
            )
          )
        : await fetch("/api/ask", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: q })
          }).then((r) => r.json());

      patch(id, (c) => ({
        ...c,
        messages: [...c.messages, { role: "assistant", text: data.answer }],
        steps: data.steps
      }));
    } catch {
      patch(id, (c) => ({
        ...c,
        messages: [
          ...c.messages,
          { role: "assistant", text: "Error: the request failed." }
        ],
        steps: []
      }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-neutral-100">
      {/* header */}
      <div className="w-full h-[10vh] px-16 py-4 flex justify-end text-black">
        <UserImage />
      </div>
      <main className="flex flex-row justify-between gap-4 min-h-screen px-16 pb-2 pt-2 font-sans text-neutral-900 ">
        {/* main */}

        {/* Bal: előzmények */}
        <aside className="flex flex-col gap-9">
          {convs.map((c) => (
            <div key={c.id} className="group relative flex">
              <button
                className={`z-10 flex w-60 cursor-pointer flex-col items-start gap-2 rounded-[28px] bg-white px-[22px] py-4 text-left text-[17px] leading-snug ${SHADOW}`}
                onClick={() => setActiveId(c.id)}
              >
                <span className="self-center">
                  <PinIcon />
                </span>
                <span>{c.title}</span>
              </button>
              <div className="absolute inset-y-0 left-50 hidden w-42.5 flex-col justify-center gap-3 rounded-r-[28px] bg-white pl-14 text-[17px] shadow-[0_-3px_8px_rgba(0,0,0,.1)] group-focus-within:flex group-hover:flex">
                <button
                  className="text-left text-[#e0714f]"
                  onClick={() =>
                    setConvs((cs) => cs.filter((x) => x.id !== c.id))
                  }
                >
                  {T.del}
                </button>
                <button
                  className="text-left text-[#2c7a1f]"
                  onClick={() => setActiveId(c.id)}
                >
                  {T.open}
                </button>
                <span>{c.date}</span>
              </div>
            </div>
          ))}
        </aside>

        {/* Közép: chat */}
        <section className="flex min-h-195 flex-col justify-between">
          <div className="flex flex-col gap-7">
            {active?.messages.map((m, i) => (
              <div
                key={i}
                className={`rounded-[30px] px-8.5 py-7 text-lg leading-snug shadow-[0_-3px_8px_rgba(0,0,0,.12),0_2px_6px_rgba(0,0,0,.05)] ${m.role === "user" ? "bg-white" : "bg-[#eef2ee]"}`}
              >
                {m.text}
              </div>
            ))}
          </div>
          <form
            className="mt-10 flex items-center rounded-[30px] bg-white px-7 py-4.5 shadow-[0_-3px_8px_rgba(0,0,0,.14),0_2px_6px_rgba(0,0,0,.05)]"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input
              className="flex-1 bg-transparent text-lg outline-none"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={T.placeholder}
            />
            <button
              type="submit"
              disabled={busy}
              aria-label="Send"
              className="text-neutral-700 disabled:opacity-40"
            >
              <SendIcon />
            </button>
          </form>
        </section>

        {/* Jobb: lépések */}
        <aside className="flex h-screen flex-col gap-3.5 overflow-y-auto py-1 pl-1 pr-4">
          {active?.steps.map((s, i) => (
            <StepItem key={i} step={s} />
          ))}
        </aside>
      </main>
      {/* footer */}
      <div className="bg-neutral-800 w-full h-[30vh] text-neutral-100 text-9xl flex justify-center items-center">
        <span>szakdoga app</span>
      </div>
    </div>
  );
}
