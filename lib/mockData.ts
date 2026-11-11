import type { Conversation, Step } from "./types";

export type AskResponse = { answer: string; steps: Step[] };

export const INITIAL_CONVERSATIONS: Conversation[] = [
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

export const MOCK_ANSWER: AskResponse = {
  answer: "(mock) Here the final answer will appear.",
  steps: [
    { kind: "process", label: "Process the question", status: "done" },
    { kind: "ai", label: "Communication with AI", status: "done" },
    { kind: "sql", label: "SQL details", status: "done", detail: "SELECT ..." },
    { kind: "query", label: "Query database", status: "done" },
    { kind: "answer", label: "Writing answer", status: "done" }
  ]
};
